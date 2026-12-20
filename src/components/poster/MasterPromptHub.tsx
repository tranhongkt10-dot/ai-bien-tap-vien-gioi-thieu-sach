import React, { useState } from 'react';
import {
  Terminal,
  Copy,
  Check,
  Download,
  Sparkles,
  Layers,
  ShieldCheck,
  ExternalLink,
  Code2,
  FileText,
  Zap,
  Globe,
  Sliders,
} from 'lucide-react';
import { PosterResult, BookMetadata, BookVisualDNA } from '../../types';

interface MasterPromptHubProps {
  posterResult: PosterResult | null;
  metadata: BookMetadata;
  visualDna: BookVisualDNA;
  onRefreshPrompt?: () => void;
  isRefreshing?: boolean;
}

export const MasterPromptHub: React.FC<MasterPromptHubProps> = ({
  posterResult,
  metadata,
  visualDna,
  onRefreshPrompt,
  isRefreshing,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activePromptTab, setActivePromptTab] = useState<'english' | 'vietnamese' | 'negative' | 'engines'>('english');

  const englishPrompt = posterResult?.imagePrompt || 'Đang biên soạn Master Prompt...';
  const vietnamesePrompt = posterResult?.vietnamesePrompt || 'Đang cập nhật bản dịch tiếng Việt...';
  const negativePrompt = posterResult?.negativePrompt || 'ugly, deformed, blurry, low quality, bad anatomy, text watermarks, gibberish characters, extra limbs, signature, frame borders';

  // Format prompts for specific AI image generators
  const midjourneyPrompt = \`/imagine prompt: \${englishPrompt} --ar 2:3 --v 6.0 --style raw --s 250\`;
  const dalle3Prompt = \`A vertical book promotion poster artwork. \${englishPrompt} Leave negative copy space at top and bottom for text. High quality digital illustration.\`;
  const geminiPrompt = \`\${englishPrompt}. 8k resolution, cinematic lighting, sharp focus, digital storytelling art.\`;
  const sdPrompt = \`\${englishPrompt}, masterpiece, highly detailed, sharp focus, 8k resolution
Negative prompt: \${negativePrompt}\`;
  const canvaPrompt = \`\${englishPrompt}. Vibrant colors, children storybook illustration style.\`;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleDownloadPromptFile = () => {
    const content = \`============================================================
MASTER POSTER PROMPT HUB - THƯ VIỆN TIỂU HỌC TRẦN QUỐC TOẢN
TÁC PHẨM: \${metadata.title} | TÁC GIẢ: \${metadata.author}
QUY TRÌNH: GEMINI FREE ➔ ĐỌC SÁCH ➔ BOOK DNA ➔ VISUAL DNA ➔ MASTER PROMPT
============================================================

1. MASTER PROMPT (TIẾNG ANH CHUẨN PHÒNG THU):
------------------------------------------------------------
\${englishPrompt}

2. DIỄN GIẢI NGHĨA TIẾNG VIỆT (DÀNH CHO BIÊN TẬP & THƯ VIỆN):
------------------------------------------------------------
\${vietnamesePrompt}

3. NEGATIVE PROMPT (KHÓA LỖI & CHỐNG BIẾN DẠNG):
------------------------------------------------------------
\${negativePrompt}

4. PROMPT THEO TỪNG CÔNG CỤ TẠO ẢNH PHỔ BIẾN:
------------------------------------------------------------
[A] MIDJOURNEY V6:
\${midjourneyPrompt}

[B] GOOGLE GEMINI / IMAGEN 3:
\${geminiPrompt}

[C] DALL-E 3 / BING IMAGE CREATOR:
\${dalle3Prompt}

[D] STABLE DIFFUSION XL:
\${sdPrompt}

============================================================
NVTV: TRẦN NỮ THỦY HỒNG • TRƯỜNG TIỂU HỌC TRẦN QUỐC TOẢN
============================================================\`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = \`Master_Prompt_\${metadata.title.replace(/\\s+/g, '_')}.txt\`;
    link.click();
  };

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shadow-inner">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-stone-100 font-serif">
                Master Poster Prompt Studio
              </h3>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800">
                STAGE 5 OUTPUT
              </span>
            </div>
            <p className="text-xs text-stone-400">
              Bản prompt bậc thầy được tổng hợp tự động từ Book Visual DNA, phân lớp chiều sâu và tối ưu hóa cho tất cả các mô hình AI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onRefreshPrompt && (
            <button
              type="button"
              onClick={onRefreshPrompt}
              disabled={isRefreshing}
              className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 font-semibold text-xs flex items-center gap-1.5 border border-stone-700 transition disabled:opacity-50"
              title="Tái tạo Master Prompt bằng Gemini"
            >
              <Zap className={\`w-3.5 h-3.5 \${isRefreshing ? 'animate-spin' : ''}\`} />
              <span>{isRefreshing ? 'Đang Tính Toán...' : 'Làm Mới Prompt'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPromptFile}
            className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-semibold text-xs flex items-center gap-1.5 border border-stone-700 transition"
            title="Tải toàn bộ hồ sơ prompt dạng text"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Tải File TXT</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-800/80 pb-3">
        <button
          type="button"
          onClick={() => setActivePromptTab('english')}
          className={\`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition \${
            activePromptTab === 'english'
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-stone-950 hover:bg-stone-800 text-stone-400 hover:text-stone-200 border border-stone-800'
          }\`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Master Prompt Tiếng Anh (Chính)</span>
        </button>

        <button
          type="button"
          onClick={() => setActivePromptTab('vietnamese')}
          className={\`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition \${
            activePromptTab === 'vietnamese'
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-stone-950 hover:bg-stone-800 text-stone-400 hover:text-stone-200 border border-stone-800'
          }\`}
        >
          <Globe className="w-3.5 h-3.5 text-amber-400" />
          <span>Diễn Giải Tiếng Việt (Thư Viện)</span>
        </button>

        <button
          type="button"
          onClick={() => setActivePromptTab('negative')}
          className={\`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition \${
            activePromptTab === 'negative'
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-stone-950 hover:bg-stone-800 text-stone-400 hover:text-stone-200 border border-stone-800'
          }\`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Negative Prompt (Khóa Lỗi)</span>
        </button>

        <button
          type="button"
          onClick={() => setActivePromptTab('engines')}
          className={\`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition \${
            activePromptTab === 'engines'
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-stone-950 hover:bg-stone-800 text-stone-400 hover:text-stone-200 border border-stone-800'
          }\`}
        >
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>1-Click Copy Theo Nền Tảng (Midjourney / DALL-E / Bing)</span>
        </button>
      </div>

      {/* TAB 1: ENGLISH MASTER PROMPT */}
      {activePromptTab === 'english' && (
        <div className="space-y-3">
          <div className="relative bg-stone-950 border border-stone-800 rounded-2xl p-4 font-mono text-xs text-stone-200 leading-relaxed overflow-hidden">
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(englishPrompt, 'english')}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-sans text-xs font-bold flex items-center gap-1.5 shadow-md transition"
              >
                {copiedKey === 'english' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'english' ? 'Đã Sao Chép!' : 'Sao Chép Master Prompt'}</span>
              </button>
            </div>

            <p className="pr-36 whitespace-pre-wrap selection:bg-rose-500 selection:text-white">
              {englishPrompt}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
            <div className="bg-stone-950/60 p-2.5 rounded-xl border border-stone-800 text-stone-300">
              <span className="font-bold text-amber-400 block mb-0.5">📐 Tỉ lệ khung hình (Aspect Ratio):</span>
              <span>2:3 Dọc Chuẩn Poster (Khổ A3 / A4 / Flyer)</span>
            </div>
            <div className="bg-stone-950/60 p-2.5 rounded-xl border border-stone-800 text-stone-300">
              <span className="font-bold text-sky-400 block mb-0.5">🌌 Khoảng trống tiêu đề (Copy Space):</span>
              <span>Đã cấu hình chừa không gian phía trên & dưới</span>
            </div>
            <div className="bg-stone-950/60 p-2.5 rounded-xl border border-stone-800 text-stone-300">
              <span className="font-bold text-emerald-400 block mb-0.5">🔒 Fact Lock:</span>
              <span>Khóa chặt tên nhân vật {visualDna.heroCharacter}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VIETNAMESE TRANSLATION */}
      {activePromptTab === 'vietnamese' && (
        <div className="space-y-3">
          <div className="relative bg-stone-950 border border-stone-800 rounded-2xl p-4 text-xs text-stone-200 leading-relaxed">
            <div className="absolute top-3 right-3">
              <button
                type="button"
                onClick={() => copyToClipboard(vietnamesePrompt, 'vietnamese')}
                className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-bold flex items-center gap-1.5 border border-stone-700 transition"
              >
                {copiedKey === 'vietnamese' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'vietnamese' ? 'Đã Sao Chép!' : 'Sao Chép Bản Dịch'}</span>
              </button>
            </div>

            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
              Diễn Giải Bản Thiết Kế Poster Cho Thư Viện:
            </h4>
            <p className="pr-32 leading-relaxed whitespace-pre-wrap text-stone-300">
              {vietnamesePrompt}
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: NEGATIVE PROMPT */}
      {activePromptTab === 'negative' && (
        <div className="space-y-3">
          <div className="relative bg-stone-950 border border-red-950/60 rounded-2xl p-4 font-mono text-xs text-red-200/90 leading-relaxed">
            <div className="absolute top-3 right-3">
              <button
                type="button"
                onClick={() => copyToClipboard(negativePrompt, 'negative')}
                className="px-3 py-1.5 rounded-lg bg-red-900 hover:bg-red-800 text-white font-sans text-xs font-bold flex items-center gap-1.5 border border-red-700 transition"
              >
                {copiedKey === 'negative' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'negative' ? 'Đã Sao Chép!' : 'Sao Chép Negative Prompt'}</span>
              </button>
            </div>

            <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-1 font-sans">
              Các Từ Khóa Loại Trừ Khuyết Tật & Lỗi Hình Ảnh:
            </h4>
            <p className="pr-32">{negativePrompt}</p>
          </div>
        </div>
      )}

      {/* TAB 4: ENGINES 1-CLICK COPY GRID */}
      {activePromptTab === 'engines' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {/* Midjourney v6 */}
          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <span>🎨 Midjourney v6 Format</span>
                </span>
                <span className="text-[10px] text-stone-500 font-mono">--v 6.0 --ar 2:3</span>
              </div>
              <p className="text-[11px] text-stone-400 font-mono line-clamp-3 bg-stone-900/60 p-2 rounded-lg">
                {midjourneyPrompt}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(midjourneyPrompt, 'midjourney')}
              className="w-full py-1.5 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              {copiedKey === 'midjourney' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'midjourney' ? 'Đã Sao Chép Cho Midjourney!' : 'Sao Chép Cho Midjourney'}</span>
            </button>
          </div>

          {/* Google Gemini / Imagen 3 */}
          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sky-300 flex items-center gap-1.5">
                  <span>✨ Google Gemini / Imagen 3</span>
                </span>
                <span className="text-[10px] text-stone-500 font-mono">Photorealistic / Art</span>
              </div>
              <p className="text-[11px] text-stone-400 font-mono line-clamp-3 bg-stone-900/60 p-2 rounded-lg">
                {geminiPrompt}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(geminiPrompt, 'gemini')}
              className="w-full py-1.5 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              {copiedKey === 'gemini' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'gemini' ? 'Đã Sao Chép Cho Gemini!' : 'Sao Chép Cho Google Gemini'}</span>
            </button>
          </div>

          {/* DALL-E 3 / Bing Image Creator */}
          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <span>🌐 DALL-E 3 / Bing Image Creator</span>
                </span>
                <span className="text-[10px] text-stone-500 font-mono">ChatGPT / Bing AI</span>
              </div>
              <p className="text-[11px] text-stone-400 font-mono line-clamp-3 bg-stone-900/60 p-2 rounded-lg">
                {dalle3Prompt}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(dalle3Prompt, 'dalle3')}
              className="w-full py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              {copiedKey === 'dalle3' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'dalle3' ? 'Đã Sao Chép Cho DALL-E 3!' : 'Sao Chép Cho DALL-E 3 / Bing'}</span>
            </button>
          </div>

          {/* Canva / Leonardo AI */}
          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-300 flex items-center gap-1.5">
                  <span>🎨 Canva Magic Media / Leonardo AI</span>
                </span>
                <span className="text-[10px] text-stone-500 font-mono">Illustration Mode</span>
              </div>
              <p className="text-[11px] text-stone-400 font-mono line-clamp-3 bg-stone-900/60 p-2 rounded-lg">
                {canvaPrompt}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(canvaPrompt, 'canva')}
              className="w-full py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              {copiedKey === 'canva' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'canva' ? 'Đã Sao Chép Cho Canva / Leonardo!' : 'Sao Chép Cho Canva / Leonardo'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};