import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Dna,
  User,
  Users,
  BookOpen,
  Bookmark,
  Target,
  MessageSquare,
  ArrowRight,
  Check,
  Heart,
  HelpCircle,
  Layers,
  Lightbulb,
  Radio,
  Flag,
  Zap,
  Newspaper,
  Drama,
  School,
  Rocket,
  Feather,
  HeartHandshake,
  Search,
  Smile,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import {
  BookMetadata,
  BookDNA,
  GenerationConfig,
  NarratorVoice,
  TargetGrade,
  NarrativeStyleId,
  IntroPresentationFormat,
  IntroStyleCategory,
  SchoolLibrarySettings,
} from '../types';
import {
  NARRATOR_VOICES,
  TARGET_GRADES,
  NARRATIVE_STYLES,
  INTRO_FORMATS,
  INTRO_STYLES,
} from '../data/narrativeStyles';
import { BookQuotePicker } from './BookQuotePicker';
import { SchoolSettingsCard } from './SchoolSettingsCard';
import { getSavedLibrarySettings, subscribeLibrarySettings } from '../utils/librarySettings';

interface Step3Props {
  metadata: BookMetadata;
  dna: BookDNA;
  onStartGeneration: (config: GenerationConfig) => void;
  isLoading: boolean;
  initialIntroStyle: IntroStyleCategory;
}

export const Step3DnaAndConfig: React.FC<Step3Props> = ({
  metadata,
  dna,
  onStartGeneration,
  isLoading,
  initialIntroStyle,
}) => {
  // Primary selection requested by user: Kiểu & Phong cách
  const [introFormat, setIntroFormat] = useState<IntroPresentationFormat>('flag_salute');
  const [introStyle, setIntroStyle] = useState<IntroStyleCategory>(initialIntroStyle);
  const [introMode, setIntroMode] = useState<'manual' | 'auto'>(initialIntroStyle === 'ai_auto_style' ? 'auto' : 'manual');

  // AI title editor: five suggestions, one recommended title, and manual editing.
  const [titleSuggestions, setTitleSuggestions] = useState<Array<{ title: string; approach: string; rationale: string; score: number }>>([]);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [titleLoading, setTitleLoading] = useState(false);
  const [titleError, setTitleError] = useState('');
  const [titleRecommendation, setTitleRecommendation] = useState('');

  const generateTitleSuggestions = async () => {
    setTitleLoading(true);
    setTitleError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/suggest-introduction-titles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata,
          dna,
          introStyle,
          introFormat,
          narrativeStyle,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Chưa tạo được gợi ý tiêu đề.');
      }
      const suggestions = Array.isArray(result.data?.suggestions) ? result.data.suggestions.slice(0, 5) : [];
      if (suggestions.length !== 5) throw new Error('AI chưa trả về đủ 5 tiêu đề. Cô vui lòng thử lại.');
      setTitleSuggestions(suggestions);
      const recommended = suggestions[Math.max(0, Math.min(4, Number(result.data.recommendedIndex) || 0))];
      setSelectedTitle(recommended.title);
      setTitleRecommendation(result.data.recommendationReason || recommended.rationale || '');
    } catch (error: any) {
      setTitleError(error.message || 'Có lỗi khi tạo tiêu đề.');
    } finally {
      setTitleLoading(false);
    }
  };

  // Secondary fine-tuning
  const [narratorVoice, setNarratorVoice] = useState<NarratorVoice>('librarian');
  const [targetGrade, setTargetGrade] = useState<TargetGrade>('whole_school');
  const [narrativeStyle, setNarrativeStyle] = useState<NarrativeStyleId>('book_self_narrative');

  useEffect(() => {
    generateTitleSuggestions();
    // Generate a fresh set when the book or editorial direction changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metadata.title, metadata.author, introStyle, introFormat, narrativeStyle]);

  const [narrativeMode, setNarrativeMode] = useState<'manual' | 'auto'>('manual');
  const [showAdvancedHooks, setShowAdvancedHooks] = useState<boolean>(false);

  const [customNote, setCustomNote] = useState('');
  const [authorIntroRequest, setAuthorIntroRequest] = useState('');
  const [authorStylePrompt, setAuthorStylePrompt] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<{ text: string; author: string; category?: string } | null>(null);
  const [librarySettings, setLibrarySettings] = useState<SchoolLibrarySettings>(getSavedLibrarySettings());

  useEffect(() => {
    const unsub = subscribeLibrarySettings((settings) => {
      setLibrarySettings(settings);
    });
    return unsub;
  }, []);

  const handleSubmit = () => {
    onStartGeneration({
      introFormat,
      introStyle,
      customTitle: selectedTitle.trim(),
      narratorVoice,
      targetGrade,
      narrativeStyle,
      customNote,
      authorIntroRequest: authorIntroRequest.trim(),
      authorStylePrompt: authorStylePrompt.trim(),
      selectedQuote: selectedQuote || undefined,
      librarySettings,
    });
  };

  // Helper icon renderers
  const getFormatIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flag':
        return <Flag className="w-5 h-5 text-red-400" />;
      case 'Radio':
        return <Radio className="w-5 h-5 text-sky-400" />;
      case 'BookOpen':
        return <BookOpen className="w-5 h-5 text-amber-400" />;
      case 'Zap':
        return <Zap className="w-5 h-5 text-yellow-400" />;
      case 'Newspaper':
        return <Newspaper className="w-5 h-5 text-emerald-400" />;
      case 'Drama':
        return <Drama className="w-5 h-5 text-purple-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-amber-300" />;
    }
  };

  const getStyleIcon = (iconName: string) => {
    switch (iconName) {
      case 'School':
        return <School className="w-5 h-5 text-amber-400" />;
      case 'Rocket':
        return <Rocket className="w-5 h-5 text-cyan-400" />;
      case 'Feather':
        return <Feather className="w-5 h-5 text-rose-400" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-5 h-5 text-pink-400" />;
      case 'Search':
        return <Search className="w-5 h-5 text-amber-400" />;
      case 'Smile':
        return <Smile className="w-5 h-5 text-emerald-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-amber-300" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* DNA Banner Card */}
      <div className="bg-gradient-to-br from-stone-900 via-amber-950/40 to-stone-900 border border-amber-800/40 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-amber-900/40 pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 border border-amber-500/30">
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-serif text-amber-100">
                Linh Hồn RIÊNG (DNA) Của Tác Phẩm
              </h2>
              <p className="text-xs text-stone-400">
                Được AI trích xuất tự động từ "{metadata.title}" của {metadata.author}
              </p>
            </div>
          </div>
          <span className="text-xs bg-amber-900/60 text-amber-300 px-3 py-1 rounded-full border border-amber-700/50">
            Mã DNA: Unique #100
          </span>
        </div>

        {/* Grid of DNA traits */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="bg-stone-950/60 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <span className="text-amber-400 font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
              <User className="w-3.5 h-3.5" /> Nhân Vật Trung Tâm:
            </span>
            <p className="text-stone-200 leading-relaxed">{dna.centralCharacter}</p>
          </div>

          <div className="bg-stone-950/60 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <span className="text-amber-400 font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
              <Layers className="w-3.5 h-3.5" /> Không Gian / Thế Giới:
            </span>
            <p className="text-stone-200 leading-relaxed">{dna.setting}</p>
          </div>

          <div className="bg-stone-950/60 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <span className="text-amber-400 font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
              <Heart className="w-3.5 h-3.5" /> Cảm Xúc Chủ Đạo:
            </span>
            <p className="text-stone-200 leading-relaxed">{dna.dominantEmotion}</p>
          </div>

          <div className="bg-stone-950/60 p-3.5 rounded-xl border border-stone-800 space-y-1 md:col-span-2">
            <span className="text-amber-400 font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Khoảnh Khắc Giàu Sức Gợi:
            </span>
            <p className="text-stone-200 leading-relaxed italic">"{dna.evokingMoment}"</p>
          </div>

          <div className="bg-stone-950/60 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <span className="text-amber-400 font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
              <HelpCircle className="w-3.5 h-3.5" /> Điểm Gợi Tò Mò Nhất:
            </span>
            <p className="text-stone-200 leading-relaxed">{dna.curiosityTriggers?.[0] || dna.differentiator}</p>
          </div>
        </div>
      </div>

      {/* AI TITLE EDITOR */}
      <div className="ai-title-panel rounded-2xl border border-amber-600/40 bg-gradient-to-br from-amber-950/30 via-stone-900 to-stone-900 p-5 sm:p-6 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-amber-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              SÁNG TẠO TIÊU ĐỀ GIỚI THIỆU SÁCH
            </h3>
            <p className="mt-1 text-xs text-stone-300">
              AI đề xuất 5 cách đặt tên, tự chọn phương án nổi bật nhất. Cô có thể chọn hoặc sửa lại.
            </p>
          </div>
          <button type="button" onClick={generateTitleSuggestions} disabled={titleLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 disabled:opacity-50">
            {titleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {titleLoading ? 'Đang sáng tạo...' : 'Tạo 5 tiêu đề khác'}
          </button>
        </div>

        {titleLoading && (
          <div className="rounded-xl border border-stone-700 bg-stone-950/50 p-4 text-sm text-stone-300">
            AI đang đọc chủ đề, nhân vật và thông điệp của cuốn sách để sáng tạo tiêu đề phù hợp...
          </div>
        )}
        {titleError && (
          <div className="rounded-xl border border-red-700/50 bg-red-950/30 p-3 text-xs text-red-200">
            {titleError}
            <button type="button" onClick={generateTitleSuggestions} className="ml-2 underline font-semibold">Thử lại</button>
          </div>
        )}
        {!titleLoading && titleSuggestions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {titleSuggestions.map((item, index) => {
              const active = selectedTitle === item.title;
              const recommended = titleSuggestions.findIndex((option) => option.title === selectedTitle) === index;
              return (
                <button key={index} type="button" onClick={() => setSelectedTitle(item.title)}
                  className={`rounded-xl border p-4 text-left transition-all ${active ? 'border-amber-400 bg-amber-950/50 ring-2 ring-amber-500/20' : 'border-stone-700 bg-stone-950/50 hover:border-amber-700'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-amber-400">{item.approach || `Phương án ${index + 1}`}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? 'bg-amber-400 text-stone-950' : 'bg-stone-800 text-stone-300'}`}>
                      {active ? 'ĐANG CHỌN' : `PHƯƠNG ÁN ${index + 1}`}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold leading-relaxed text-stone-100">{item.title}</p>
                  <p className="mt-2 text-xs leading-relaxed text-stone-400">{item.rationale}</p>
                  <p className="mt-2 text-[10px] text-stone-500">Điểm đánh giá nội bộ: {item.score}/100</p>
                </button>
              );
            })}
          </div>
        )}
        {titleRecommendation && !titleLoading && (
          <p className="rounded-lg bg-emerald-950/30 border border-emerald-800/40 px-3 py-2 text-xs text-emerald-200">
            <strong>AI đề xuất:</strong> {titleRecommendation}
          </p>
        )}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">TIÊU ĐỀ SẼ DÙNG CHO BÀI GIỚI THIỆU</label>
          <input value={selectedTitle} onChange={(event) => setSelectedTitle(event.target.value)}
            placeholder="Chọn một tiêu đề ở trên hoặc tự nhập tiêu đề cô mong muốn..."
            className="w-full rounded-xl border border-amber-700/50 bg-stone-950 px-4 py-3 text-sm font-semibold text-amber-100 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20" />
          <p className="text-[11px] text-stone-400">Tiêu đề cô chỉnh sửa tại đây sẽ được giữ làm tiêu đề chính khi AI biên tập bài viết.</p>
        </div>
      </div>

      {/* School & Librarian Settings Card */}
      <SchoolSettingsCard onSettingsChange={(st) => setLibrarySettings(st)} />

      {/* Main Configuration Form */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-8">
        <div className="border-b border-stone-800 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold font-serif text-amber-100 flex items-center gap-2.5">
                <Lightbulb className="w-6 h-6 text-amber-500" />
                Lựa Chọn Kiểu & Phong Cách Giới Thiệu Sách
              </h3>
              <p className="text-xs text-stone-400 mt-1">
                Tự do phối hợp giữa <strong className="text-amber-300">Hình thức trình bày (Kiểu)</strong> và{' '}
                <strong className="text-amber-300">Trường phái biên tập (Phong cách)</strong> theo đúng mong muốn của bạn.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] bg-amber-950/80 text-amber-300 border border-amber-800/60 px-3 py-1 rounded-full font-medium">
                NVTV: {librarySettings.librarianName}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 1: KIỂU GIỚI THIỆU (HÌNH THỨC & HOÀN CẢNH TRÌNH BÀY) */}
        {/* ========================================================================= */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">1</span>
              CHỌN KIỂU GIỚI THIỆU (HÌNH THỨC TRÌNH BÀY):
            </label>
            <span className="text-[11px] text-stone-400">
              Chọn bối cảnh sử dụng bài giới thiệu
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INTRO_FORMATS.map((fmt) => {
              const isSelected = introFormat === fmt.id;
              return (
                <div
                  key={fmt.id}
                  onClick={() => setIntroFormat(fmt.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between group ${
                    isSelected
                      ? 'border-amber-500 bg-amber-950/40 shadow-lg ring-2 ring-amber-500/40'
                      : 'border-stone-800 bg-stone-950/60 hover:bg-stone-800/50 hover:border-stone-700'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-stone-900 border border-stone-800 group-hover:border-amber-500/30">
                          {getFormatIcon(fmt.iconName)}
                        </div>
                        <span className="text-sm font-bold text-stone-100 group-hover:text-amber-200 transition-colors">
                          {fmt.name}
                        </span>
                      </div>
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-stone-700 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed line-clamp-3">
                      {fmt.description}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-stone-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-amber-400/90 font-mono font-medium">
                      ⏱ {fmt.duration}
                    </span>
                    <span className="text-stone-400 bg-stone-900 px-2 py-0.5 rounded border border-stone-800 text-[10px]">
                      {fmt.badge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 2: PHONG CÁCH GIỚI THIỆU (TRƯỜNG PHÁI BIÊN TẬP) */}
        {/* ========================================================================= */}
        <div className="space-y-3.5 rounded-2xl border border-amber-700/40 bg-amber-950/15 p-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[11px]">2</span>
              CHỌN PHONG CÁCH GIỚI THIỆU:
            </label>
            <p className="text-xs text-stone-400">Bạn quyết định phong cách biên tập, hoặc giao AI phân tích và lựa chọn.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button type="button" onClick={() => { setIntroMode('manual'); if (introStyle === 'ai_auto_style') setIntroStyle('author_centric'); }} aria-pressed={introMode === 'manual'} className={`rounded-xl border p-4 text-left transition-all ${introMode === 'manual' ? 'border-emerald-400 bg-emerald-950/40 ring-2 ring-emerald-500/30' : 'border-stone-700 bg-stone-950/60 hover:border-emerald-700'}`}>
              <span className="block text-sm font-bold text-emerald-200">✍️ CÁ NHÂN TỰ CHỌN</span>
              <span className="mt-1 block text-xs text-stone-300">Hiển thị các trường phái để bạn trực tiếp chọn.</span>
            </button>
            <button type="button" onClick={() => { setIntroMode('auto'); setIntroStyle('ai_auto_style'); }} aria-pressed={introMode === 'auto'} className={`rounded-xl border p-4 text-left transition-all ${introMode === 'auto' ? 'border-sky-400 bg-sky-950/40 ring-2 ring-sky-500/30' : 'border-stone-700 bg-stone-950/60 hover:border-sky-700'}`}>
              <span className="block text-sm font-bold text-sky-200">🤖 AI TỰ ĐỘNG CHỌN</span>
              <span className="mt-1 block text-xs text-stone-300">AI phân tích cuốn sách và tự chọn trường phái phù hợp.</span>
            </button>
          </div>
          {introMode === 'manual' && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INTRO_STYLES.filter((st) => st.id !== 'ai_auto_style').map((st) => {
              const isSelected = introStyle === st.id;
              return (
                <button
                  type="button"
                  key={st.id}
                  onClick={() => setIntroStyle(st.id)}
                  aria-pressed={isSelected}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between group ${isSelected ? 'border-amber-500 bg-amber-950/40 shadow-lg ring-2 ring-amber-500/40' : 'border-stone-800 bg-stone-950/60 hover:bg-stone-800/50 hover:border-stone-700'}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-stone-900 border border-stone-800">{getStyleIcon(st.iconName)}</div>
                        <span className="text-sm font-bold text-stone-100">{st.name}</span>
                      </div>
                      {isSelected && <Check className="w-5 h-5 text-amber-300 shrink-0" />}
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed mb-2">{st.description}</p>
                    <div className="bg-stone-900/80 p-2 rounded-lg border border-stone-800/80 text-[11px] text-amber-300/90 leading-snug">
                      <strong className="text-amber-200">Đặc trưng:</strong> {st.coreApproach}
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-stone-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-stone-400 text-[10px] truncate max-w-[170px]" title={st.suitableFor}>🎯 {st.suitableFor}</span>
                    <span className="text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-900/40 text-[10px]">{st.badge}</span>
                  </div>
                </button>
              );
            })}
          </div>}
          <p className="text-[11px] text-emerald-300">
            {introMode === 'auto' ? 'Đang bật: AI tự động chọn trường phái biên tập.' : `Đang bật: Cá nhân tự chọn — ${INTRO_STYLES.find((st) => st.id === introStyle)?.name || 'Chưa chọn'}`}
          </p>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 3: CHỌN LỐI VIẾT GIỚI THIỆU SÁCH */}
        {/* ========================================================================= */}
        <div className="space-y-3.5 rounded-2xl border border-amber-700/40 bg-amber-950/15 p-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[11px]">3</span>
              CHỌN LỐI VIẾT / PHONG CÁCH GTS MÀ BẠN MUỐN:
            </label>
            <p className="text-xs text-stone-400">
              Chọn một cách triển khai nội dung cụ thể. AI sẽ viết theo lựa chọn này, kết hợp với kiểu trình bày ở trên.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button type="button" onClick={() => { setNarrativeMode('manual'); if (narrativeStyle === 'ai_auto') setNarrativeStyle('book_self_narrative'); }} aria-pressed={narrativeMode === 'manual'} className={`rounded-xl border p-4 text-left transition-all ${narrativeMode === 'manual' ? 'border-emerald-400 bg-emerald-950/40 ring-2 ring-emerald-500/30' : 'border-stone-700 bg-stone-950/60 hover:border-emerald-700'}`}>
              <span className="block text-sm font-bold text-emerald-200">✍️ Cá nhân tự chọn</span><span className="mt-1 block text-xs text-stone-300">Bạn trực tiếp chọn một lối viết trong danh sách bên dưới.</span>
            </button>
            <button type="button" onClick={() => { setNarrativeMode('auto'); setNarrativeStyle('ai_auto'); }} aria-pressed={narrativeMode === 'auto'} className={`rounded-xl border p-4 text-left transition-all ${narrativeMode === 'auto' ? 'border-sky-400 bg-sky-950/40 ring-2 ring-sky-500/30' : 'border-stone-700 bg-stone-950/60 hover:border-sky-700'}`}>
              <span className="block text-sm font-bold text-sky-200">🤖 AI tự động chọn</span><span className="mt-1 block text-xs text-stone-300">AI phân tích nội dung sách và tự chọn lối viết phù hợp nhất.</span>
            </button>
          </div>
          {narrativeMode === 'manual' && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {NARRATIVE_STYLES.filter((s) => s.id !== 'ai_auto').map((s) => {
              const isSelected = narrativeStyle === s.id;
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setNarrativeStyle(s.id)}
                  aria-pressed={isSelected}
                  className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between min-h-[150px] ${
                    isSelected
                      ? 'border-amber-400 bg-amber-950/60 shadow-lg ring-2 ring-amber-500/40'
                      : 'border-stone-700 bg-stone-950/70 hover:border-amber-600/70 hover:bg-stone-900'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-sm font-bold text-amber-100">{s.name}</span>
                      {isSelected && <Check className="w-5 h-5 text-amber-300 shrink-0" />}
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">{s.description}</p>
                  </div>
                  {s.suitableFor && (
                    <span className="mt-3 pt-2 border-t border-stone-700/70 text-[10px] text-amber-300/90">
                      Phù hợp: {s.suitableFor}
                    </span>
                  )}
                </button>
              );
            })}
          </div>}
          <p className="text-[11px] text-emerald-300">
            {narrativeMode === 'auto' ? 'Đang bật: AI tự động phân tích và chọn lối viết.' : `Đang bật: Cá nhân tự chọn — ${NARRATIVE_STYLES.find((s) => s.id === narrativeStyle)?.name || 'Chưa chọn'}`}
          </p>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 4: NGƯỜI KỂ CHUYỆN & LỨA TUỔI HỌC SINH */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-stone-800">
          {/* Narrator Voice */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">3</span>
              NGƯỜI KỂ CHUYỆN (NARRATOR VOICE):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {NARRATOR_VOICES.map((v) => {
                const isSelected = narratorVoice === v.id;
                return (
                  <div
                    key={v.id}
                    onClick={() => setNarratorVoice(v.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-500 bg-amber-950/40 shadow-md ring-2 ring-amber-500/30'
                        : 'border-stone-800 bg-stone-950/50 hover:bg-stone-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-stone-100">{v.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <p className="text-[11px] text-stone-400 leading-snug">{v.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Target Grade Level */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">4</span>
              ĐỐI TƯỢNG HỌC SINH (TARGET GRADE):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TARGET_GRADES.map((g) => {
                const isSelected = targetGrade === g.id;
                return (
                  <div
                    key={g.id}
                    onClick={() => setTargetGrade(g.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-500 bg-amber-950/40 shadow-md ring-2 ring-amber-500/30'
                        : 'border-stone-800 bg-stone-950/50 hover:bg-stone-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-stone-100">{g.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <p className="text-[11px] text-stone-400 leading-snug">{g.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 5: KHO TRÍCH DẪN & DANH NGÔN VỀ SÁCH */}
        {/* ========================================================================= */}
        <div className="pt-2 border-t border-stone-800 space-y-3">
          <BookQuotePicker
            selectedQuote={selectedQuote}
            onSelectQuote={(quote) => setSelectedQuote(quote)}
          />
        </div>

        {/* ========================================================================= */}
        {/* SECTION 6: PROMPT RIÊNG DO TÁC GIẢ / THỦ THƯ SOẠN */}
        {/* ========================================================================= */}
        <div className="space-y-4 rounded-2xl border border-sky-700/50 bg-sky-950/20 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-2 text-sky-300"><Sparkles className="h-5 w-5" /></div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wide text-sky-200">PROMPT RIÊNG – TÁC GIẢ TỰ VIẾT YÊU CẦU & PHONG CÁCH</h4>
              <p className="mt-1 text-xs leading-relaxed text-stone-300">Cô có thể tự ra đề cho AI: muốn giới thiệu điều gì và muốn bài viết được thể hiện bằng giọng văn, cách kể chuyện như thế nào. Nội dung này sẽ được đưa trực tiếp vào yêu cầu biên tập.</p>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-sky-200">A. YÊU CẦU GIỚI THIỆU – CÔ MUỐN AI VIẾT VỀ ĐIỀU GÌ?</label>
            <textarea
              value={authorIntroRequest}
              onChange={(e) => setAuthorIntroRequest(e.target.value)}
              rows={4}
              maxLength={5000}
              placeholder="Ví dụ: Tập trung giới thiệu hành trình trưởng thành của nhân vật; làm nổi bật tình bạn và lòng dũng cảm; mở đầu bằng một câu hỏi khiến học sinh tò mò; không kể hết cốt truyện; kết thúc bằng lời mời các em tìm đọc sách..."
              className="w-full resize-y rounded-xl border border-sky-800/60 bg-stone-950 p-3 text-sm leading-relaxed text-stone-100 placeholder:text-stone-600 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
            <p className="text-right text-[10px] text-stone-500">{authorIntroRequest.length}/5000 ký tự</p>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-sky-200">B. PHONG CÁCH GIỚI THIỆU – CÔ MUỐN AI VIẾT NHƯ THẾ NÀO?</label>
            <textarea
              value={authorStylePrompt}
              onChange={(e) => setAuthorStylePrompt(e.target.value)}
              rows={4}
              maxLength={5000}
              placeholder="Ví dụ: Giọng kể tự nhiên, giàu hình ảnh như một câu chuyện kể bên trang sách; có nhịp điệu khi đọc phát thanh; dí dỏm vừa phải, gần gũi học sinh lớp 3–5; câu văn ngắn, giàu cảm xúc; tránh sáo ngữ và không dùng lời dẫn khuôn mẫu..."
              className="w-full resize-y rounded-xl border border-sky-800/60 bg-stone-950 p-3 text-sm leading-relaxed text-stone-100 placeholder:text-stone-600 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
            <p className="text-right text-[10px] text-stone-500">{authorStylePrompt.length}/5000 ký tự</p>
          </div>
          {(authorIntroRequest || authorStylePrompt) && (
            <div className="rounded-xl border border-sky-800/50 bg-stone-950/70 p-3 text-xs text-sky-100">
              <strong>Đã có PROMPT riêng:</strong> AI sẽ kết hợp yêu cầu và phong cách cô nhập với dữ liệu sách, kiểu giới thiệu, lựa chọn biên tập và các nguyên tắc kiểm chứng nội dung.
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* SECTION 7: GHI CHÚ BỔ SUNG CỦA THỦ THƯ */}
        {/* ========================================================================= */}
        <div className="space-y-2 pt-2 border-t border-stone-800">
          <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">6</span>
            YÊU CẦU HOẶC GHI CHÚ BỔ SUNG CỦA {librarySettings.librarianTitle || 'NVTV'} {librarySettings.librarianName.toUpperCase()} (TÙY CHỌN):
          </label>
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Ví dụ: Nhấn mạnh vào tình bạn, hoặc lồng ghép thông điệp bảo vệ môi trường, chào mừng ngày 20/11..."
            className="w-full bg-stone-950 border border-stone-800 rounded-xl p-3 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>

        {/* Summary pill & Submit Button */}
        <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-stone-300 bg-stone-950/80 p-3 rounded-xl border border-stone-800/80 flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <span className="text-amber-400 font-bold">Cấu hình:</span>
            <span className="bg-amber-950/60 text-amber-200 px-2 py-0.5 rounded border border-amber-800/50">
              Kiểu: {INTRO_FORMATS.find((f) => f.id === introFormat)?.name}
            </span>
            <span className="bg-amber-950/60 text-amber-200 px-2 py-0.5 rounded border border-amber-800/50">
              Phong cách: {INTRO_STYLES.find((s) => s.id === introStyle)?.name}
            </span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full sm:w-auto bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold px-10 py-4 rounded-xl shadow-xl shadow-amber-950/60 flex items-center justify-center gap-3 transition-all text-sm shrink-0"
          >
            <Sparkles className="w-5 h-5 text-amber-200" />
            <span>✨ BẮT ĐẦU BIÊN TẬP BÀI GIỚI THIỆU SÁCH</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
