import React, { useState, useMemo } from 'react';
import {
  FileUp,
  BookMarked,
  FileText,
  Sparkles,
  ArrowRight,
  UploadCloud,
  AlertCircle,
  Loader2,
  Check,
  Search,
  BookOpen,
  Info,
  X,
  Bookmark,
  Compass,
  Star,
  Users,
  Globe,
  ExternalLink,
  BookmarkCheck,
  Zap,
} from 'lucide-react';
import { SAMPLE_BOOKS, SAMPLE_BOOK_CATEGORIES } from '../data/sampleBooks';
import { CURATED_ONLINE_BOOKS, CuratedOnlineBook } from '../data/curatedOnlineBooks';
import { BookMetadata, BookDNA, SampleBook, OnlineBookData, BookReviewResult, IntroStyleCategory } from '../types';
import { getSavedLibrarySettings } from '../utils/librarySettings';
import { INTRO_STYLES } from '../data/narrativeStyles';

interface Step1Props {
  onAnalysisComplete: (metadata: BookMetadata, dna: BookDNA, onlineBook?: OnlineBookData) => void;
  selectedIntroStyle: IntroStyleCategory;
  onIntroStyleChange: (style: IntroStyleCategory) => void;
  onFullOnlineComplete?: (
    metadata: BookMetadata,
    dna: BookDNA,
    reviewResult: BookReviewResult,
    onlineBook: OnlineBookData
  ) => void;
  onOpenOnlineReader?: (onlineBook: OnlineBookData) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  setError: (msg: string | null) => void;
}

export const Step1SourceSelection: React.FC<Step1Props> = ({
  onAnalysisComplete,
  selectedIntroStyle,
  onIntroStyleChange,
  onFullOnlineComplete,
  onOpenOnlineReader,
  isLoading,
  setIsLoading,
  setError,
}) => {
  const [activeTab, setActiveTab] = useState<'online' | 'sample' | 'upload' | 'text'>('online');
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [selectedSampleId, setSelectedSampleId] = useState<string>('de-men-phieu-luu-ky');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewBook, setPreviewBook] = useState<SampleBook | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Online Book Reading Input State
  const [onlineBookTitle, setOnlineBookTitle] = useState<string>('Dế Mèn phiêu lưu ký');
  const [onlineAuthor, setOnlineAuthor] = useState<string>('Tô Hoài');
  const [onlineUrl, setOnlineUrl] = useState<string>('');
  const [onlineNote, setOnlineNote] = useState<string>('');
  const [selectedCuratedId, setSelectedCuratedId] = useState<string>('de-men');
  const [onlineLoadingStage, setOnlineLoadingStage] = useState<number>(0);

  // Filter sample books based on category and search query
  const filteredSampleBooks = useMemo(() => {
    return SAMPLE_BOOKS.filter((book) => {
      const matchCategory =
        selectedCategory === 'all' || book.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchCategory;

      const matchSearch =
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        (book.translator && book.translator.toLowerCase().includes(q)) ||
        book.genre.toLowerCase().includes(q) ||
        book.description.toLowerCase().includes(q) ||
        (book.categoryName && book.categoryName.toLowerCase().includes(q));

      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const selectedBookObj = useMemo(() => {
    return SAMPLE_BOOKS.find((b) => b.id === selectedSampleId) || SAMPLE_BOOKS[0];
  }, [selectedSampleId]);

  const handleSelectCuratedBook = (curated: CuratedOnlineBook) => {
    setSelectedCuratedId(curated.id);
    setOnlineBookTitle(curated.title);
    setOnlineAuthor(curated.author);
    if (curated.defaultNote) {
      setOnlineNote(curated.defaultNote);
    }
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setError(null);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  // Online Reading Execution Handler
  const handleOnlineAnalyze = async (mode: 'full' | 'reader-only' | 'step2' = 'full') => {
    if (!onlineBookTitle.trim()) {
      setError('Vui lòng nhập tên cuốn sách để phân tích thông tin.');
      return;
    }

    setError(null);
    setIsLoading(true);
    setOnlineLoadingStage(1);

    const timer1 = setTimeout(() => setOnlineLoadingStage(2), 2400);
    const timer2 = setTimeout(() => setOnlineLoadingStage(3), 5200);
    const timer3 = setTimeout(() => setOnlineLoadingStage(4), 8000);

    try {
      const librarySettings = getSavedLibrarySettings();
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/read-and-review-online`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: onlineBookTitle.trim(),
          author: onlineAuthor.trim(),
          onlineSourceUrl: onlineUrl.trim() || undefined,
          userNote: onlineNote.trim() || undefined,
          librarySettings,
        }),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Phân tích thông tin sách và biên tập thất bại.');
      }

      const { metadata, dna, reviewResult, onlineBook } = resData.data;

      if (mode === 'reader-only') {
        if (onOpenOnlineReader) {
          onOpenOnlineReader(onlineBook);
        }
      } else if (mode === 'step2') {
        onAnalysisComplete(metadata, dna, onlineBook);
      } else {
        // mode === 'full' -> Jump straight to step 4 with full review!
        if (onFullOnlineComplete) {
          onFullOnlineComplete(metadata, dna, reviewResult, onlineBook);
        } else {
          onAnalysisComplete(metadata, dna, onlineBook);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Đã xảy ra lỗi khi phân tích thông tin sách và biên soạn bài giới thiệu.');
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      setIsLoading(false);
      setOnlineLoadingStage(0);
    }
  };

  const handleAnalyze = async () => {
    if (activeTab === 'online') {
      return handleOnlineAnalyze('step2');
    }

    setError(null);
    setIsLoading(true);

    try {
      let bodyData: any = {};

      if (activeTab === 'sample') {
        bodyData = { sampleBookId: selectedSampleId };
      } else if (activeTab === 'text') {
        if (!pastedText.trim()) {
          throw new Error('Vui lòng nhập văn bản hoặc trích đoạn cuốn sách.');
        }
        bodyData = { bookText: pastedText };
      } else if (activeTab === 'upload') {
        if (!file) {
          throw new Error('Vui lòng tải lên file PDF hoặc hình ảnh trang bìa/thông tin sách.');
        }

        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            // Extract base64 part
            const base64String = result.split(',')[1];
            resolve(base64String);
          };
          reader.onerror = (err) => reject(err);
          reader.readAsDataURL(file);
        });

        bodyData = {
          fileBase64: base64,
          mimeType: file.type || 'application/pdf',
        };
      }

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/analyze-book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Phân tích sách thất bại. Vui lòng kiểm tra lại dữ liệu.');
      }

      onAnalysisComplete(resData.data.metadata, resData.data.dna);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Đã xảy ra lỗi khi đọc thông tin sách.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Introduction Card */}
      <div className="bg-gradient-to-r from-amber-900/90 via-stone-900 to-amber-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-amber-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 translate-x-10 -translate-y-10 pointer-events-none">
          <BookMarked className="w-96 h-96 text-amber-300" />
        </div>
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 text-amber-200 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Hệ Thống Biên Tập Giới Thiệu Sách & Poster Thư Viện
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-amber-100">
            Kho Sách Mẫu Thiếu Nhi Phong Phú & Đa Dạng
          </h2>
          <p className="text-stone-300 text-sm leading-relaxed">
            Chọn ngay từ kho <strong>20 tác phẩm kinh điển thiếu nhi Việt Nam và thế giới</strong>, sách danh nhân lịch sử (Trần Quốc Toản, Bác Hồ), hạt giống tâm hồn và khám phá khoa học; hoặc tải file PDF/ảnh bìa để AI tự động trích xuất DNA cuốn sách.
          </p>
        </div>
      </div>

      {/* Tabs Selection */}
      <div className="bg-stone-900/90 rounded-2xl border border-stone-800 p-5 sm:p-6 shadow-lg space-y-6">
        <div className="flex border-b border-stone-800 pb-3 gap-2 sm:gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('online')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              activeTab === 'online'
                ? 'bg-linear-to-r from-amber-600 via-amber-500 to-amber-700 text-white shadow-lg shadow-amber-950/50 font-bold ring-2 ring-amber-400'
                : 'bg-stone-800/80 text-amber-200 hover:text-white hover:bg-stone-800 border border-amber-600/30'
            }`}
          >
            <Globe className="w-4 h-4 text-amber-300" />
            <span>Phân Tích Sách & Viết Bài</span>
            <span className="text-[10px] bg-amber-400 text-stone-950 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-xs">
              Mới
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sample')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              activeTab === 'sample'
                ? 'bg-amber-600 text-white shadow-md font-semibold'
                : 'bg-stone-800/60 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Kho Sách Mẫu ({SAMPLE_BOOKS.length} cuốn)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-amber-600 text-white shadow-md font-semibold'
                : 'bg-stone-800/60 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
          >
            <FileUp className="w-4 h-4" />
            <span>Tải File PDF / Ảnh Bìa</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              activeTab === 'text'
                ? 'bg-amber-600 text-white shadow-md font-semibold'
                : 'bg-stone-800/60 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Dán Văn Bản Sách</span>
          </button>
        </div>

        {/* Tab 0: ĐỌC SÁCH TRỰC TUYẾN & BIÊN SOẠN TỰ ĐỘNG (NEW FEATURE) */}
        {activeTab === 'online' && (
          <div className="space-y-6">
            {/* Info Banner */}
            <div className="bg-gradient-to-r from-amber-950/70 via-stone-900 to-stone-950 p-4 sm:p-5 rounded-2xl border border-amber-500/30 space-y-2 relative overflow-hidden">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                <Globe className="w-4 h-4 text-amber-400" />
                <span>Phân Tích Thông Tin Sách & Biên Soạn Bài Giới Thiệu</span>
              </div>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-4xl">
                Nhập <strong>Tên cuốn sách</strong> và <strong>Tên tác giả</strong> hoặc chọn một tác phẩm mẫu để AI phân tích thông tin, lập hồ sơ đọc sách, nhận diện các đặc điểm nổi bật và <strong>biên soạn bài giới thiệu hoàn chỉnh</strong>. Kết quả được xây dựng từ dữ liệu bạn cung cấp và tri thức sẵn có của AI; <strong>đường dẫn tham khảo không có nghĩa là hệ thống đã truy cập hoặc đọc toàn văn</strong>. Để bài viết sát với ấn bản đang sử dụng, hãy tải lên PDF có nội dung hoặc dán văn bản/trích đoạn sách, rồi kiểm tra lại các dữ kiện trước khi xuất bản.
              </p>
            </div>

            {/* Book Inputs Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-950/80 p-5 rounded-2xl border border-stone-800">
              {/* Book Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tên Cuốn Sách *</span>
                </label>
                <input
                  type="text"
                  value={onlineBookTitle}
                  onChange={(e) => setOnlineBookTitle(e.target.value)}
                  placeholder="Ví dụ: Dế Mèn phiêu lưu ký, Cho tôi xin một vé đi tuổi thơ..."
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 font-medium"
                />
              </div>

              {/* Author */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tên Tác Giả *</span>
                </label>
                <input
                  type="text"
                  value={onlineAuthor}
                  onChange={(e) => setOnlineAuthor(e.target.value)}
                  placeholder="Ví dụ: Tô Hoài, Nguyễn Nhật Ánh, Antoine de Saint-Exupéry..."
                  className="w-full bg-stone-900 border border-stone-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 font-medium"
                />
              </div>

              {/* Online Source / URL (Optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-300 flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
                  <span>Liên Kết Tham Khảo (Tùy Chọn)</span>
                </label>
                <input
                  type="text"
                  value={onlineUrl}
                  onChange={(e) => setOnlineUrl(e.target.value)}
                  placeholder="Dán đường dẫn tham khảo (hệ thống không bảo đảm truy cập được nội dung liên kết)"
                  className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>

              {/* Custom Note */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-stone-400" />
                  <span>Yêu cầu riêng / Điểm nhấn cho bài viết (Tùy chọn)</span>
                </label>
                <input
                  type="text"
                  value={onlineNote}
                  onChange={(e) => setOnlineNote(e.target.value)}
                  placeholder="Ví dụ: Nhấn mạnh bài học tình bạn / Phù hợp học sinh lớp 3..."
                  className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>
            </div>

            {/* Quick Pick Curated Books */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  Chọn Nhanh Tác Phẩm Kinh Điển Thiếu Nhi Có Sẵn (12 Cuốn Tiêu Biểu):
                </span>
                <span className="text-[11px] text-stone-400">
                  Bấm để tự động điền Tên sách & Tác giả
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CURATED_ONLINE_BOOKS.map((b) => {
                  const isSelected =
                    onlineBookTitle.trim().toLowerCase() === b.title.toLowerCase();
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleSelectCuratedBook(b)}
                      className={`text-left p-3.5 rounded-2xl transition cursor-pointer border flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'bg-gradient-to-br from-amber-950/80 to-stone-900 border-amber-500 shadow-md ring-1 ring-amber-400'
                          : 'bg-stone-950/60 border-stone-800/80 hover:bg-stone-900 hover:border-amber-500/40 text-stone-300'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xl shrink-0">{b.coverEmoji}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${b.badgeColor}`}>
                            {b.gradeBadge}
                          </span>
                        </div>
                        <h4 className="font-serif font-bold text-sm text-stone-100 group-hover:text-amber-200 truncate">
                          {b.title}
                        </h4>
                        <p className="text-xs text-amber-400/90 font-medium">
                          {b.author}
                        </p>
                        <p className="text-[11px] text-stone-400 line-clamp-2 leading-relaxed">
                          {b.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-stone-800/50 text-[10px] text-stone-400">
                        <span>{b.genre}</span>
                        {isSelected && (
                          <span className="text-amber-400 font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Đã chọn
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multi-Stage Loading Indicator for Online Reading */}
            {isLoading && (
              <div className="p-5 rounded-2xl bg-amber-950/40 border border-amber-500/50 space-y-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                  <span className="text-sm font-bold text-amber-200">
                    AI đang phân tích thông tin và biên soạn nội dung cho cuốn sách &ldquo;{onlineBookTitle}&rdquo;...
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs pt-1">
                  <div className={`p-2 rounded-xl border ${onlineLoadingStage >= 1 ? 'bg-amber-600/30 border-amber-500 text-amber-200' : 'bg-stone-900 border-stone-800 text-stone-500'}`}>
                    1. Tiếp nhận thông tin và nguồn tham khảo
                  </div>
                  <div className={`p-2 rounded-xl border ${onlineLoadingStage >= 2 ? 'bg-amber-600/30 border-amber-500 text-amber-200' : 'bg-stone-900 border-stone-800 text-stone-500'}`}>
                    2. Phân tích dữ kiện sách có thể xác minh
                  </div>
                  <div className={`p-2 rounded-xl border ${onlineLoadingStage >= 3 ? 'bg-amber-600/30 border-amber-500 text-amber-200' : 'bg-stone-900 border-stone-800 text-stone-500'}`}>
                    3. Lập hồ sơ sách và nhận diện DNA
                  </div>
                  <div className={`p-2 rounded-xl border ${onlineLoadingStage >= 4 ? 'bg-amber-600/30 border-amber-500 text-amber-200' : 'bg-stone-900 border-stone-800 text-stone-500'}`}>
                    4. Biên soạn bài giới thiệu hoàn chỉnh
                  </div>
                </div>
              </div>
            )}

            {/* STYLE PICKER: choose before book analysis */}
            <div className="rounded-2xl border-2 border-amber-500/50 bg-amber-950/30 p-5 space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-black text-amber-200 uppercase tracking-wide">BƯỚC TIẾP THEO: CHỌN PHONG CÁCH GIỚI THIỆU SÁCH</h3>
                <p className="text-xs text-stone-300 mt-1">Chọn phong cách ngay sau khi chọn sách. Hệ thống sẽ ghi nhớ lựa chọn này và dùng khi phân tích, biên tập bài giới thiệu.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="button" onClick={() => onIntroStyleChange(selectedIntroStyle === 'ai_auto_style' ? 'author_centric' : selectedIntroStyle)} aria-pressed={selectedIntroStyle !== 'ai_auto_style'} className={`rounded-xl border p-4 text-left transition-all ${selectedIntroStyle !== 'ai_auto_style' ? 'border-emerald-400 bg-emerald-950/50 ring-2 ring-emerald-500/30' : 'border-stone-700 bg-stone-950/60'}`}>
                  <span className="block text-sm font-bold text-emerald-200">✍️ CÁ NHÂN TỰ CHỌN</span><span className="block text-xs text-stone-300 mt-1">Cô chủ động chọn trường phái biên tập.</span>
                </button>
                <button type="button" onClick={() => onIntroStyleChange('ai_auto_style')} aria-pressed={selectedIntroStyle === 'ai_auto_style'} className={`rounded-xl border p-4 text-left transition-all ${selectedIntroStyle === 'ai_auto_style' ? 'border-sky-400 bg-sky-950/50 ring-2 ring-sky-500/30' : 'border-stone-700 bg-stone-950/60'}`}>
                  <span className="block text-sm font-bold text-sky-200">🤖 AI TỰ ĐỘNG CHỌN</span><span className="block text-xs text-stone-300 mt-1">AI phân tích nội dung sách rồi chọn phong cách phù hợp.</span>
                </button>
              </div>
              {selectedIntroStyle !== 'ai_auto_style' && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {INTRO_STYLES.filter((style) => style.id !== 'ai_auto_style').map((style) => <button key={style.id} type="button" onClick={() => onIntroStyleChange(style.id)} aria-pressed={selectedIntroStyle === style.id} className={`rounded-lg border p-3 text-left text-xs transition-all ${selectedIntroStyle === style.id ? 'border-amber-400 bg-amber-900/50 text-amber-100' : 'border-stone-700 bg-stone-950/60 text-stone-300 hover:border-amber-700'}`}><span className="font-bold block">{style.name}</span><span className="block mt-1 opacity-80">{style.description}</span></button>)}
              </div>}
              <p className="text-xs font-semibold text-amber-300">Đã chọn: {INTRO_STYLES.find((style) => style.id === selectedIntroStyle)?.name || 'Chưa chọn'}</p>
            </div>

            {/* 3 Action Buttons for Online Mode */}
            <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-stone-800">
              {/* Action 1: Open Online Reader directly */}
              <button
                type="button"
                onClick={() => handleOnlineAnalyze('reader-only')}
                disabled={isLoading}
                className="px-4 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-bold flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Mở Hồ Sơ Đọc & Gợi Ý Thảo Luận</span>
              </button>

              {/* Action 2: Go to Step 2 for metadata review */}
              <button
                type="button"
                onClick={() => handleOnlineAnalyze('step2')}
                disabled={isLoading}
                className="px-4 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-bold flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <Compass className="w-4 h-4 text-stone-400" />
                <span>Phân Tích Thông Tin & Rà Soát Siêu Dữ Liệu (Qua Bước 2)</span>
              </button>

              {/* Action 3: Analyze only after the user has selected an editorial style */}
              <button
                type="button"
                onClick={() => handleOnlineAnalyze('step2')}
                disabled={isLoading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-950/50 transition cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Đang Phân Tích & Biên Soạn...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-200" />
                    <span>🚀 Tiếp Tục: Phân Tích & Xác Nhận Sách Viết Bài Hoàn Chỉnh</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Tab 1: Enhanced Sample Books Library */}
        {activeTab === 'sample' && (
          <div className="space-y-5">
            {/* Search & Category Filter Header */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-stone-300">
                  Khám phá kho sách chuẩn hóa sẵn sàng cho biên tập bài đọc và xuất bản poster báo tường:
                </p>

                {/* Search Box */}
                <div className="relative min-w-[240px] sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên sách, tác giả, thể loại..."
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-9 pr-8 py-2 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
                {SAMPLE_BOOK_CATEGORIES.map((cat) => {
                  const count =
                    cat.id === 'all'
                      ? SAMPLE_BOOKS.length
                      : SAMPLE_BOOKS.filter((b) => b.category === cat.id).length;
                  const isActive = selectedCategory === cat.id;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                        isActive
                          ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                          : 'bg-stone-950 text-stone-400 hover:text-stone-200 border-stone-800 hover:border-stone-700'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                          isActive ? 'bg-amber-950 text-amber-200' : 'bg-stone-800 text-stone-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Book Cards Grid */}
            {filteredSampleBooks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSampleBooks.map((book) => {
                  const isSelected = selectedSampleId === book.id;
                  return (
                    <div
                      key={book.id}
                      onClick={() => setSelectedSampleId(book.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between relative group ${
                        isSelected
                          ? 'border-amber-500 bg-amber-950/30 shadow-lg ring-2 ring-amber-500/40'
                          : 'border-stone-800 bg-stone-950/60 hover:border-stone-700 hover:bg-stone-900/80'
                      }`}
                    >
                      {/* Top Badges */}
                      <div>
                        <div className="flex items-center justify-between mb-2 gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                              book.coverColor || 'bg-stone-800 text-stone-200 border-stone-700'
                            }`}
                          >
                            {book.genre}
                          </span>

                          <div className="flex items-center gap-1">
                            {isSelected ? (
                              <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-950/80 border border-amber-500/40 px-2 py-0.5 rounded-full shadow-xs">
                                <Check className="w-3.5 h-3.5" /> Đang Chọn
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewBook(book);
                                }}
                                className="text-[10px] text-stone-400 hover:text-amber-300 p-1 rounded hover:bg-stone-800 transition"
                                title="Xem chi tiết nội dung & DNA tác phẩm"
                              >
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Title & Author */}
                        <h3 className="font-serif font-bold text-base text-stone-100 mb-1 group-hover:text-amber-300 transition-colors line-clamp-1">
                          {book.title}
                        </h3>
                        <p className="text-xs text-amber-400/90 font-medium mb-2">
                          Tác giả: <span className="text-stone-200">{book.author}</span>
                          {book.translator && (
                            <span className="text-stone-400 italic"> (Dịch: {book.translator})</span>
                          )}
                        </p>

                        {/* Description */}
                        <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed mb-3">
                          {book.description}
                        </p>
                      </div>

                      {/* Footer Info */}
                      <div className="pt-2.5 border-t border-stone-800/80 flex items-center justify-between text-[11px] text-stone-400">
                        <span className="truncate max-w-[170px]" title={book.targetAudience}>
                          🎯 {book.targetAudience}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewBook(book);
                          }}
                          className="text-[10px] font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-2 flex items-center gap-0.5"
                        >
                          <span>Xem DNA</span>
                          <Info className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center bg-stone-950/40 rounded-2xl border border-stone-800 space-y-2">
                <BookOpen className="w-8 h-8 text-stone-500 mx-auto" />
                <p className="text-sm font-semibold text-stone-300">
                  Không tìm thấy cuốn sách nào khớp với từ khóa "{searchQuery}"
                </p>
                <p className="text-xs text-stone-500">
                  Hãy thử tìm bằng từ khóa khác hoặc bấm nút xóa tìm kiếm để xem toàn bộ danh mục.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="mt-2 px-3 py-1.5 rounded-xl bg-stone-800 text-stone-200 text-xs font-semibold hover:bg-stone-700 transition"
                >
                  Xem Tất Cả Sách
                </button>
              </div>
            )}

            {/* Currently Selected Book Banner */}
            <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-lg flex-shrink-0">
                  📖
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase text-amber-400 tracking-wider">
                      Cuốn sách đã chọn:
                    </span>
                    <span className="text-stone-300 font-mono text-[10px]">
                      {selectedBookObj.publisher} ({selectedBookObj.publishYear})
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-amber-100 font-serif">
                    {selectedBookObj.title} — {selectedBookObj.author}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setPreviewBook(selectedBookObj)}
                  className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 transition flex items-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>Xem Chi Tiết DNA</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Upload PDF */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all flex flex-col items-center justify-center space-y-3 ${
                dragActive
                  ? 'border-amber-500 bg-amber-950/20 scale-[1.01]'
                  : 'border-stone-700 bg-stone-950/40 hover:border-stone-600'
              }`}
            >
              <div className="w-16 h-16 rounded-full bg-amber-900/30 border border-amber-800/50 flex items-center justify-center text-amber-400 mb-1">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div>
                <p className="text-stone-200 font-medium text-base">
                  Kéo thả file PDF cuốn sách hoặc ảnh chụp trang bìa/thông tin xuất bản vào đây
                </p>
                <p className="text-stone-400 text-xs mt-1">
                  Hỗ trợ các định dạng .PDF, .JPG, .PNG (Dung lượng lên tới 25MB)
                </p>
              </div>

              <label className="cursor-pointer bg-amber-600 hover:bg-amber-500 text-white font-medium text-xs px-5 py-2.5 rounded-xl shadow-md transition-all inline-flex items-center gap-2">
                <FileUp className="w-4 h-4" />
                <span>Chọn File Từ Máy Tính</span>
                <input
                  type="file"
                  accept="application/pdf,image/png,image/jpeg"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {file && (
                <div className="mt-3 p-3 bg-stone-800 rounded-xl border border-amber-500/40 flex items-center gap-3 text-xs text-amber-200 max-w-md w-full justify-between">
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="truncate font-medium">{file.name}</span>
                  </div>
                  <span className="text-stone-400">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
              )}
            </div>

            <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-4 text-xs text-amber-200/90 space-y-1">
              <p className="font-semibold flex items-center gap-1.5 text-amber-300">
                <AlertCircle className="w-4 h-4" /> Quy trình xử lý OCR thông minh:
              </p>
              <p>
                AI sẽ tự động nhận diện chữ, loại bỏ lỗi quét PDF (mất dấu, dính chữ, lỗi font) và bóc tách riêng biệt [Tên sách], [Tác giả], [Dịch giả], [NXB] để hiển thị ở Bảng Xác Nhận trước khi biên tập.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Paste Text */}
        {activeTab === 'text' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-2">
                Nhập hoặc dán nội dung cuốn sách / tóm tắt / trích đoạn:
              </label>
              <textarea
                rows={8}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Dán nội dung sách, lời giới thiệu tác giả hoặc trích đoạn ở đây..."
                className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-sm text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-sans"
              />
            </div>
          </div>
        )}

            {/* {activeTab !== 'online' && (
            STYLE PICKER: choose before book analysis */}
            <div className="rounded-2xl border-2 border-amber-500/50 bg-amber-950/30 p-5 space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-black text-amber-200 uppercase tracking-wide">BƯỚC TIẾP THEO: CHỌN PHONG CÁCH GIỚI THIỆU SÁCH</h3>
                <p className="text-xs text-stone-300 mt-1">Chọn phong cách ngay sau khi chọn sách. Hệ thống sẽ ghi nhớ lựa chọn này và dùng khi phân tích, biên tập bài giới thiệu.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="button" onClick={() => onIntroStyleChange(selectedIntroStyle === 'ai_auto_style' ? 'author_centric' : selectedIntroStyle)} aria-pressed={selectedIntroStyle !== 'ai_auto_style'} className={`rounded-xl border p-4 text-left transition-all ${selectedIntroStyle !== 'ai_auto_style' ? 'border-emerald-400 bg-emerald-950/50 ring-2 ring-emerald-500/30' : 'border-stone-700 bg-stone-950/60'}`}>
                  <span className="block text-sm font-bold text-emerald-200">✍️ CÁ NHÂN TỰ CHỌN</span><span className="block text-xs text-stone-300 mt-1">Cô chủ động chọn trường phái biên tập.</span>
                </button>
                <button type="button" onClick={() => onIntroStyleChange('ai_auto_style')} aria-pressed={selectedIntroStyle === 'ai_auto_style'} className={`rounded-xl border p-4 text-left transition-all ${selectedIntroStyle === 'ai_auto_style' ? 'border-sky-400 bg-sky-950/50 ring-2 ring-sky-500/30' : 'border-stone-700 bg-stone-950/60'}`}>
                  <span className="block text-sm font-bold text-sky-200">🤖 AI TỰ ĐỘNG CHỌN</span><span className="block text-xs text-stone-300 mt-1">AI phân tích nội dung sách rồi chọn phong cách phù hợp.</span>
                </button>
              </div>
              {selectedIntroStyle !== 'ai_auto_style' && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {INTRO_STYLES.filter((style) => style.id !== 'ai_auto_style').map((style) => <button key={style.id} type="button" onClick={() => onIntroStyleChange(style.id)} aria-pressed={selectedIntroStyle === style.id} className={`rounded-lg border p-3 text-left text-xs transition-all ${selectedIntroStyle === style.id ? 'border-amber-400 bg-amber-900/50 text-amber-100' : 'border-stone-700 bg-stone-950/60 text-stone-300 hover:border-amber-700'}`}><span className="font-bold block">{style.name}</span><span className="block mt-1 opacity-80">{style.description}</span></button>)}
              </div>}
              <p className="text-xs font-semibold text-amber-300">Đã chọn: {INTRO_STYLES.find((style) => style.id === selectedIntroStyle)?.name || 'Chưa chọn'}</p>
            </div>
        )}

        {/* Action Button for Non-Online tabs */}
        {activeTab !== 'online' && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isLoading}
              className="w-full sm:w-auto bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-amber-950/40 flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-amber-200" />
                  <span>AI Đang Phân Tích & Nhận Diện Dữ Liệu...</span>
                </>
              ) : (
                <>
                  <span>Tiếp Tục: Phân Tích & Xác Nhận Bảng Dữ Liệu</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 📖 MODAL CHI TIẾT DNA CUỐN SÁCH MẪU                                      */}
      {/* ========================================================================= */}
      {previewBook && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-amber-500/40 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5 text-stone-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-stone-800">
              <div className="space-y-1">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                  {previewBook.categoryName || 'Sách Mẫu Thiếu Nhi'}
                </span>
                <h3 className="text-xl sm:text-2xl font-black font-serif text-amber-100 pt-1">
                  {previewBook.title}
                </h3>
                <p className="text-xs text-amber-300">
                  Tác giả: <strong>{previewBook.author}</strong>
                  {previewBook.translator && ` • Dịch giả: ${previewBook.translator}`}
                  {' • '}NXB: {previewBook.publisher} ({previewBook.publishYear})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewBook(null)}
                className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Description & Audience */}
            <div className="space-y-2 text-xs leading-relaxed text-stone-300 bg-stone-950/60 p-4 rounded-2xl border border-stone-800">
              <p className="font-semibold text-amber-200">Giới thiệu tổng quan:</p>
              <p>{previewBook.description}</p>
              <div className="pt-2 flex items-center gap-3 text-[11px] text-stone-400">
                <span>🎯 Đối tượng: <strong>{previewBook.targetAudience}</strong></span>
                <span>🏷️ Thể loại: <strong>{previewBook.genre}</strong></span>
              </div>
            </div>

            {/* 3 Key Highlights */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                3 Điểm Sáng / Tình Tiết Nổi Bật:
              </h4>
              <div className="space-y-1.5 text-xs">
                {previewBook.highlights.map((h, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 flex items-start gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-amber-900/60 text-amber-300 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                      {idx + 1}
                    </span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Book DNA Breakdown */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                DNA Cốt Lõi Của Tác Phẩm:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-400 font-semibold uppercase">Nhân vật trọng tâm</span>
                  <p className="text-stone-200 font-medium">{previewBook.dna.centralCharacter}</p>
                </div>
                <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-400 font-semibold uppercase">Bối cảnh</span>
                  <p className="text-stone-200 font-medium">{previewBook.dna.setting}</p>
                </div>
                <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-400 font-semibold uppercase">Mâu thuẫn & Cao trào</span>
                  <p className="text-stone-200 font-medium">{previewBook.dna.conflict}</p>
                </div>
                <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 space-y-1">
                  <span className="text-[10px] text-stone-400 font-semibold uppercase">Cảm xúc chủ đạo</span>
                  <p className="text-stone-200 font-medium">{previewBook.dna.dominantEmotion}</p>
                </div>
              </div>
            </div>

            {/* Sample Excerpt */}
            {previewBook.sampleContent && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Trích đoạn tác phẩm:</span>
                <p className="text-xs italic text-stone-300 bg-stone-950 p-3 rounded-xl border border-stone-800 font-serif leading-relaxed line-clamp-3">
                  "{previewBook.sampleContent}"
                </p>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-stone-800">
              <button
                type="button"
                onClick={() => setPreviewBook(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-300 hover:bg-stone-800 transition"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedSampleId(previewBook.id);
                  setPreviewBook(null);
                }}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-lg shadow-amber-950/40 flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Chọn Cuốn Sách Này</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
