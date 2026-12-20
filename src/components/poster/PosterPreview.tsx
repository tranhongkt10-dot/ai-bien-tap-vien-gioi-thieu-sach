import React, { useRef, useState } from 'react';
import { Download, FileImage, FileText, RefreshCw, Sparkles, BookOpen, Printer } from 'lucide-react';
import { toPng } from 'html-to-image';
import { saveAs } from 'file-saver';
import { PosterResult } from '../../types';
import { exportElementToPDF } from '../../utils/pdfExport';

interface PosterPreviewProps {
  posterResult: PosterResult | null;
  generatedImageUrl: string | null;
  isGeneratingImage: boolean;
  onRegenerateImage: () => void;
  quotaZero: boolean;
}

const safeName = (value: string) =>
  (value || 'Poster_Gioi_Thieu_Sach')
    .normalize('NFC')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 90) || 'Poster_Gioi_Thieu_Sach';

export const PosterPreview: React.FC<PosterPreviewProps> = ({
  posterResult,
  generatedImageUrl,
  isGeneratingImage,
  onRegenerateImage,
  quotaZero,
}) => {
  const posterRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const downloadPng = async () => {
    if (!posterRef.current || !posterResult || isExporting) return;
    setIsExporting(true);
    setExportError('');
    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: '#101827',
        skipAutoScale: true,
      });
      saveAs(dataUrl, safeName(posterResult.bookTitle) + '_Poster.png');
    } catch (error) {
      console.error('Poster PNG export failed:', error);
      setExportError('Chưa thể kết xuất PNG. Hãy thử lại hoặc tải PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const downloadPdf = async () => {
    if (!posterRef.current || !posterResult || isExporting) return;
    setIsExporting(true);
    setExportError('');
    try {
      await exportElementToPDF(posterRef.current, {
        fileName: safeName(posterResult.bookTitle) + '_Poster.pdf',
        backgroundColor: '#101827',
        marginMm: 0,
        orientation: 'portrait',
      });
    } catch (error) {
      console.error('Poster PDF export failed:', error);
      setExportError('Chưa thể kết xuất PDF. Hãy tải PNG hoặc thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

  if (!posterResult) {
    return (
      <section className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <FileImage className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-black text-stone-900">Bản thiết kế poster sẽ xuất hiện tại đây</h3>
        <p className="mt-2 text-sm text-stone-500">Hoàn tất thông tin sách và chọn “TẠO POSTER” để bắt đầu.</p>
      </section>
    );
  }

  const highlights = (posterResult.keyHighlights || []).filter(Boolean).slice(0, 3);
  const schoolName = posterResult.libraryInfo?.schoolName || 'THƯ VIỆN NHÀ TRƯỜNG';
  const imageDescription = posterResult.heroSceneDescription || posterResult.visualDna?.heroEnvironment || 'Minh họa chủ đề cuốn sách';

  return (
    <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl">
      <div className="flex flex-col gap-4 border-b border-stone-100 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
            <Sparkles className="h-3.5 w-3.5" /> Editorial poster studio
          </div>
          <h3 className="text-lg font-black tracking-tight">Bản xem trước poster</h3>
          <p className="mt-1 text-xs text-slate-300">Bố cục chữ được dàn trang riêng để bảo đảm tiếng Việt rõ nét.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRegenerateImage}
            disabled={isGeneratingImage || isExporting}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={\`h-4 w-4 \${isGeneratingImage ? 'animate-spin' : ''}\`} />
            {isGeneratingImage ? 'Đang tạo hình...' : 'Tạo lại hình minh họa'}
          </button>
          <button
            type="button"
            onClick={downloadPng}
            disabled={isExporting || isGeneratingImage}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-3.5 py-2.5 text-xs font-black text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> PNG
          </button>
          <button
            type="button"
            onClick={downloadPdf}
            disabled={isExporting || isGeneratingImage}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText className="h-4 w-4" /> PDF
          </button>
        </div>
      </div>

      <div className="bg-slate-100 p-3 sm:p-7">
        <div
          ref={posterRef}
          className="relative mx-auto flex w-full max-w-[720px] flex-col overflow-hidden bg-[#101827] text-white shadow-[0_24px_70px_rgba(15,23,42,0.28)]"
          style={{ aspectRatio: '2 / 3', fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          <div className="absolute inset-0">
            {generatedImageUrl ? (
              <img
                src={generatedImageUrl}
                alt={imageDescription}
                crossOrigin="anonymous"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-[radial-gradient(ellipse_at_50%_38%,#3b5576_0%,#1e314b_36%,#101827_76%)]">
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(135deg,transparent 25%,rgba(255,255,255,.12) 25%,transparent 26%,transparent 74%,rgba(255,255,255,.08) 75%,transparent 76%)', backgroundSize: '46px 46px' }} />
                <div className="absolute left-[12%] top-[27%] h-[36%] w-[76%] rounded-[48%] border border-amber-200/20 bg-amber-100/5 blur-2xl" />
                <div className="absolute inset-x-[18%] top-[31%] text-center text-amber-100/70">
                  <BookOpen className="mx-auto h-24 w-24 opacity-60" strokeWidth={0.8} />
                  <p className="mt-4 text-[10px] font-sans uppercase tracking-[0.35em]">Minh họa đang chờ tạo</p>
                </div>
              </div>
            )}
          </div>

          <div className="absolute inset-0 bg-gradient-to-b from-[#08111f]/90 via-[#08111f]/10 via-[42%] to-[#08111f]/95" />
          <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-500" />

          <header className="relative z-10 px-[8%] pt-[8%]">
            <div className="inline-flex max-w-full items-center rounded-full border border-amber-200/55 bg-slate-950/45 px-3 py-1.5 font-sans text-[clamp(7px,1.25vw,11px)] font-bold uppercase tracking-[0.18em] text-amber-100 backdrop-blur-sm">
              {posterResult.topBadge || 'MỖI CUỐN SÁCH – MỘT HÀNH TRÌNH'}
            </div>
            <h1 className="mt-5 max-w-[94%] text-[clamp(25px,5.6vw,54px)] font-black leading-[0.98] tracking-[-0.045em] text-white drop-shadow-[0_3px_18px_rgba(0,0,0,.7)]">
              {posterResult.bookTitle}
            </h1>
            <div className="mt-3 flex items-center gap-3 font-sans text-[clamp(9px,1.7vw,15px)] font-semibold uppercase tracking-[0.17em] text-amber-200">
              <span className="h-px w-8 bg-amber-300" />
              {posterResult.authorSubtitle ? \`Tác giả: \${posterResult.authorSubtitle}\` : 'Tác phẩm văn học'}
            </div>
          </header>

          <div className="relative z-10 flex-1" />

          <footer className="relative z-10 mt-auto px-[8%] pb-[7%]">
            <div className="mb-4 max-w-[92%] border-l-[3px] border-amber-300 pl-4">
              <p className="font-sans text-[clamp(7px,1.25vw,11px)] font-black uppercase tracking-[0.24em] text-amber-300">Một thế giới đang chờ em khám phá</p>
              <p className="mt-2 text-[clamp(14px,2.7vw,25px)] font-bold leading-tight text-white drop-shadow-lg">
                {posterResult.catchyHook || posterResult.visualHook || 'Mở sách ra, bắt đầu một hành trình kỳ diệu.'}
              </p>
            </div>

            {highlights.length > 0 && (
              <div className="mb-4 grid grid-cols-1 gap-2 border-y border-white/20 py-3">
                {highlights.map((item, index) => (
                  <div key={index} className="flex items-start gap-2 font-sans text-[clamp(8px,1.35vw,12px)] leading-snug text-slate-100">
                    <span className="mt-[0.22em] h-1.5 w-1.5 flex-none rounded-full bg-amber-300" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-end justify-between gap-4">
              <div className="max-w-[72%]">
                <p className="font-sans text-[clamp(8px,1.4vw,12px)] font-black uppercase tracking-[0.16em] text-amber-200">
                  {schoolName}
                </p>
                <p className="mt-1 font-sans text-[clamp(7px,1.15vw,10px)] leading-snug text-slate-300">
                  {posterResult.callToAction || 'Hãy đến thư viện và khám phá cuốn sách này.'}
                </p>
              </div>
              <div className="flex h-12 w-12 flex-none items-center justify-center rounded-full border border-amber-200/60 bg-amber-100/10 text-amber-200">
                <BookOpen className="h-6 w-6" />
              </div>
            </div>
          </footer>
          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-100 to-amber-500" />
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-stone-100 px-5 py-4 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2"><Printer className="h-4 w-4" /> Tỷ lệ poster dọc 2:3 • Có thể lưu PNG hoặc PDF để in và chia sẻ.</p>
        {quotaZero && <span className="rounded-full bg-amber-50 px-3 py-1.5 font-semibold text-amber-800">Chưa có ảnh AI • Đang hiển thị bản dàn trang xem trước</span>}
      </div>
      {exportError && <p role="alert" className="px-5 pb-4 text-xs font-semibold text-red-600">{exportError}</p>}
    </section>
  );
};
