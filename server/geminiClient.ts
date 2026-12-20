import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Primary default model - gemini-3.1-flash-lite is active, fast and reliable
export const DEFAULT_TEXT_MODEL = 'gemini-3.1-flash-lite';

export const CANDIDATE_TEXT_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-flash-latest',
  'gemini-3.1-pro-preview',
];

// In-memory cache of models that have hit daily free tier quota (RESOURCE_EXHAUSTED / limit)
const modelDailyExhaustedUntil = new Map<string, number>();

// Initialize GoogleGenAI client singleton
let genAiInstance: GoogleGenAI | null = null;

export function getGenAI(): GoogleGenAI {
  if (genAiInstance) {
    return genAiInstance;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required.');
  }
  genAiInstance = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return genAiInstance;
}

/**
 * Checks if an error is a daily quota exhaustion (not a brief temporary rate limit spike).
 */
export function isDailyQuotaError(errMsg: string): boolean {
  return (
    errMsg.includes('Quota exceeded') ||
    errMsg.includes('RESOURCE_EXHAUSTED') ||
    errMsg.includes('GenerateRequestsPerDay') ||
    errMsg.includes('retry in') ||
    errMsg.includes('limit: 20') ||
    errMsg.includes('rate-limit')
  );
}

/**
 * Robust content generation with intelligent multi-model failover and zero-delay quota bypassing.
 */
export async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: {
    model?: string;
    contents: any;
    config?: any;
  },
  customFallbackModels?: string[]
) {
  const preferredModel = params.model || DEFAULT_TEXT_MODEL;
  const fallbacks = customFallbackModels || CANDIDATE_TEXT_MODELS;

  // Build ordered list of models to try, putting preferred first
  const modelsToTry = Array.from(new Set([preferredModel, ...fallbacks]));

  let lastError: any = null;

  for (const currentModel of modelsToTry) {
    // Check if this model is known to be quota-exhausted for the day
    const exhaustedUntil = modelDailyExhaustedUntil.get(currentModel);
    if (exhaustedUntil && Date.now() < exhaustedUntil) {
      console.log(
        `[Gemini API] Bypassing ${currentModel} (daily quota exhausted until ${new Date(exhaustedUntil).toLocaleTimeString()}). Trying next model...`
      );
      continue;
    }

    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        console.log(`[Gemini API] Requesting ${currentModel} (attempt ${attempt}/${maxAttempts})...`);
        const response = await ai.models.generateContent({
          ...params,
          model: currentModel,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || String(err);

        console.warn(`[Gemini API] Error with ${currentModel} on attempt ${attempt}: ${errMsg}`);

        if (isDailyQuotaError(errMsg)) {
          // Immediately mark this model as exhausted for 6 hours
          console.warn(`[Gemini API] Model ${currentModel} hit daily quota limit. Bypassing immediately without retrying.`);
          modelDailyExhaustedUntil.set(currentModel, Date.now() + 6 * 3600 * 1000);
          // If gemini-3.8-flash is exhausted, also mark gemini-flash-latest since it aliases to it
          if (currentModel === 'gemini-3.8-flash' || currentModel === 'gemini-flash-latest') {
            modelDailyExhaustedUntil.set('gemini-3.8-flash', Date.now() + 6 * 3600 * 1000);
            modelDailyExhaustedUntil.set('gemini-flash-latest', Date.now() + 6 * 3600 * 1000);
          }
          // Do NOT retry this model, break immediately to try next model in cascade
          break;
        }

        const isUnavailable =
          errMsg.includes('503') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('high demand') ||
          errMsg.includes('temporarily unavailable') ||
          errMsg.includes('Overloaded');
        const isNetworkErr =
          errMsg.includes('fetch failed') ||
          errMsg.includes('ECONNRESET') ||
          errMsg.includes('ETIMEDOUT');

        if ((isUnavailable || isNetworkErr) && attempt < maxAttempts) {
          const delayMs = attempt * 1000;
          console.log(`[Gemini API] Retrying in ${delayMs}ms due to transient server load...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } else {
          break;
        }
      }
    }
  }

  throw lastError;
}

export function formatGeminiErrorMessage(err: any, fallbackMessage: string): string {
  const msg = err?.message || String(err);
  if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand') || msg.includes('Overloaded')) {
    return 'Máy chủ AI đang có lượng truy cập tăng cao (503 High Demand). Vui lòng thử lại sau vài giây.';
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota')) {
    return 'Hệ thống AI đang tạm thời đạt hạn ngạch. Tính năng tự động chuyển sang chế độ dự phòng thông minh.';
  }
  return err?.message || fallbackMessage;
}