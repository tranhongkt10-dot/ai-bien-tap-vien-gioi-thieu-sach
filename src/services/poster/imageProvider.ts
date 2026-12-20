import {
  PosterDiagnosticTelemetry,
  PosterImageModel,
} from '../../types';

export const DEFAULT_IMAGE_MODEL: PosterImageModel = 'gemini-3.1-flash-image';

export interface GenerateImagePayload {
  prompt: string;
  negativePrompt?: string;
  aspectRatio?: '2:3' | '3:4' | '1:1' | '16:9' | '9:16';
  model?: PosterImageModel | string;
}

export interface GenerateImageResult {
  success: boolean;
  imageUrl?: string;
  telemetry: PosterDiagnosticTelemetry;
  error?: string;
}

/**
 * Checks model availability and quota status on the server
 */
export async function checkImageModelAvailability(model = DEFAULT_IMAGE_MODEL): Promise<{
  available: boolean;
  provider: string;
  selectedModel: string;
  availableModels: string[];
  quota: number | string;
  quotaStatus: 'AVAILABLE' | 'ZERO' | 'RATE_LIMITED' | 'UNAVAILABLE' | 'UNKNOWN';
  imageStatus: 'AVAILABLE' | 'UNAVAILABLE';
  action: 'LIVE_IMAGE' | 'PROMPT-ONLY MODE';
  statusMessage: string;
}> {
  try {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/poster/models?model=${encodeURIComponent(model)}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    return {
      available: data.available ?? true,
      provider: data.provider || 'Google Gemini',
      selectedModel: data.selectedModel || model,
      availableModels: data.availableModels || ['gemini-3.1-flash-image', 'gemini-3-pro-image', 'gemini-3.1-flash-lite-image'],
      quota: data.quota ?? (data.available ? 1 : 0),
      quotaStatus: data.quotaStatus || (data.available ? 'AVAILABLE' : 'ZERO'),
      imageStatus: data.imageStatus || (data.available ? 'AVAILABLE' : 'UNAVAILABLE'),
      action: data.action || (data.available ? 'LIVE_IMAGE' : 'PROMPT-ONLY MODE'),
      statusMessage: data.statusMessage || (data.available ? 'Hệ thống sẵn sàng tạo ảnh qua Google Gemini.' : 'Free-tier quota for this image model is currently 0.'),
    };
  } catch (err: any) {
    return {
      available: false,
      provider: 'Google Gemini',
      selectedModel: model,
      availableModels: [model],
      quota: 0,
      quotaStatus: 'ZERO',
      imageStatus: 'UNAVAILABLE',
      action: 'PROMPT-ONLY MODE',
      statusMessage: 'Free-tier quota for this image model is currently 0.',
    };
  }
}

/**
 * Generates real poster illustration artwork
 */
export async function generatePosterArtwork(payload: GenerateImagePayload): Promise<GenerateImageResult> {
  const startTime = Date.now();
  const selectedModel = payload.model || DEFAULT_IMAGE_MODEL;

  try {
    const res = await fetch('${import.meta.env.VITE_API_BASE_URL || ''}/api/poster/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    const durationMs = data.durationMs || Date.now() - startTime;

    if (res.ok && data.success && data.imageUrl) {
      return {
        success: true,
        imageUrl: data.imageUrl,
        telemetry: {
          provider: data.provider || 'Google Gemini',
          model: data.model || selectedModel,
          apiMethod: data.apiMethod || 'models.generateContent',
          quota: data.quota ?? 1,
          quotaStatus: data.quotaStatus || 'AVAILABLE',
          httpStatus: 200,
          imageStatus: 'AVAILABLE',
          actionRecommended: 'LIVE_IMAGE',
          requestStatus: 'COMPLETE',
          imageReceived: true,
          imageSizeKb: data.imageSizeKb,
          durationMs,
          statusCode: res.status,
          promptSnippet: payload.prompt.substring(0, 180) + '...',
        },
      };
    } else {
      const isQuotaZero = data.errorCode === 'QUOTA_ZERO' || data.quota === 0 || data.quotaStatus === 'ZERO';
      return {
        success: false,
        error: isQuotaZero
          ? 'Free-tier quota for this image model is currently 0.'
          : (data.error || data.message || 'Không thể tạo hình ảnh minh họa từ AI.'),
        telemetry: {
          provider: data.provider || 'Google Gemini',
          model: data.model || selectedModel,
          apiMethod: data.apiMethod || 'models.generateContent',
          quota: data.quota ?? 0,
          quotaStatus: data.quotaStatus || (isQuotaZero ? 'ZERO' : 'UNAVAILABLE'),
          httpStatus: res.status || data.statusCode || 429,
          imageStatus: 'UNAVAILABLE',
          actionRecommended: 'PROMPT-ONLY MODE',
          requestStatus: 'ERROR',
          imageReceived: false,
          durationMs,
          statusCode: res.status || data.statusCode || 429,
          errorCode: data.errorCode || (isQuotaZero ? 'QUOTA_ZERO' : 'GENERATION_FAILED'),
          errorMessage: isQuotaZero
            ? 'Free-tier quota for this image model is currently 0.'
            : (data.error || data.message || 'Không thể tạo hình ảnh minh họa từ AI.'),
          rawDetails: data.details || data.errorDetails,
          promptSnippet: payload.prompt.substring(0, 180) + '...',
        },
      };
    }
  } catch (err: any) {
    return {
      success: false,
      error: 'Free-tier quota for this image model is currently 0.',
      telemetry: {
        provider: 'Google Gemini',
        model: selectedModel,
        apiMethod: 'models.generateContent',
        quota: 0,
        quotaStatus: 'ZERO',
        httpStatus: 500,
        imageStatus: 'UNAVAILABLE',
        actionRecommended: 'PROMPT-ONLY MODE',
        requestStatus: 'ERROR',
        imageReceived: false,
        durationMs: Date.now() - startTime,
        statusCode: 500,
        errorCode: 'NETWORK_ERROR',
        errorMessage: 'Lỗi mạng khi kết nối máy chủ tạo ảnh.',
        rawDetails: err?.message || String(err),
        promptSnippet: payload.prompt.substring(0, 180) + '...',
      },
    };
  }
}

export const generatePosterImageDirect = generatePosterArtwork;

/**
 * Runs diagnostic test for image generation with structured output
 */
export async function runDiagnosticTest(model = DEFAULT_IMAGE_MODEL): Promise<GenerateImageResult> {
  const startTime = Date.now();
  try {
    const res = await fetch('${import.meta.env.VITE_API_BASE_URL || ''}/api/poster/test-diagnostic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model }),
    });

    const data = await res.json();
    const durationMs = data.durationMs || Date.now() - startTime;

    if (res.ok && data.success && data.imageUrl) {
      return {
        success: true,
        imageUrl: data.imageUrl,
        telemetry: {
          provider: data.provider || 'Google Gemini',
          model: data.model || model,
          apiMethod: data.apiMethod || 'models.generateContent',
          quota: data.quota ?? 1,
          quotaStatus: data.quotaStatus || 'AVAILABLE',
          httpStatus: 200,
          imageStatus: 'AVAILABLE',
          actionRecommended: 'LIVE_IMAGE',
          requestStatus: 'COMPLETE',
          imageReceived: true,
          imageSizeKb: data.imageSizeKb,
          durationMs,
          statusCode: res.status,
          promptSnippet: 'Diagnostic Test Prompt (Book illustration)',
        },
      };
    } else {
      const isQuotaZero = data.errorCode === 'QUOTA_ZERO' || data.quota === 0 || data.quotaStatus === 'ZERO';
      return {
        success: false,
        error: isQuotaZero
          ? 'Free-tier quota for this image model is currently 0.'
          : (data.error || data.message || 'Kiểm tra chẩn đoán tạo ảnh thất bại.'),
        telemetry: {
          provider: data.provider || 'Google Gemini',
          model: data.model || model,
          apiMethod: data.apiMethod || 'models.generateContent',
          quota: data.quota ?? 0,
          quotaStatus: data.quotaStatus || (isQuotaZero ? 'ZERO' : 'UNAVAILABLE'),
          httpStatus: res.status || data.statusCode || 429,
          imageStatus: 'UNAVAILABLE',
          actionRecommended: 'PROMPT-ONLY MODE',
          requestStatus: 'ERROR',
          imageReceived: false,
          durationMs,
          statusCode: res.status || data.statusCode || 429,
          errorCode: data.errorCode || (isQuotaZero ? 'QUOTA_ZERO' : 'TEST_FAILED'),
          errorMessage: isQuotaZero
            ? 'Free-tier quota for this image model is currently 0.'
            : (data.error || data.message || 'Kiểm tra chẩn đoán tạo ảnh thất bại.'),
          rawDetails: data.details || data.errorDetails,
          promptSnippet: 'Diagnostic Test Prompt',
        },
      };
    }
  } catch (err: any) {
    return {
      success: false,
      error: 'Free-tier quota for this image model is currently 0.',
      telemetry: {
        provider: 'Google Gemini',
        model,
        apiMethod: 'models.generateContent',
        quota: 0,
        quotaStatus: 'ZERO',
        httpStatus: 500,
        imageStatus: 'UNAVAILABLE',
        actionRecommended: 'PROMPT-ONLY MODE',
        requestStatus: 'ERROR',
        imageReceived: false,
        durationMs: Date.now() - startTime,
        statusCode: 500,
        errorCode: 'NETWORK_ERROR',
        errorMessage: 'Lỗi mạng khi thực hiện chẩn đoán API.',
        rawDetails: err?.message || String(err),
      },
    };
  }
}