import { GoogleGenAI } from '@google/genai';

export const SUPPORTED_GEMINI_IMAGE_MODELS = [
  'gemini-3.1-flash-image',
  'gemini-3-pro-image',
  'gemini-3.1-flash-lite-image',
] as const;

export type GeminiImageModel = (typeof SUPPORTED_GEMINI_IMAGE_MODELS)[number];
export const DEFAULT_GEMINI_IMAGE_MODEL: GeminiImageModel = 'gemini-3.1-flash-image';

// In-memory quota state cache to prevent wasteful retries and infinite loops
interface ModelQuotaState {
  quota: number; // 0 if free tier limit is 0, >0 if available
  quotaStatus: 'AVAILABLE' | 'ZERO' | 'RATE_LIMITED' | 'UNKNOWN';
  lastChecked: number;
  reason?: string;
}

const modelQuotaCache: Record<string, ModelQuotaState> = {};

export interface ImageGenerationRequest {
  prompt: string;
  negativePrompt?: string;
  aspectRatio?: '2:3' | '3:4' | '1:1' | '16:9' | '9:16';
  model?: string;
}

export interface ImageGenerationResponse {
  success: boolean;
  imageUrl?: string;
  provider: string;
  model: string;
  quota: number | string;
  quotaStatus: 'AVAILABLE' | 'ZERO' | 'RATE_LIMITED' | 'UNAVAILABLE' | 'UNKNOWN';
  httpStatus: number;
  imageStatus: 'AVAILABLE' | 'UNAVAILABLE';
  action: 'LIVE_IMAGE' | 'PROMPT-ONLY MODE';
  durationMs: number;
  imageSizeKb?: number;
  apiMethod: string;
  error?: string;
  errorCode?: string;
  errorDetails?: string;
  statusCode?: number;
}

export interface ModelAvailabilityCheckResult {
  available: boolean;
  provider: string;
  selectedModel: string;
  availableModels: string[];
  hasApiKey: boolean;
  quota: number | string;
  quotaStatus: 'AVAILABLE' | 'ZERO' | 'RATE_LIMITED' | 'UNAVAILABLE' | 'UNKNOWN';
  imageStatus: 'AVAILABLE' | 'UNAVAILABLE';
  action: 'LIVE_IMAGE' | 'PROMPT-ONLY MODE';
  statusMessage: string;
  reason?: string;
  statusCode?: number;
}

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build-poster-engine',
      },
    },
  });
}

/**
 * Parses Gemini error response and detects whether quota limit is 0 vs temporary rate limit
 */
export function classifyGeminiImageError(err: any): {
  errorCode: string;
  userMessage: string;
  statusCode: number;
  isZeroQuota: boolean;
  isRateLimit: boolean;
  rawMessage: string;
} {
  const raw = err?.message || String(err) || 'Lỗi không xác định';
  const status = err?.status || err?.statusCode || 500;

  // Check for limit: 0 or RESOURCE_EXHAUSTED free tier limit 0
  const isZeroQuota =
    raw.includes('limit: 0') ||
    raw.includes('limit:0') ||
    raw.includes('generate_content_free_tier_requests') && (raw.includes('limit: 0') || raw.includes('429')) ||
    (raw.includes('RESOURCE_EXHAUSTED') && (raw.includes('limit: 0') || raw.includes('quota') || raw.includes('free_tier')));

  const isRateLimit =
    !isZeroQuota &&
    (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('rate limit') || raw.includes('Too Many Requests'));

  if (isZeroQuota) {
    return {
      errorCode: 'QUOTA_ZERO',
      userMessage: 'Free-tier quota for this image model is currently 0.',
      statusCode: 429,
      isZeroQuota: true,
      isRateLimit: false,
      rawMessage: raw,
    };
  }

  if (isRateLimit) {
    return {
      errorCode: 'RATE_LIMIT',
      userMessage: 'Hệ thống đang bận. Đã đạt giới hạn tốc độ tạm thời.',
      statusCode: 429,
      isZeroQuota: false,
      isRateLimit: true,
      rawMessage: raw,
    };
  }

  if (
    raw.includes('API_KEY_INVALID') ||
    raw.includes('API key not valid') ||
    raw.includes('401') ||
    raw.includes('GEMINI_API_KEY environment variable is required')
  ) {
    return {
      errorCode: 'INVALID_API_KEY',
      userMessage: 'Khóa API Gemini (GEMINI_API_KEY) không hợp lệ hoặc chưa được cấu hình.',
      statusCode: 401,
      isZeroQuota: false,
      isRateLimit: false,
      rawMessage: raw,
    };
  }

  if (raw.includes('404') || raw.includes('not found') || raw.includes('NOT_FOUND') || raw.includes('is not supported')) {
    return {
      errorCode: 'MODEL_NOT_FOUND',
      userMessage: 'Mô hình tạo ảnh Gemini không khả dụng trên project này.',
      statusCode: 404,
      isZeroQuota: false,
      isRateLimit: false,
      rawMessage: raw,
    };
  }

  if (raw.includes('SAFETY') || raw.includes('blocked') || raw.includes('harmful') || raw.includes('HARM_CATEGORY')) {
    return {
      errorCode: 'SAFETY_BLOCK',
      userMessage: 'Yêu cầu tạo ảnh bị chặn bởi bộ lọc an toàn nội dung của Google AI.',
      statusCode: 400,
      isZeroQuota: false,
      isRateLimit: false,
      rawMessage: raw,
    };
  }

  if (raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      errorCode: 'PERMISSION_DENIED',
      userMessage: 'Tài khoản chưa được kích hoạt quyền truy cập dịch vụ tạo ảnh Gemini.',
      statusCode: 403,
      isZeroQuota: false,
      isRateLimit: false,
      rawMessage: raw,
    };
  }

  return {
    errorCode: 'SERVER_ERROR',
    userMessage: 'Không thể kết nối máy chủ tạo ảnh Gemini.',
    statusCode: status >= 400 && status < 600 ? status : 500,
    isZeroQuota: false,
    isRateLimit: false,
    rawMessage: raw,
  };
}

/**
 * Checks Gemini Image model availability and quota status
 */
export async function checkGeminiImageAvailability(model = DEFAULT_GEMINI_IMAGE_MODEL): Promise<ModelAvailabilityCheckResult> {
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
  if (!hasApiKey) {
    return {
      available: false,
      provider: 'Google Gemini',
      selectedModel: model,
      availableModels: [...SUPPORTED_GEMINI_IMAGE_MODELS],
      hasApiKey: false,
      quota: 0,
      quotaStatus: 'ZERO',
      imageStatus: 'UNAVAILABLE',
      action: 'PROMPT-ONLY MODE',
      statusMessage: 'Free-tier quota for this image model is currently 0.',
      reason: 'Chưa cấu hình GEMINI_API_KEY trong hệ thống.',
      statusCode: 401,
    };
  }

  // Check cached quota state
  const cached = modelQuotaCache[model];
  if (cached && cached.quotaStatus === 'ZERO' && Date.now() - cached.lastChecked < 1000 * 60 * 10) {
    return {
      available: false,
      provider: 'Google Gemini',
      selectedModel: model,
      availableModels: [...SUPPORTED_GEMINI_IMAGE_MODELS],
      hasApiKey: true,
      quota: 0,
      quotaStatus: 'ZERO',
      imageStatus: 'UNAVAILABLE',
      action: 'PROMPT-ONLY MODE',
      statusMessage: 'Free-tier quota for this image model is currently 0.',
      reason: cached.reason || 'Free-tier quota for this image model is currently 0.',
      statusCode: 429,
    };
  }

  return {
    available: true,
    provider: 'Google Gemini',
    selectedModel: model,
    availableModels: [...SUPPORTED_GEMINI_IMAGE_MODELS],
    hasApiKey: true,
    quota: cached?.quotaStatus === 'AVAILABLE' ? 1 : 'Checking',
    quotaStatus: cached?.quotaStatus || 'UNKNOWN',
    imageStatus: cached?.quotaStatus === 'ZERO' ? 'UNAVAILABLE' : 'AVAILABLE',
    action: cached?.quotaStatus === 'ZERO' ? 'PROMPT-ONLY MODE' : 'LIVE_IMAGE',
    statusMessage:
      cached?.quotaStatus === 'ZERO'
        ? 'Free-tier quota for this image model is currently 0.'
        : \`Mô hình: \${model} • Sẵn sàng tạo poster hoặc Master Prompt.\`,
    statusCode: 200,
  };
}

/**
 * Executes a Quota-Aware image generation call
 * If quota is 0, halts immediately and does NOT retry.
 * If temporary rate limit, retries at most 1 time.
 */
export async function generateGeminiImage(req: ImageGenerationRequest): Promise<ImageGenerationResponse> {
  const startTime = Date.now();
  const chosenModel = req.model || DEFAULT_GEMINI_IMAGE_MODEL;
  const apiMethod = 'models.generateContent';
  const provider = 'Google Gemini';

  if (!process.env.GEMINI_API_KEY) {
    return {
      success: false,
      provider,
      model: chosenModel,
      quota: 0,
      quotaStatus: 'ZERO',
      httpStatus: 401,
      imageStatus: 'UNAVAILABLE',
      action: 'PROMPT-ONLY MODE',
      durationMs: Date.now() - startTime,
      apiMethod,
      error: 'Free-tier quota for this image model is currently 0.',
      errorCode: 'QUOTA_ZERO',
      statusCode: 401,
    };
  }

  // Check if known quota is 0 -> DO NOT CALL API, DO NOT RETRY
  const cachedQuota = modelQuotaCache[chosenModel];
  if (cachedQuota && cachedQuota.quotaStatus === 'ZERO' && Date.now() - cachedQuota.lastChecked < 1000 * 60 * 10) {
    console.log(\`[AI Book Poster Engine] Quota is known to be 0 for \${chosenModel}. Fast-failing to PROMPT-ONLY MODE without retrying.\`);
    return {
      success: false,
      provider,
      model: chosenModel,
      quota: 0,
      quotaStatus: 'ZERO',
      httpStatus: 429,
      imageStatus: 'UNAVAILABLE',
      action: 'PROMPT-ONLY MODE',
      durationMs: Date.now() - startTime,
      apiMethod,
      error: 'Free-tier quota for this image model is currently 0.',
      errorCode: 'QUOTA_ZERO',
      errorDetails: cachedQuota.reason || 'Quota limit: 0',
      statusCode: 429,
    };
  }

  const ai = getGenAI();
  const aspectRatio = req.aspectRatio || '2:3';

  // Try chosen model directly. If it fails with quota=0, stop immediately (no infinite loops, no multiple retries).
  let attempts = 0;
  const maxAttempts = 2; // Only retry max 1 time IF temporary rate limit, NEVER if quota=0

  while (attempts < maxAttempts) {
    attempts++;
    try {
      console.log(\`[AI Book Poster Engine] Requesting image generation (Attempt \${attempts}) with model: \${chosenModel}\`);

      const response = await ai.models.generateContent({
        model: chosenModel,
        contents: req.prompt,
        config: {
          imageConfig: {
            aspectRatio,
          },
        },
      });

      // Extract inlineData
      let base64Data: string | null = null;
      let mimeType = 'image/png';

      const candidate = response.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData && part.inlineData.data) {
            base64Data = part.inlineData.data;
            if (part.inlineData.mimeType) {
              mimeType = part.inlineData.mimeType;
            }
            break;
          }
        }
      }

      if (base64Data) {
        const imageUrl = \`data:\${mimeType};base64,\${base64Data}\`;
        const imageSizeKb = Math.round((base64Data.length * 0.75) / 1024);
        const durationMs = Date.now() - startTime;

        // Record successful quota state
        modelQuotaCache[chosenModel] = {
          quota: 1,
          quotaStatus: 'AVAILABLE',
          lastChecked: Date.now(),
        };

        console.log(\`[AI Book Poster Engine] Image successfully generated (\${imageSizeKb} KB) in \${durationMs}ms\`);

        return {
          success: true,
          imageUrl,
          provider,
          model: chosenModel,
          quota: 1,
          quotaStatus: 'AVAILABLE',
          httpStatus: 200,
          imageStatus: 'AVAILABLE',
          action: 'LIVE_IMAGE',
          durationMs,
          imageSizeKb,
          apiMethod,
        };
      } else {
        throw new Error(\`Mô hình \${chosenModel} không trả về dữ liệu ảnh inlineData\`);
      }
    } catch (err: any) {
      const classified = classifyGeminiImageError(err);
      console.warn(\`[AI Book Poster Engine] Error on attempt \${attempts} with model \${chosenModel}:\`, classified.errorCode, classified.rawMessage);

      // RULE 1: If quota limit = 0 -> DO NOT RETRY. STOP IMMEDIATELY.
      if (classified.isZeroQuota) {
        modelQuotaCache[chosenModel] = {
          quota: 0,
          quotaStatus: 'ZERO',
          lastChecked: Date.now(),
          reason: 'Free-tier quota for this image model is currently 0.',
        };

        return {
          success: false,
          provider,
          model: chosenModel,
          quota: 0,
          quotaStatus: 'ZERO',
          httpStatus: 429,
          imageStatus: 'UNAVAILABLE',
          action: 'PROMPT-ONLY MODE',
          durationMs: Date.now() - startTime,
          apiMethod,
          error: classified.userMessage,
          errorCode: 'QUOTA_ZERO',
          errorDetails: classified.rawMessage,
          statusCode: 429,
        };
      }

      // RULE 2: If temporary rate limit and first attempt, wait briefly and retry once
      if (classified.isRateLimit && attempts === 1) {
        console.log('[AI Book Poster Engine] Temporary rate limit detected. Retrying once after 1.5s...');
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      // Any other error or failed retry -> return failure cleanly
      return {
        success: false,
        provider,
        model: chosenModel,
        quota: classified.isRateLimit ? 'RATE_LIMITED' : 0,
        quotaStatus: classified.isRateLimit ? 'RATE_LIMITED' : 'UNAVAILABLE',
        httpStatus: classified.statusCode,
        imageStatus: 'UNAVAILABLE',
        action: 'PROMPT-ONLY MODE',
        durationMs: Date.now() - startTime,
        apiMethod,
        error: classified.userMessage,
        errorCode: classified.errorCode,
        errorDetails: classified.rawMessage,
        statusCode: classified.statusCode,
      };
    }
  }

  // Fallback if loop finishes without result
  return {
    success: false,
    provider,
    model: chosenModel,
    quota: 0,
    quotaStatus: 'ZERO',
    httpStatus: 429,
    imageStatus: 'UNAVAILABLE',
    action: 'PROMPT-ONLY MODE',
    durationMs: Date.now() - startTime,
    apiMethod,
    error: 'Free-tier quota for this image model is currently 0.',
    errorCode: 'QUOTA_ZERO',
    statusCode: 429,
  };
}

/**
 * Executes structured live diagnostic test
 */
export async function testGeminiImageDiagnostic(model = DEFAULT_GEMINI_IMAGE_MODEL): Promise<ImageGenerationResponse> {
  const testPrompt = \`A vertical storybook poster artwork with soft glowing light, high quality children book illustration.\`;
  return generateGeminiImage({
    prompt: testPrompt,
    aspectRatio: '1:1',
    model,
  });
}