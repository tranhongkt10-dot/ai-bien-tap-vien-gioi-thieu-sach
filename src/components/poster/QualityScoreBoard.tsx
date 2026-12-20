import React from 'react';
import { Award, CheckCircle2, AlertCircle, ShieldCheck, BarChart3 } from 'lucide-react';
import { PosterQualityScore } from '../../types';

interface QualityScoreBoardProps {
  qualityScore: PosterQualityScore;
}

const criteria: { key: keyof PosterQualityScore; label: string; max: number }[] = [
  { key: 'firstImpressionScore', label: 'Ấn tượng thị giác', max: 20 },
  { key: 'storytellingImageScore', label: 'Kể chuyện bằng hình ảnh', max: 15 },
  { key: 'characterSceneScore', label: 'Nhân vật và bối cảnh', max: 10 },
  { key: 'layoutScore', label: 'Bố cục và phân cấp', max: 10 },
  { key: 'colorScore', label: 'Hòa sắc và ánh sáng', max: 10 },
  { key: 'typographyScore', label: 'Chữ và khả năng đọc', max: 10 },
  { key: 'contentAccuracyScore', label: 'Độ chính xác nội dung', max: 10 },
  { key: 'studentSuitabilityScore', label: 'Phù hợp lứa tuổi', max: 5 },
  { key: 'visualDepthScore', label: 'Chiều sâu thị giác', max: 5 },
  { key: 'readingMotivationScore', label: 'Khơi gợi hứng thú đọc', max: 5 },
];

export const QualityScoreBoard: React.FC<QualityScoreBoardProps> = ({ qualityScore }) => {
  const total = Math.max(0, Math.min(100, Number(qualityScore.totalScore) || 0));
  const ready = Boolean(qualityScore.isPublishReady) && total >= 90;

  return (
    <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-stone-100 bg-gradient-to-r from-slate-950 to-indigo-950 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
            <BarChart3 className="h-3.5 w-3.5" /> Editorial quality control
          </div>
          <h3 className="text-lg font-black">Bảng tiêu chí chất lượng poster</h3>
          <p className="mt-1 text-xs text-slate-300">Đánh giá theo 10 tiêu chí biên tập và thiết kế.</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
          <Award className="h-8 w-8 text-amber-300" />
          <div>
            <div className="text-2xl font-black tabular-nums">{total}<span className="text-sm text-slate-300">/100</span></div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">{ready ? 'Mức đề xuất xuất bản' : 'Cần tiếp tục hoàn thiện'}</div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-5 lg:grid-cols-[1fr_0.8fr]">
        <div className="space-y-4">
          {criteria.map((item) => {
            const raw = Number(qualityScore[item.key]);
            const value = Number.isFinite(raw) ? Math.max(0, Math.min(item.max, raw)) : 0;
            const percent = (value / item.max) * 100;
            return (
              <div key={item.key}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-stone-700">{item.label}</span>
                  <span className="font-black tabular-nums text-stone-900">{value}/{item.max}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all" style={{ width: percent + '%' }} />
                </div>
              </div>
            );
          })}
        </div>

        <aside className="rounded-2xl bg-stone-50 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-black text-stone-900">
            {ready ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <AlertCircle className="h-5 w-5 text-amber-600" />}
            Nhận xét biên tập
          </div>
          <p className="text-sm leading-relaxed text-stone-600">
            {qualityScore.feedback || 'Chưa có nhận xét. Hãy kiểm tra hình ảnh, nội dung và khả năng đọc trước khi phát hành.'}
          </p>
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-stone-200 bg-white p-3 text-[11px] leading-relaxed text-stone-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-indigo-600" />
            <span>Điểm số là chỉ báo hỗ trợ biên tập. Cần xem poster thực tế ở kích thước in để xác nhận chất lượng cuối cùng.</span>
          </div>
        </aside>
      </div>
    </section>
  );
};
