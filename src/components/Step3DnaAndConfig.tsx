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
}

export const Step3DnaAndConfig: React.FC<Step3Props> = ({
  metadata,
  dna,
  onStartGeneration,
  isLoading,
}) => {
  // Primary selection requested by user: Kiểu & Phong cách
  const [introFormat, setIntroFormat] = useState<IntroPresentationFormat>('flag_salute');
  const [introStyle, setIntroStyle] = useState<IntroStyleCategory>('author_centric');

  // Secondary fine-tuning
  const [narratorVoice, setNarratorVoice] = useState<NarratorVoice>('librarian');
  const [targetGrade, setTargetGrade] = useState<TargetGrade>('whole_school');
  const [narrativeStyle, setNarrativeStyle] = useState<NarrativeStyleId>('ai_auto');
  const [showAdvancedHooks, setShowAdvancedHooks] = useState<boolean>(false);

  const [customNote, setCustomNote] = useState('');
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
      narratorVoice,
      targetGrade,
      narrativeStyle,
      customNote,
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
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">2</span>
              CHỌN PHONG CÁCH GIỚI THIỆU (TRƯỜNG PHÁI BIÊN TẬP):
            </label>
            <span className="text-[11px] text-amber-300/80">
              Truyền thống, Hiện đại, Tác giả & Tác phẩm, v.v.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INTRO_STYLES.map((st) => {
              const isSelected = introStyle === st.id;
              return (
                <div
                  key={st.id}
                  onClick={() => setIntroStyle(st.id)}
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
                          {getStyleIcon(st.iconName)}
                        </div>
                        <span className="text-sm font-bold text-stone-100 group-hover:text-amber-200 transition-colors">
                          {st.name}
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
                    <p className="text-xs text-stone-300 leading-relaxed mb-2">
                      {st.description}
                    </p>
                    <div className="bg-stone-900/80 p-2 rounded-lg border border-stone-800/80 text-[11px] text-amber-300/90 leading-snug">
                      <strong className="text-amber-200">Đặc trưng:</strong> {st.coreApproach}
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-stone-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-stone-400 text-[10px] truncate max-w-[170px]" title={st.suitableFor}>
                      🎯 {st.suitableFor}
                    </span>
                    <span className="text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-900/40 text-[10px] shrink-0">
                      {st.badge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {NARRATIVE_STYLES.filter((s) =>
              ['ai_auto', 'vivid_storytelling', 'letter_to_readers', 'character_portrait', 'reflective_insight', 'interactive_challenge', 'adventure_experience'].includes(s.id)
            ).map((s) => {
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
          </div>
          <p className="text-[11px] text-emerald-300">
            Đã chọn: {NARRATIVE_STYLES.find((s) => s.id === narrativeStyle)?.name || 'AI Tự Chọn Tối Ưu'}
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
        {/* SECTION 4: THỦ PHÁP DẪN DẮT BỔ TRỢ (15 MẪU HOOK KỂ CHUYỆN) - COLLAPSIBLE */}
        {/* ========================================================================= */}
        <div className="pt-2 border-t border-stone-800 space-y-3">
          <div
            onClick={() => setShowAdvancedHooks(!showAdvancedHooks)}
            className="flex items-center justify-between cursor-pointer p-3 rounded-xl bg-stone-950/60 border border-stone-800 hover:border-amber-500/40 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">5</span>
              <div>
                <span className="text-xs font-bold text-stone-200 uppercase tracking-wider">
                  THỦ PHÁP DẪN DẮT BỔ TRỢ (15 MẪU HOOK MỞ ĐẦU THƯ VIỆN)
                </span>
                <span className="ml-2 text-[11px] text-amber-400 font-mono">
                  [Đang chọn: {NARRATIVE_STYLES.find((s) => s.id === narrativeStyle)?.name || 'AI Tự Chọn'}]
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-stone-400 text-xs">
              <span>{showAdvancedHooks ? 'Thu gọn' : 'Tùy chỉnh thêm'}</span>
              {showAdvancedHooks ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </div>

          {showAdvancedHooks && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1 p-2 bg-stone-950/40 rounded-xl border border-stone-800/80">
              {NARRATIVE_STYLES.filter((s) =>
                !['ai_auto', 'vivid_storytelling', 'letter_to_readers', 'character_portrait', 'reflective_insight', 'interactive_challenge', 'adventure_experience'].includes(s.id)
              ).map((s) => {
                const isSelected = narrativeStyle === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => setNarrativeStyle(s.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-500 bg-amber-950/40 shadow-md ring-2 ring-amber-500/30'
                        : 'border-stone-800 bg-stone-950/50 hover:bg-stone-800/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-amber-200">{s.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                      </div>
                      <p className="text-[11px] text-stone-300 leading-snug">{s.description}</p>
                    </div>
                    {s.suitableFor && (
                      <span className="mt-2 text-[10px] text-amber-400/80 bg-amber-950/30 px-2 py-0.5 rounded border border-amber-900/30 w-fit">
                        Phù hợp: {s.suitableFor}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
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
        {/* SECTION 6: GHI CHÚ BỔ SUNG CỦA THỦ THƯ */}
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
