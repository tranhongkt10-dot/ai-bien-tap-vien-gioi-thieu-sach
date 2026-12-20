import React from 'react';
import { BookOpen, BrainCircuit, ShieldCheck, Palette, Image, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react';
import { BookMetadata, BookDNA, BookVisualDNA, PosterResult } from '../../types';

interface PipelineFlowBannerProps {
  metadata: BookMetadata;
  dna: BookDNA;
  visualDna: BookVisualDNA;
  posterResult: PosterResult | null;
  onGeneratePrompt: () => void;
  isProcessing: boolean;
}

const stages = [
  { label: 'Thông tin sách', note: 'Nhan đề và tác giả', Icon: BookOpen },
  { label: 'Book DNA', note: 'Cốt truyện và dữ kiện', Icon: BrainCircuit },
  { label: 'Visual DNA', note: 'Nhân vật và bối cảnh', Icon: Palette },
  { label: 'Fact Lock', note: 'Giữ đúng nguyên tác', Icon: ShieldCheck },
  { label: 'Poster', note: 'Hình ảnh và dàn trang', Icon: Image },
];

export const PipelineFlowBanner: React.FC<PipelineFlowBannerProps> = ({
  metadata,
  dna,
  visualDna,
  posterResult,
  onGeneratePrompt,
  isProcessing,
}) => {
  const complete = Boolean(metadata?.title && metadata?.author && visualDna?.heroCharacter);
  const ready = Boolean(posterResult?.imagePrompt);

  return (
    <section className="overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-sm">
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 p-5 text-white">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-indigo-200">Creative production workflow</div>
            <h3 className="mt-1 text-lg font-black">Quy trình thiết kế poster có kiểm soát</h3>
            <p className="mt-1 text-xs text-slate-300">Từ dữ kiện cuốn sách đến hình ảnh chủ đạo và bản dàn trang hoàn chỉnh.</p>
          </div>
          <button
            type="button"
            onClick={onGeneratePrompt}
            disabled={isProcessing || !complete}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-black text-indigo-950 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={\`h-4 w-4 \${isProcessing ? 'animate-spin' : ''}\`} />
            {isProcessing ? 'Đang phân tích...' : 'Phân tích lại nội dung'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-5 sm:gap-0">
        {stages.map(({ label, note, Icon }, index) => (
          <div key={label} className="relative flex items-center gap-3 rounded-xl p-3 sm:flex-col sm:items-center sm:text-center">
            <div className={\`flex h-10 w-10 flex-none items-center justify-center rounded-2xl \${index === 4 && ready ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-50 text-indigo-700'}\`}>
              {index === 4 && ready ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
            </div>
            <div>
              <div className="text-xs font-black text-stone-900">{label}</div>
              <div className="mt-0.5 text-[10px] text-stone-500">{note}</div>
            </div>
            {index < stages.length - 1 && <ArrowRight className="ml-auto hidden h-4 w-4 text-stone-300 sm:absolute sm:right-[-8px] sm:top-6 sm:block" />}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1 border-t border-stone-100 bg-stone-50 px-5 py-3 text-[11px] text-stone-500 sm:flex-row sm:items-center sm:justify-between">
        <span><strong className="text-stone-700">{metadata?.title || 'Chưa có tên sách'}</strong> · {metadata?.author || 'Chưa có tác giả'}</span>
        <span className="truncate">Nhân vật trung tâm: {visualDna?.heroCharacter || 'Chưa xác định'}</span>
      </div>
    </section>
  );
};
