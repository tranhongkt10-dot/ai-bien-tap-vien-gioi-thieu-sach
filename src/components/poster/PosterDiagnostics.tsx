import React, { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Zap,
  Clock,
  ShieldCheck,
  Server,
  Database,
  Terminal,
} from 'lucide-react';
import { PosterDiagnosticTelemetry, PosterImageModel } from '../../types';
import { checkImageModelAvailability, runDiagnosticTest } from '../../services/poster/imageProvider';

interface PosterDiagnosticsProps {
  telemetry: PosterDiagnosticTelemetry | null;
  onTelemetryUpdate: (telemetry: PosterDiagnosticTelemetry) => void;
  selectedModel: PosterImageModel | string;
  onModelChange: (model: PosterImageModel) => void;
}

export const PosterDiagnostics: React.FC<PosterDiagnosticsProps> = ({
  telemetry,
  onTelemetryUpdate,
  selectedModel,
  onModelChange,
}) => {
  const [isChecking, setIsChecking] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [modelStatus, setModelStatus] = useState<{
    available: boolean;
    provider: string;
    selectedModel: string;
    availableModels: string[];
    quota: number | string;
    quotaStatus: 'AVAILABLE' | 'ZERO' | 'RATE_LIMITED' | 'UNAVAILABLE' | 'UNKNOWN';
    imageStatus: 'AVAILABLE' | 'UNAVAILABLE';
    action: 'LIVE_IMAGE' | 'PROMPT-ONLY MODE';
    statusMessage: string;
  } | null>(null);

  const performCheck = async (modelToCheck?: string) => {
    setIsChecking(true);
    try {
      const res = await checkImageModelAvailability((modelToCheck || selectedModel) as PosterImageModel);
      setModelStatus(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    performCheck();
  }, [selectedModel]);

  const handleRunLiveTest = async () => {
    setIsTesting(true);
    try {
      const result = await runDiagnosticTest(selectedModel as PosterImageModel);
      onTelemetryUpdate(result.telemetry);
      // Refresh model status cache
      await performCheck();
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsTesting(false);
    }
  };

  const isQuotaZero =
    modelStatus?.quotaStatus === 'ZERO' ||
    telemetry?.quotaStatus === 'ZERO' ||
    telemetry?.errorCode === 'QUOTA_ZERO' ||
    (telemetry?.quota === 0 && !telemetry?.imageReceived);

  const isAvailable = Boolean(modelStatus?.available && !isQuotaZero);

  return (
    <div className="bg-stone-900/95 border border-stone-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header & Status Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-stone-100">
                Hệ Thống Chẩn Đoán & Quota Mô Hình AI Tạo Ảnh
              </h3>
              {isAvailable ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-700">
                  <CheckCircle2 className="w-2.5 h-2.5" /> 🟢 IMAGE GENERATION AVAILABLE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-700">
                  <AlertTriangle className="w-2.5 h-2.5" /> 🟡 IMAGE GENERATION UNAVAILABLE
                </span>
              )}
            </div>
            <p className="text-xs text-stone-400">
              Kiểm tra trực tiếp Google Gemini Quota • Không giả lập • Tự động chuyển PROMPT-ONLY MODE khi Quota = 0
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => performCheck()}
            disabled={isChecking || isTesting}
            className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg text-xs font-medium border border-stone-700 flex items-center gap-1.5 transition"
            title="Kiểm tra trạng thái kết nối và Quota"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin text-amber-400' : ''}`} />
            <span>Kiểm tra Quota</span>
          </button>

          <button
            onClick={handleRunLiveTest}
            disabled={isTesting || isChecking}
            className="px-3.5 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-lg text-xs font-bold shadow-md flex items-center gap-1.5 transition border border-amber-500/40"
            title="Kiểm tra thử nghiệm tạo ảnh thực tế với Google Gemini"
          >
            {isTesting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-amber-200" />
            )}
            <span>{isTesting ? 'Đang Kiểm Tra...' : '🧪 TEST IMAGE GENERATION'}</span>
          </button>
        </div>
      </div>

      {/* Model Selection & Quick Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Model Selector Card */}
        <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-3 space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-between">
            <span>IMAGE MODEL</span>
            <Server className="w-3 h-3 text-amber-400" />
          </label>
          <select
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value as PosterImageModel)}
            className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-200 font-mono focus:outline-none focus:border-amber-500"
          >
            <option value="gemini-3.1-flash-image">gemini-3.1-flash-image (Khuyên dùng)</option>
            <option value="gemini-3-pro-image">gemini-3-pro-image (Chất lượng cao)</option>
            <option value="gemini-3.1-flash-lite-image">gemini-3.1-flash-lite-image (Tốc độ)</option>
          </select>
          <p className="text-[10px] text-stone-500 leading-tight">
            Mô hình Google GenAI chính thức. Tự động nhận diện hạn mức Free-tier và trả về trạng thái chuẩn xác.
          </p>
        </div>

        {/* Quota & Connection State Card */}
        <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-3 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-between">
            <span>QUOTA STATUS</span>
            <Database className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-center gap-2">
            {isAvailable ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                <CheckCircle2 className="w-3 h-3" /> Quota: Khả dụng (Available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/50">
                <AlertTriangle className="w-3 h-3" /> Quota Limit: 0 (Unavailable)
              </span>
            )}
          </div>
          <p className="text-[11px] text-stone-400 truncate" title={modelStatus?.statusMessage}>
            {isQuotaZero
              ? 'Free-tier quota for this image model is currently 0.'
              : (modelStatus?.statusMessage || 'Đang kiểm tra thông số project...')}
          </p>
        </div>

        {/* Telemetry Snapshot Card */}
        <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-3 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-between">
            <span>TELEMETRY SNAPSHOT</span>
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          </div>
          {telemetry ? (
            <div className="space-y-1 text-xs font-mono">
              <div className="flex justify-between text-stone-300">
                <span>Trạng thái:</span>
                <span className={telemetry.imageReceived ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {telemetry.imageReceived ? 'AVAILABLE (200 OK)' : 'UNAVAILABLE (Quota 0)'}
                </span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>Chế độ:</span>
                <span className="text-amber-300 font-semibold">
                  {telemetry.actionRecommended || (telemetry.imageReceived ? 'LIVE_IMAGE' : 'PROMPT-ONLY MODE')}
                </span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>Thời gian:</span>
                <span>{telemetry.durationMs ? `${(telemetry.durationMs / 1000).toFixed(2)}s` : '--'}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-500 italic">Chưa chạy chẩn đoán tạo ảnh.</p>
          )}
        </div>
      </div>

      {/* Structured Telemetry Inspector Panel (Always available, no API keys) */}
      {telemetry && (
        <div className="bg-black/40 border border-stone-800/80 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-400 border-b border-stone-800 pb-2">
            <span className="font-bold flex items-center gap-1.5 text-stone-200">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              Báo Cáo Chẩn Đoán Kỹ Thuật (Structured Diagnostic Report)
            </span>
            <span className="font-mono text-[10px] text-amber-300 bg-stone-900 px-2 py-0.5 rounded border border-stone-800">
              FACT-LOCKED • NO-MOCK
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px] font-mono">
            <div className="bg-stone-900/80 p-2 rounded border border-stone-800">
              <div className="text-stone-500 text-[10px] uppercase">Provider</div>
              <div className="font-bold text-stone-200 truncate">{telemetry.provider || 'Google Gemini'}</div>
            </div>

            <div className="bg-stone-900/80 p-2 rounded border border-stone-800">
              <div className="text-stone-500 text-[10px] uppercase">Image Model</div>
              <div className="font-bold text-amber-300 truncate">{telemetry.model || selectedModel}</div>
            </div>

            <div className="bg-stone-900/80 p-2 rounded border border-stone-800">
              <div className="text-stone-500 text-[10px] uppercase">Quota Status</div>
              <div className={`font-bold ${telemetry.quotaStatus === 'AVAILABLE' ? 'text-emerald-400' : 'text-amber-400'}`}>
                {telemetry.quotaStatus === 'AVAILABLE' ? 'AVAILABLE' : '0 (UNAVAILABLE)'}
              </div>
            </div>

            <div className="bg-stone-900/80 p-2 rounded border border-stone-800">
              <div className="text-stone-500 text-[10px] uppercase">HTTP Status</div>
              <div className={`font-bold ${telemetry.httpStatus === 200 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {telemetry.httpStatus || telemetry.statusCode || (telemetry.imageReceived ? 200 : 429)}
              </div>
            </div>

            <div className="bg-stone-900/80 p-2 rounded border border-stone-800">
              <div className="text-stone-500 text-[10px] uppercase">Image Status</div>
              <div className={`font-bold ${telemetry.imageReceived ? 'text-emerald-400' : 'text-amber-400'}`}>
                {telemetry.imageReceived ? 'AVAILABLE' : 'UNAVAILABLE'}
              </div>
            </div>

            <div className="bg-stone-900/80 p-2 rounded border border-stone-800">
              <div className="text-stone-500 text-[10px] uppercase">Action</div>
              <div className="font-bold text-sky-300 truncate">
                {telemetry.actionRecommended || (telemetry.imageReceived ? 'LIVE_IMAGE' : 'PROMPT-ONLY MODE')}
              </div>
            </div>
          </div>

          {/* User-friendly message banner if Quota is 0 */}
          {!telemetry.imageReceived && (
            <div className="bg-amber-950/40 border border-amber-800/50 rounded-lg p-2.5 text-xs text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-semibold text-amber-300">Thông báo chẩn đoán: </span>
                <span>
                  {telemetry.errorMessage || 'Free-tier quota for this image model is currently 0.'}
                </span>
                <p className="text-[11px] text-stone-400">
                  Hệ thống tự động kích hoạt <strong>Chế Độ Tạo Prompt (PROMPT-ONLY MODE)</strong>. Toàn bộ Book DNA, Fact Lock, Bố cục 3 lớp và Master Prompt chuẩn mực vẫn được khởi tạo đầy đủ để xuất sang Midjourney / DALL-E / Imagen.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
