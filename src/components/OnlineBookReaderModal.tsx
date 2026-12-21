import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  BookOpen,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Sparkles,
  Quote,
  Users,
  HelpCircle,
  Award,
  Maximize2,
  Minimize2,
  Share2,
  Copy,
  Check,
  BookmarkCheck,
  Feather,
} from 'lucide-react';
import { OnlineBookData, OnlineBookChapter } from '../types';

interface OnlineBookReaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onlineBook: OnlineBookData;
  onGoToReview?: () => void;
}

type ReaderTheme = 'sepia' | 'light' | 'dark' | 'mint';
type FontSize = 'sm' | 'base' | 'lg' | 'xl';

export const OnlineBookReaderModal: React.FC<OnlineBookReaderModalProps> = ({
  isOpen,
  onClose,
  onlineBook,
  onGoToReview,
}) => {
  const [activeTab, setActiveTab] = useState<'chapters' | 'quotes' | 'characters' | 'discussion'>('chapters');
  const [selectedChapterIdx, setSelectedChapterIdx] = useState(0);
  const [theme, setTheme] = useState<ReaderTheme>('sepia');
  const [fontSize, setFontSize] = useState<FontSize>('base');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Audio Text-To-Speech (Web Speech API)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const contentAreaRef = useRef<HTMLDivElement>(null);

  const chapters: OnlineBookChapter[] = onlineBook.chapters || [];
  const currentChapter = chapters[selectedChapterIdx] || chapters[0];

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Stop speech when modal closes or chapter changes
  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsPlayingAudio(false);
    }
    if (contentAreaRef.current) {
      contentAreaRef.current.scrollTop = 0;
    }
  }, [selectedChapterIdx, isOpen, activeTab]);

  if (!isOpen) return null;

  // Toggle Text-to-Speech
  const handleToggleSpeech = () => {
    if (!synthRef.current) {
      alert('Trình duyệt của bạn chưa hỗ trợ giọng đọc Web Speech API.');
      return;
    }

    if (isPlayingAudio) {
      synthRef.current.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const textToRead = `${currentChapter.title}. ${currentChapter.content}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'vi-VN';
    utterance.rate = speechRate;

    // Try finding Vietnamese voice
    const voices = synthRef.current.getVoices();
    const viVoice = voices.find((v) => v.lang.startsWith('vi') || v.lang.includes('VN'));
    if (viVoice) {
      utterance.voice = viVoice;
    }

    utterance.onend = () => {
      setIsPlayingAudio(false);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
    };

    utteranceRef.current = utterance;
    synthRef.current.speak(utterance);
    setIsPlayingAudio(true);
  };

  const handleCopyChapter = () => {
    if (!currentChapter) return;
    const text = `${onlineBook.bookTitle} - ${onlineBook.author}\n${currentChapter.title}\n\n${currentChapter.content}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Theme styling configurations
  const themeClasses: Record<ReaderTheme, { container: string; content: string; border: string; text: string; subtext: string; highlight: string }> = {
    sepia: {
      container: 'bg-[#F9F5EC] text-[#2C2416]',
      content: 'bg-[#F4ECE1] text-[#2C2416]',
      border: 'border-[#E3D7C5]',
      text: 'text-[#2C2416]',
      subtext: 'text-[#6E5D4A]',
      highlight: 'bg-[#EBDDC8]',
    },
    light: {
      container: 'bg-white text-stone-900',
      content: 'bg-stone-50 text-stone-900',
      border: 'border-stone-200',
      text: 'text-stone-900',
      subtext: 'text-stone-600',
      highlight: 'bg-amber-100',
    },
    dark: {
      container: 'bg-[#18181B] text-stone-100',
      content: 'bg-[#121214] text-stone-200',
      border: 'border-stone-800',
      text: 'text-stone-100',
      subtext: 'text-stone-400',
      highlight: 'bg-stone-800',
    },
    mint: {
      container: 'bg-[#F2F7F4] text-[#1B3626]',
      content: 'bg-[#E7F0EB] text-[#1B3626]',
      border: 'border-[#CFE0D6]',
      text: 'text-[#1B3626]',
      subtext: 'text-[#3E654F]',
      highlight: 'bg-[#D6E6DC]',
    },
  };

  const currentThemeStyle = themeClasses[theme];

  const fontSizeClasses: Record<FontSize, string> = {
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-loose',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div
        ref={containerRef}
        className={`w-full max-w-5xl h-[94vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border ${currentThemeStyle.container} ${currentThemeStyle.border} transition-colors duration-200`}
      >
        {/* Top Header Bar */}
        <header className={`px-4 sm:px-6 py-3.5 border-b flex items-center justify-between gap-3 ${currentThemeStyle.border} shrink-0`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  Hồ Sơ Đọc & Gợi Ý
                </span>
                {onlineBook.genre && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${currentThemeStyle.highlight}`}>
                    {onlineBook.genre}
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-serif font-bold truncate max-w-[280px] sm:max-w-md">
                {onlineBook.bookTitle}
              </h2>
              <p className={`text-xs truncate ${currentThemeStyle.subtext}`}>
                Tác giả: <strong className="font-semibold">{onlineBook.author}</strong>
                {onlineBook.publisher && ` • ${onlineBook.publisher}`}
              </p>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Audio Read-Aloud Button */}
            <button
              onClick={handleToggleSpeech}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border ${
                isPlayingAudio
                  ? 'bg-amber-600 text-white border-amber-500 shadow-sm animate-pulse'
                  : `${currentThemeStyle.highlight} ${currentThemeStyle.text} border-transparent hover:border-amber-400`
              }`}
              title="Nghe giọng đọc tiếng Việt"
            >
              {isPlayingAudio ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-white" />
                  <span className="hidden sm:inline">Tạm dừng</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span className="hidden sm:inline">Nghe nội dung</span>
                </>
              )}
            </button>

            {/* Font Size Selector */}
            <div className={`hidden md:flex items-center rounded-xl p-0.5 border ${currentThemeStyle.border} ${currentThemeStyle.highlight}`}>
              {(['sm', 'base', 'lg', 'xl'] as FontSize[]).map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`px-2 py-1 text-xs font-serif font-bold rounded-lg transition cursor-pointer ${
                    fontSize === size ? 'bg-amber-600 text-white shadow-xs' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {size === 'sm' ? 'A-' : size === 'base' ? 'A' : size === 'lg' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>

            {/* Theme Picker */}
            <div className={`flex items-center rounded-xl p-0.5 border ${currentThemeStyle.border} ${currentThemeStyle.highlight}`}>
              <button
                onClick={() => setTheme('sepia')}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs transition cursor-pointer ${
                  theme === 'sepia' ? 'bg-[#E3D7C5] text-[#2C2416] font-bold ring-1 ring-amber-600' : 'opacity-60'
                }`}
                title="Trang giấy ngà (Sepia)"
              >
                📜
              </button>
              <button
                onClick={() => setTheme('light')}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs transition cursor-pointer ${
                  theme === 'light' ? 'bg-white text-stone-900 font-bold ring-1 ring-amber-600 shadow-xs' : 'opacity-60'
                }`}
                title="Giao diện sáng"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setTheme('mint')}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs transition cursor-pointer ${
                  theme === 'mint' ? 'bg-[#CFE0D6] text-[#1B3626] font-bold ring-1 ring-emerald-600' : 'opacity-60'
                }`}
                title="Dịu mắt (Bạc hà)"
              >
                🌿
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs transition cursor-pointer ${
                  theme === 'dark' ? 'bg-stone-800 text-stone-100 font-bold ring-1 ring-amber-500' : 'opacity-60'
                }`}
                title="Chế độ ban đêm"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Fullscreen Button */}
            <button
              onClick={toggleFullscreen}
              className={`p-2 rounded-xl transition cursor-pointer ${currentThemeStyle.highlight} opacity-70 hover:opacity-100`}
              title="Toàn màn hình"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl transition cursor-pointer bg-stone-200/50 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300"
              title="Đóng cửa sổ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Navigation Tabs (Chapters, Quotes, Characters, Discussion) */}
        <div className={`px-4 sm:px-6 py-2 border-b flex items-center justify-between gap-2 overflow-x-auto ${currentThemeStyle.border} shrink-0 text-xs`}>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setActiveTab('chapters')}
              className={`px-3 py-1.5 rounded-xl font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'chapters'
                  ? 'bg-amber-600 text-white shadow-xs font-semibold'
                  : `${currentThemeStyle.highlight} opacity-80 hover:opacity-100`
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Các Chặng Đọc ({chapters.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('quotes')}
              className={`px-3 py-1.5 rounded-xl font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'quotes'
                  ? 'bg-amber-600 text-white shadow-xs font-semibold'
                  : `${currentThemeStyle.highlight} opacity-80 hover:opacity-100`
              }`}
            >
              <Quote className="w-3.5 h-3.5" />
              <span>Danh Ngôn ({onlineBook.curatedQuotes?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('characters')}
              className={`px-3 py-1.5 rounded-xl font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'characters'
                  ? 'bg-amber-600 text-white shadow-xs font-semibold'
                  : `${currentThemeStyle.highlight} opacity-80 hover:opacity-100`
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Hồ Sơ Nhân Vật ({onlineBook.characterProfiles?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('discussion')}
              className={`px-3 py-1.5 rounded-xl font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'discussion'
                  ? 'bg-amber-600 text-white shadow-xs font-semibold'
                  : `${currentThemeStyle.highlight} opacity-80 hover:opacity-100`
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Câu Hỏi Thảo Luận</span>
            </button>
          </div>

          {onGoToReview && (
            <button
              onClick={() => {
                onClose();
                onGoToReview();
              }}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white flex items-center gap-1.5 shadow-sm transition cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>Xem Bài Giới Thiệu Hoàn Chỉnh</span>
            </button>
          )}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Chapter Drawer (Visible when on chapters tab) */}
          {activeTab === 'chapters' && (
            <aside className={`w-64 sm:w-72 border-r p-3 sm:p-4 overflow-y-auto hidden md:flex flex-col gap-2 shrink-0 ${currentThemeStyle.border}`}>
              <div className="flex items-center justify-between pb-2 border-b border-stone-200/40">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${currentThemeStyle.subtext}`}>
                  Các Phần Gợi Ý
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-medium">
                  {chapters.length} phần
                </span>
              </div>

              <div className="space-y-1.5 mt-1">
                {chapters.map((ch, idx) => {
                  const isSelected = selectedChapterIdx === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedChapterIdx(idx)}
                      className={`w-full text-left p-2.5 rounded-xl transition cursor-pointer border ${
                        isSelected
                          ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                          : `${currentThemeStyle.highlight} border-transparent hover:border-amber-400/50`
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold opacity-80">
                        <span>Phần {ch.chapterNumber}</span>
                        <span>{ch.readingTimeMinutes || 3} phút</span>
                      </div>
                      <div className="font-serif font-bold text-xs truncate mt-0.5">
                        {ch.title.replace(/^Chương \d+[:\s-]*/i, '') || ch.title}
                      </div>
                      {ch.summary && (
                        <p className={`text-[10px] line-clamp-2 mt-1 ${isSelected ? 'text-amber-100' : currentThemeStyle.subtext}`}>
                          {ch.summary}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Book Synopsis Card in sidebar */}
              {onlineBook.synopsis && (
                <div className="mt-auto pt-3 border-t border-stone-200/40 text-xs">
                  <span className={`text-[10px] font-bold uppercase ${currentThemeStyle.subtext}`}>
                    Khái Quát Tác Phẩm
                  </span>
                  <p className={`text-[11px] mt-1 line-clamp-4 leading-relaxed ${currentThemeStyle.subtext}`}>
                    {onlineBook.synopsis}
                  </p>
                </div>
              )}
            </aside>
          )}

          {/* Reading Display Area */}
          <main ref={contentAreaRef} className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-3xl mx-auto w-full">
            {onlineBook.onlineReadingSourceNote && (
              <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                <strong className="block mb-1">Lưu ý về nguồn nội dung</strong>
                {onlineBook.onlineReadingSourceNote}
              </div>
            )}
            {activeTab === 'chapters' && currentChapter && (
              <article className="space-y-6">
                {/* Chapter Header */}
                <div className="text-center pb-6 border-b border-stone-300/40 dark:border-stone-800 space-y-2">
                  <span className="text-xs uppercase tracking-widest font-bold text-amber-600 dark:text-amber-400">
                    Phần {currentChapter.chapterNumber} trên {chapters.length} • {currentChapter.readingTimeMinutes || 3} phút đọc
                  </span>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold tracking-tight">
                    {currentChapter.title}
                  </h1>
                  {currentChapter.subtitle && (
                    <p className={`text-sm italic font-serif ${currentThemeStyle.subtext}`}>
                      ~ {currentChapter.subtitle} ~
                    </p>
                  )}
                  {currentChapter.keyTakeaway && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-amber-500/15 text-amber-800 dark:text-amber-300 font-medium">
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      <span>{currentChapter.keyTakeaway}</span>
                    </div>
                  )}
                </div>

                {/* Mobile Chapter Selector (if on mobile) */}
                <div className="flex md:hidden items-center justify-between p-2 rounded-xl bg-amber-500/10 text-xs">
                  <button
                    disabled={selectedChapterIdx === 0}
                    onClick={() => setSelectedChapterIdx((prev) => Math.max(0, prev - 1))}
                    className="p-1 rounded-lg disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-bold">
                    Phần {selectedChapterIdx + 1} / {chapters.length}
                  </span>
                  <button
                    disabled={selectedChapterIdx === chapters.length - 1}
                    onClick={() => setSelectedChapterIdx((prev) => Math.min(chapters.length - 1, prev + 1))}
                    className="p-1 rounded-lg disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Chapter Prose Content */}
                <div
                  className={`font-serif space-y-4 text-justify ${fontSizeClasses[fontSize]} whitespace-pre-line`}
                >
                  {currentChapter.content}
                </div>

                {/* Chapter Footer Actions */}
                <div className="pt-8 border-t border-stone-300/40 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyChapter}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                        copied
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : `${currentThemeStyle.highlight} ${currentThemeStyle.border} hover:border-amber-400`
                      }`}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Đã sao chép' : 'Sao chép đoạn trích'}</span>
                    </button>
                  </div>

                  {/* Previous / Next Chapter Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      disabled={selectedChapterIdx === 0}
                      onClick={() => setSelectedChapterIdx((prev) => Math.max(0, prev - 1))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer border ${currentThemeStyle.border} ${currentThemeStyle.highlight} disabled:opacity-40`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Chương trước</span>
                    </button>
                    <button
                      disabled={selectedChapterIdx === chapters.length - 1}
                      onClick={() => setSelectedChapterIdx((prev) => Math.min(chapters.length - 1, prev + 1))}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer bg-amber-600 hover:bg-amber-500 text-white shadow-xs disabled:opacity-40"
                    >
                      <span>Chương tiếp</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* TAB: Curated Quotes */}
            {activeTab === 'quotes' && (
              <div className="space-y-6">
                <div className="text-center pb-4 border-b border-stone-300/40 space-y-1">
                  <h2 className="text-2xl font-serif font-bold">Danh Ngôn & Câu Văn Đắt Giá</h2>
                  <p className={`text-xs ${currentThemeStyle.subtext}`}>
                    Những câu nói lay động trái tim người đọc từ cuốn sách &ldquo;{onlineBook.bookTitle}&rdquo;
                  </p>
                </div>

                <div className="grid gap-4">
                  {(onlineBook.curatedQuotes || []).map((quote, idx) => (
                    <div
                      key={idx}
                      className={`p-5 rounded-2xl border ${currentThemeStyle.border} ${currentThemeStyle.content} relative overflow-hidden shadow-xs`}
                    >
                      <Quote className="w-8 h-8 text-amber-500/25 absolute top-3 right-3" />
                      <p className="font-serif italic text-base sm:text-lg leading-relaxed relative z-10">
                        &ldquo;{quote}&rdquo;
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-stone-300/30">
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {onlineBook.author}
                        </span>
                        <span className={`text-[10px] ${currentThemeStyle.subtext}`}>
                          {onlineBook.bookTitle}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: Character Profiles */}
            {activeTab === 'characters' && (
              <div className="space-y-6">
                <div className="text-center pb-4 border-b border-stone-300/40 space-y-1">
                  <h2 className="text-2xl font-serif font-bold">Hồ Sơ Nhân Vật Nổi Bật</h2>
                  <p className={`text-xs ${currentThemeStyle.subtext}`}>
                    Tìm hiểu tính cách và vai trò của các nhân vật trong tác phẩm
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {(onlineBook.characterProfiles || []).map((char, idx) => (
                    <div
                      key={idx}
                      className={`p-5 rounded-2xl border ${currentThemeStyle.border} ${currentThemeStyle.content} space-y-2`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif font-bold text-lg text-amber-600 dark:text-amber-400">
                          {char.name}
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                          {char.role}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                        Tính cách: <span className="font-normal italic">{char.personality}</span>
                      </div>
                      <p className={`text-xs leading-relaxed ${currentThemeStyle.subtext}`}>
                        {char.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: Discussion & Moral Lessons */}
            {activeTab === 'discussion' && (
              <div className="space-y-6">
                <div className="text-center pb-4 border-b border-stone-300/40 space-y-1">
                  <h2 className="text-2xl font-serif font-bold">Bài Học & Câu Hỏi Thảo Luận</h2>
                  <p className={`text-xs ${currentThemeStyle.subtext}`}>
                    Tài liệu dành cho giáo viên và thủ thư hướng dẫn học sinh trong tiết đọc thư viện
                  </p>
                </div>

                {/* Moral Lessons */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> 3 Bài Học Cho Lứa Tuổi Tiểu Học:
                  </h3>
                  <div className="grid gap-2.5">
                    {(onlineBook.moralLessons || []).map((lesson, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border ${currentThemeStyle.border} ${currentThemeStyle.content} flex items-start gap-3`}
                      >
                        <span className="w-6 h-6 rounded-full bg-amber-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <p className="text-xs sm:text-sm font-medium leading-relaxed">
                          {lesson}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Discussion Questions */}
                <div className="space-y-3 pt-4 border-t border-stone-300/40">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4" /> Câu Hỏi Đố Vui & Gợi Mở Tiết Đọc Thư Viện:
                  </h3>
                  <div className="grid gap-2.5">
                    {(onlineBook.discussionQuestions || []).map((q, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border ${currentThemeStyle.border} ${currentThemeStyle.content} flex items-start gap-3`}
                      >
                        <span className="w-6 h-6 rounded-full bg-stone-300 dark:bg-stone-700 font-bold text-xs flex items-center justify-center shrink-0">
                          Q{idx + 1}
                        </span>
                        <p className="text-xs sm:text-sm font-serif leading-relaxed">
                          {q}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
