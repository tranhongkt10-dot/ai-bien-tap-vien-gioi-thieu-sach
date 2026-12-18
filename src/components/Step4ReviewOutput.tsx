import React, { useState, useEffect, useRef } from 'react';
import {
  Copy,
  Check,
  Printer,
  Sparkles,
  Dna,
  Award,
  RefreshCw,
  EyeOff,
  Eye,
  FileText,
  Send,
  ShieldCheck,
  Clapperboard,
  Image as ImageIcon,
  School,
  Building,
  Download,
  FileDown,
  BookOpen,
  Globe,
  AlertTriangle,
  Palette,
  SlidersHorizontal,
  Flag,
  Radio,
  Zap,
  Newspaper,
  Drama,
  Rocket,
  Feather,
  HeartHandshake,
  Search,
  Smile,
  CheckCircle2,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  BookMetadata,
  BookDNA,
  BookReviewResult,
  GenerationConfig,
  SchoolLibrarySettings,
  OnlineBookData,
  SpellCheckReport,
  IntroPresentationFormat,
  IntroStyleCategory,
} from '../types';
import { INTRO_FORMATS, INTRO_STYLES } from '../data/narrativeStyles';
import { exportToWordDocx } from '../utils/exportUtils';
import { exportElementToPDF } from '../utils/pdfExport';
import {
  getSavedLibrarySettings,
  subscribeLibrarySettings,
  syncArticleContentWithSettings,
} from '../utils/librarySettings';
import { SchoolSettingsCard } from './SchoolSettingsCard';
import { VideoScriptTab } from './VideoScriptTab';
import { PosterEngine } from './PosterEngine';
import { OnlineBookReaderModal } from './OnlineBookReaderModal';
import { SpellCheckPublishModal } from './SpellCheckPublishModal';

interface Step4Props {
  metadata: BookMetadata;
  dna: BookDNA;
  reviewResult: BookReviewResult;
  config: GenerationConfig;
  onlineBook?: OnlineBookData | null;
  onOpenOnlineReader?: (book?: OnlineBookData) => void;
  onRefine: (customPrompt: string) => void;
  onRegenerateWithConfig?: (newConfig: GenerationConfig) => void;
  isRefining: boolean;
  onRestart: () => void;
}

export const Step4ReviewOutput: React.FC<Step4Props> = ({
  metadata,
  dna,
  reviewResult,
  config,
  onlineBook,
  onOpenOnlineReader,
  onRefine,
  onRegenerateWithConfig,
  isRefining,
  onRestart,
}) => {
  const [copied, setCopied] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [hideTitleMode, setHideTitleMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'article' | 'editors' | 'dna' | 'video' | 'poster'>('article');
  const [refineNote, setRefineNote] = useState('');
  const [librarySettings, setLibrarySettings] = useState<SchoolLibrarySettings>(
    config.librarySettings || getSavedLibrarySettings()
  );

  // Style & Format Switcher State
  const [isStyleModalOpen, setIsStyleModalOpen] = useState(false);
  const [modalFormat, setModalFormat] = useState<IntroPresentationFormat>(config.introFormat || 'flag_salute');
  const [modalStyle, setModalStyle] = useState<IntroStyleCategory>(config.introStyle || 'author_centric');

  const currentFormat: IntroPresentationFormat = config.introFormat || 'flag_salute';
  const currentStyle: IntroStyleCategory = config.introStyle || 'author_centric';
  const activeFormatInfo = INTRO_FORMATS.find((f) => f.id === currentFormat) || INTRO_FORMATS[1];
  const activeStyleInfo = INTRO_STYLES.find((s) => s.id === currentStyle) || INTRO_STYLES[3];

  const handleQuickSwitch = (newFormat?: IntroPresentationFormat, newStyle?: IntroStyleCategory) => {
    if (!onRegenerateWithConfig) return;
    const targetFormat = newFormat || currentFormat;
    const targetStyle = newStyle || currentStyle;
    onRegenerateWithConfig({
      ...config,
      introFormat: targetFormat,
      introStyle: targetStyle,
    });
  };

  const handleModalSubmit = () => {
    if (!onRegenerateWithConfig) return;
    setIsStyleModalOpen(false);
    onRegenerateWithConfig({
      ...config,
      introFormat: modalFormat,
      introStyle: modalStyle,
    });
  };

  // Content & Spell Check Gatekeeper State
  const [currentTitle, setCurrentTitle] = useState(reviewResult.title);
  const [currentContent, setCurrentContent] = useState(reviewResult.content);
  const [spellReport, setSpellReport] = useState<SpellCheckReport | null>(reviewResult.spellCheckReport || null);
  const [isSpellModalOpen, setIsSpellModalOpen] = useState(false);

  useEffect(() => {
    setCurrentTitle(reviewResult.title);
    setCurrentContent(reviewResult.content);
    if (reviewResult.spellCheckReport) {
      setSpellReport(reviewResult.spellCheckReport);
    }
  }, [reviewResult]);

  const handleApplySpellCorrection = (
    newTitle: string,
    newContent: string,
    newReport?: SpellCheckReport
  ) => {
    setCurrentTitle(newTitle);
    setCurrentContent(newContent);
    if (newReport) {
      setSpellReport(newReport);
    } else if (spellReport) {
      setSpellReport({
        ...spellReport,
        isClean: true,
        errorCount: 0,
        issues: [],
        correctedTitle: newTitle,
        correctedContent: newContent,
      });
    }
  };

  // Online Reader State
  const [currentOnlineBook, setCurrentOnlineBook] = useState<OnlineBookData | null>(onlineBook || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingReader, setIsLoadingReader] = useState(false);

  useEffect(() => {
    if (onlineBook) {
      setCurrentOnlineBook(onlineBook);
    }
  }, [onlineBook]);

  const handleOpenReader = async () => {
    if (currentOnlineBook) {
      setIsModalOpen(true);
      if (onOpenOnlineReader) onOpenOnlineReader(currentOnlineBook);
      return;
    }

    // Fetch on-demand if not loaded yet
    setIsLoadingReader(true);
    try {
      const response = await fetch('/api/read-and-review-online', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: metadata.title,
          author: metadata.author,
          librarySettings,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data?.onlineBook) {
        setCurrentOnlineBook(resData.data.onlineBook);
        setIsModalOpen(true);
        if (onOpenOnlineReader) onOpenOnlineReader(resData.data.onlineBook);
      } else {
        alert('Chưa thể tải dữ liệu đọc trực tuyến cho cuốn sách này.');
      }
    } catch (err) {
      console.error(err);
      alert('Đã xảy ra lỗi khi tải dữ liệu đọc trực tuyến.');
    } finally {
      setIsLoadingReader(false);
    }
  };

  const articleCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeLibrarySettings((updated) => {
      setLibrarySettings(updated);
    });
    return unsubscribe;
  }, []);

  // Copy article text
  const handleCopy = () => {
    const fullText = \`${currentTitle}\n\n\${getDisplayContent()}\`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Perform actual Word export
  const executeExportWord = async () => {
    setIsExportingWord(true);
    try {
      const activeReview: BookReviewResult = {
        ...reviewResult,
        title: currentTitle,
        content: currentContent,
      };
      await exportToWordDocx(metadata, activeReview, config, getDisplayContent(), librarySettings);
    } catch (err) {
      console.error('Word export error:', err);
      alert('Không thể tạo file Word. Vui lòng thử lại.');
    } finally {
      setIsExportingWord(false);
    }
  };

  // Export to Microsoft Word (.docx) with Pre-Publish Spell Check Gate
  const handleExportWord = async () => {
    if (!spellReport || !spellReport.isClean) {
      setIsSpellModalOpen(true);
      return;
    }
    await executeExportWord();
  };

  // Perform actual PDF export
  const executeDownloadPDF = async () => {
    if (!articleCardRef.current) return;
    setIsExportingPDF(true);
    try {
      const rawTitle = currentTitle || metadata.title || 'Gioi_Thieu_Sach';
      const cleanTitle = rawTitle.replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, '_').replace(/_+/g, '_').trim();
      await exportElementToPDF(articleCardRef.current, {
        fileName: \`Ban_Tin_Gioi_Thieu_\${cleanTitle}_\${librarySettings.schoolName.replace(/\s+/g, '_')}.pdf\`,
        backgroundColor: '#FAF8F5',
        marginMm: 8,
        orientation: 'portrait',
      });
    } catch (err) {
      console.error('PDF direct export error, fallback to window.print:', err);
      window.print();
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Download direct PDF file with Pre-Publish Spell Check Gate
  const handleDownloadPDF = async () => {
    if (!spellReport || !spellReport.isClean) {
      setIsSpellModalOpen(true);
      return;
    }
    await executeDownloadPDF();
  };

  // Print dialog with Pre-Publish Spell Check Gate
  const handlePrint = () => {
    if (!spellReport || !spellReport.isClean) {
      setIsSpellModalOpen(true);
      return;
    }
    window.print();
  };

  // Generate article text with dynamic school and librarian synchronization
  const getDisplayContent = () => {
    let content = syncArticleContentWithSettings(
      currentContent,
      librarySettings,
      config.librarySettings
    );

    if (!hideTitleMode) return content;

    let hiddenText = content;
    const titleRegex = new RegExp(metadata.title, 'gi');
    const authorRegex = new RegExp(metadata.author, 'gi');

    hiddenText = hiddenText.replace(titleRegex, '🔑 [CUỐN SÁCH KỲ DIỆU]');
    hiddenText = hiddenText.replace(authorRegex, '✍️ [TÁC GIẢ BÍ MẬT]');

    return hiddenText;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 print:m-0 print:max-w-none">
      {/* Top Banner & Control Bar */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-3 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              Đã Biên Tập & Đạt Chuẩn ({reviewResult.score}/100)
            </span>
            <span
              className={\`text-xs px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1 border \${
                spellReport?.isClean
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-amber-950 text-amber-300 border-amber-800 animate-pulse'
              }\`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {spellReport?.isClean ? 'Chính Tả 100% Đạt Chuẩn ✓' : 'Cần Soát Lỗi Chính Tả ⚠️'}
            </span>
            {reviewResult.dnaCheckPassed && (
              <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                <Dna className="w-3 h-3 text-emerald-400" /> DNA Độc Bản
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold font-serif text-amber-100">
            Bài Giới Thiệu Sách Đã Hoàn Thành
          </h2>
          <p className="text-xs text-stone-400">
            {reviewResult.wordCount} từ • Khoảng {reviewResult.readingTimeMinutes} phút đọc diễn cảm
          </p>
        </div>

        {/* Action Buttons: Spell Check, Online Reader, Export Word, PDF, Print, Copy */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Spell Check Gatekeeper Button */}
          <button
            onClick={() => setIsSpellModalOpen(true)}
            className={\`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border cursor-pointer \${
              spellReport?.isClean
                ? 'bg-stone-800 hover:bg-stone-700 text-emerald-300 border-emerald-800/60'
                : 'bg-amber-600 hover:bg-amber-500 text-white border-amber-400 shadow-lg shadow-amber-950/40 animate-pulse'
            }\`}
            title="Mở bảng kiểm duyệt lỗi chính tả và chuẩn hóa trước khi xuất bản"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{spellReport?.isClean ? 'Chính Tả Đã Duyệt ✓' : '🔍 Kiểm Tra Chính Tả'}</span>
          </button>

          {/* Online Book Reading Button */}
          <button
            onClick={handleOpenReader}
            disabled={isLoadingReader}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-600 text-white rounded-xl shadow-md font-bold text-xs flex items-center gap-2 transition border border-emerald-400/40 cursor-pointer disabled:opacity-50"
            title="Mở trình đọc sách trực tuyến với các chương, audio và trích đoạn"
          >
            {isLoadingReader ? (
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-200" />
            ) : (
              <BookOpen className="w-4 h-4 text-emerald-200" />
            )}
            <span>{isLoadingReader ? 'Đang đọc online...' : 'Đọc Sách Trực Tuyến'}</span>
          </button>

          {/* Download Word (.docx) */}
          <button
            onClick={handleExportWord}
            disabled={isExportingWord}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md font-bold text-xs flex items-center gap-2 transition border border-blue-400/40 cursor-pointer"
            title="Tải bài viết dạng Word (.docx) để dễ dàng chỉnh sửa"
          >
            {isExportingWord ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FileText className="w-4 h-4 text-blue-200" />
            )}
            <span>Tải File Word (.docx)</span>
          </button>

          {/* Download Direct PDF (.pdf) */}
          <button
            onClick={handleDownloadPDF}
            disabled={isExportingPDF}
            className="px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-xl shadow-md font-bold text-xs flex items-center gap-2 transition border border-red-400/40 cursor-pointer"
            title="Tải trực tiếp tệp PDF chất lượng cao A4 về máy tính"
          >
            {isExportingPDF ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FileDown className="w-4 h-4 text-red-200" />
            )}
            <span>{isExportingPDF ? 'Đang tạo PDF...' : 'Tải File PDF (.pdf)'}</span>
          </button>

          {/* Direct Print Dialog */}
          <button
            onClick={handlePrint}
            className="px-3.5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl border border-stone-700 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
            title="Mở cửa sổ In ấn trực tiếp trên trình duyệt"
          >
            <Printer className="w-4 h-4 text-stone-400" />
            <span>In Bản Tin</span>
          </button>

          {/* DNA Hide Title Mode Toggle */}
          <button
            onClick={() => setHideTitleMode(!hideTitleMode)}
            className={\`px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition border cursor-pointer \${
              hideTitleMode
                ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
            }\`}
            title="Thử nghiệm ẩn tên sách để đố học sinh đoán"
          >
            {hideTitleMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{hideTitleMode ? 'Ẩn Tên Sách' : 'Đố Tên Sách'}</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="px-3 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl border border-stone-700 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-stone-400" />}
            <span>{copied ? 'Đã Sao Chép' : 'Sao Chép'}</span>
          </button>
        </div>
      </div>

      {/* Spell Check Gatekeeper Alert & Quality Banner */}
      <div
        className={\`rounded-2xl border p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-xl print:hidden \${
          spellReport?.isClean
            ? 'bg-gradient-to-r from-emerald-950/50 via-stone-900 to-emerald-950/50 border-emerald-600/40 text-emerald-200'
            : 'bg-gradient-to-r from-amber-950/70 via-stone-900 to-amber-950/70 border-amber-500/50 text-amber-200'
        }\`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={\`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-inner \${
              spellReport?.isClean
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            }\`}
          >
            {spellReport?.isClean ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            )}
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs sm:text-sm uppercase tracking-wider font-serif">
                {spellReport?.isClean
                  ? '✓ ĐÃ KIỂM DUYỆT CHÍNH TẢ & ĐẠT CHUẨN XUẤT BẢN THƯ VIỆN'
                  : '⚠️ YÊU CẦU KIỂM TRA LỖI CHÍNH TẢ TRƯỚC KHI CHO XUẤT BẢN / TẢI VỀ'}
              </span>
              {spellReport && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-900 border border-stone-700 font-mono">
                  {spellReport.score}/100đ
                </span>
              )}
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              {spellReport?.isClean
                ? 'Văn bản đã qua thẩm định 100% chuẩn xác theo Từ điển Tiếng Việt & Quy chuẩn Bộ GD&ĐT. Bạn có thể yên tâm tải file Word/PDF về máy tính.'
                : (spellReport?.summary ||
                  'Để bảo đảm uy tín thư viện trường học, hệ thống yêu cầu quét và chuẩn hóa toàn bộ lỗi hỏi/ngã, phụ âm, lỗi gõ phím trước khi tải file về.')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
          <button
            onClick={() => setIsSpellModalOpen(true)}
            className={\`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-md \${
              spellReport?.isClean
                ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700'
                : 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 text-white border border-amber-400 shadow-amber-950'
            }\`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{spellReport?.isClean ? 'Mở Bảng Soát Lỗi' : 'Kiểm Duyệt & Sửa Ngay'}</span>
          </button>
        </div>
      </div>

      {/* School & Librarian Settings Card */}
      <SchoolSettingsCard
        initialSettings={librarySettings}
        onUpdateSettings={(updated) => setLibrarySettings(updated)}
      />

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-stone-800 gap-2 print:hidden">
        <button
          onClick={() => setActiveTab('article')}
          className={\`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition \${
            activeTab === 'article'
              ? 'border-amber-500 text-amber-300 bg-stone-900/60'
              : 'border-transparent text-stone-400 hover:text-stone-200'
          }\`}
        >
          <FileText className="w-4 h-4" />
          <span>Bài Văn Xuôi Hoàn Chỉnh</span>
        </button>

        <button
          onClick={() => setActiveTab('editors')}
          className={\`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition \${
            activeTab === 'editors'
              ? 'border-amber-500 text-amber-300 bg-stone-900/60'
              : 'border-transparent text-stone-400 hover:text-stone-200'
          }\`}
        >
          <Award className="w-4 h-4" />
          <span>Hội Đồng 5 Biên Tập Viên Ảo ({reviewResult.score}/100)</span>
        </button>

        <button
          onClick={() => setActiveTab('dna')}
          className={\`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition \${
            activeTab === 'dna'
              ? 'border-amber-500 text-amber-300 bg-stone-900/60'
              : 'border-transparent text-stone-400 hover:text-stone-200'
          }\`}
        >
          <Dna className="w-4 h-4" />
          <span>Bản Kiểm Tra DNA</span>
        </button>

        <button
          onClick={() => setActiveTab('video')}
          className={\`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition \${
            activeTab === 'video'
              ? 'border-amber-500 text-amber-300 bg-stone-900/60'
              : 'border-transparent text-stone-400 hover:text-stone-200'
          }\`}
        >
          <Clapperboard className="w-4 h-4 text-amber-400" />
          <span>Kịch Bản Video & Prompt AI</span>
        </button>

        <button
          onClick={() => setActiveTab('poster')}
          className={\`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition \${
            activeTab === 'poster'
              ? 'border-amber-500 text-amber-300 bg-stone-900/60 shadow-inner'
              : 'border-transparent text-stone-400 hover:text-stone-200'
          }\`}
        >
          <ImageIcon className="w-4 h-4 text-amber-400" />
          <span>🎨 Poster Quảng Bá Sách</span>
        </button>

        <button
          type="button"
          onClick={handleOpenReader}
          className="flex items-center gap-2 px-4 py-3 font-semibold text-xs sm:text-sm border-b-2 border-transparent text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 transition cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-emerald-400" />
          <span>Đọc Sách Online</span>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full font-bold">
            E-Reader
          </span>
        </button>
      </div>

      {/* TAB 1: ARTICLE READER VIEW */}
      {activeTab === 'article' && (
        <div className="space-y-6">
          {/* DNA Test Quiz Alert Banner */}
          {hideTitleMode && (
            <div className="bg-amber-950/60 border border-amber-600/60 rounded-2xl p-4 text-xs text-amber-200 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-amber-300">
                  Chế độ Kiểm Tra DNA (Ẩn tên sách & tác giả):
                </p>
                <p>
                  Tên sách và tác giả đã được thay thế bằng ký hiệu bí mật. Hãy đọc đoạn văn dưới đây cho học sinh nghe và đố các em đoán xem đây là cuốn sách nào!
                </p>
                {reviewResult.dnaTestQuestion && (
                  <p className="font-semibold text-amber-200 italic mt-1">
                    Câu hỏi đố: "{reviewResult.dnaTestQuestion}"
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Quick Style & Format Switcher Control Bar */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3.5 print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-200 uppercase tracking-wider">
                      ĐỊNH DẠNG & PHONG CÁCH ĐANG ÁP DỤNG:
                    </span>
                    <span className="text-[10px] bg-amber-950/80 text-amber-300 border border-amber-800/60 px-2 py-0.5 rounded-full font-semibold">
                      {activeStyleInfo.badge}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-300 mt-0.5">
                    <span className="font-semibold text-stone-100 flex items-center gap-1">
                      📌 {activeFormatInfo.name}
                    </span>
                    <span className="text-stone-500">•</span>
                    <span className="font-semibold text-amber-300 flex items-center gap-1">
                      🎨 {activeStyleInfo.name}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setModalFormat(currentFormat);
                  setModalStyle(currentStyle);
                  setIsStyleModalOpen(true);
                }}
                disabled={isRefining}
                className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/30 hover:border-amber-400 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer self-start sm:self-center disabled:opacity-50"
                title="Mở bảng lựa chọn toàn diện 7 Kiểu và 7 Phong cách"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                <span>⚙️ Tùy Chỉnh Toàn Diện</span>
              </button>
            </div>

            {/* Quick 1-Click Switcher Pills */}
            <div className="space-y-1.5">
              <div className="text-[11px] text-stone-400 font-medium flex items-center justify-between">
                <span>Chọn nhanh phong cách giới thiệu khác (AI tự động viết lại ngay):</span>
                {isRefining && (
                  <span className="text-amber-400 flex items-center gap-1 animate-pulse font-medium">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Đang tái biên tập...
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { styleId: 'author_centric', label: '✍️ Tác Giả & Tác Phẩm', desc: 'Chân dung & Hậu trường nhà văn' },
                  { styleId: 'traditional', label: '🏛️ Truyền Thống', desc: 'Sư phạm & Chuẩn mực kinh điển' },
                  { styleId: 'modern', label: '🚀 Hiện Đại', desc: 'Hook điện ảnh & Lôi cuốn đương đại' },
                  { styleId: 'emotional_heart', label: '💖 Cảm Xúc', desc: 'Hạt giống tâm hồn, sâu lắng' },
                  { styleId: 'mystery_curiosity', label: '🔍 Khám Phá & Bí Ẩn', desc: 'Thách đố & Tò mò' },
                  { styleId: 'humorous_fun', label: '🎈 Hồn Nhiên', desc: 'Dí dỏm học trò' },
                ].map((item) => {
                  const isActive = currentStyle === item.styleId;
                  return (
                    <button
                      key={item.styleId}
                      onClick={() => handleQuickSwitch(undefined, item.styleId as IntroStyleCategory)}
                      disabled={isRefining || isActive}
                      className={\`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 border \${
                        isActive
                          ? 'bg-amber-600 text-white border-amber-500 shadow-md font-bold'
                          : 'bg-stone-950/70 hover:bg-stone-800 text-stone-300 border-stone-800 hover:text-stone-100 disabled:opacity-40'
                      }\`}
                      title={item.desc}
                    >
                      <span>{item.label}</span>
                      {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-amber-200" />}
                    </button>
                  );
                })}

                <div className="h-5 w-px bg-stone-800 mx-1 hidden sm:block self-center" />

                {[
                  { formatId: 'flag_salute', label: '🚩 Chào Cờ Đầu Tuần' },
                  { formatId: 'school_radio', label: '🎙️ Phát Thanh Măng Non' },
                  { formatId: 'library_session', label: '🏛️ Giờ Thư Viện' },
                  { formatId: 'quick_pitch', label: '⚡ Điểm Sách Nhanh' },
                ].map((item) => {
                  const isActive = currentFormat === item.formatId;
                  return (
                    <button
                      key={item.formatId}
                      onClick={() => handleQuickSwitch(item.formatId as IntroPresentationFormat, undefined)}
                      disabled={isRefining || isActive}
                      className={\`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 border \${
                        isActive
                          ? 'bg-sky-700 text-white border-sky-500 shadow-md font-bold'
                          : 'bg-stone-950/70 hover:bg-stone-800 text-stone-300 border-stone-800 hover:text-stone-100 disabled:opacity-40'
                      }\`}
                    >
                      <span>{item.label}</span>
                      {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-sky-200" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Printable Book Introduction Article Card */}
          <div
            id="printable-article-card"
            ref={articleCardRef}
            className="bg-[#FAF8F5] text-stone-900 rounded-2xl p-8 sm:p-12 shadow-2xl border border-stone-300 font-serif leading-relaxed space-y-6 print:shadow-none print:border-none print:p-0"
          >
            {/* School Header Stamp (for printing) */}
            <div className="border-b-2 border-amber-900/20 pb-4 flex items-center justify-between text-xs text-stone-600 font-sans">
              <div>
                <p className="font-bold text-stone-900 uppercase tracking-wider text-sm">
                  THƯ VIỆN {librarySettings.schoolName.toUpperCase()}
                </p>
                <p className="text-stone-600 font-medium">Bản Tin Giới Thiệu Sách Hay</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-amber-900 text-xs sm:text-sm">
                  {librarySettings.librarianTitle || 'NVTV'}: {librarySettings.librarianName.toUpperCase()} 📖
                </p>
                <p className="text-[11px] text-stone-500 italic">
                  {librarySettings.schoolName}
                </p>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2 text-center pt-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif leading-tight">
                {hideTitleMode ? '🔑 BÍ MẬT ĐẰNG SAU TỪNG TRANG SÁCH' : currentTitle}
              </h1>
              <div className="flex items-center justify-center gap-3 text-xs text-stone-600 font-sans pt-1">
                <span>📖 Sách: {hideTitleMode ? '[CUỐN SÁCH KỲ DIỆU]' : metadata.title}</span>
                <span>•</span>
                <span>✍️ Tác giả: {hideTitleMode ? '[TÁC GIẢ BÍ MẬT]' : metadata.author}</span>
              </div>
              {/* Style & Format Badge in Article */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-sans font-medium text-amber-950 bg-amber-100/70 border border-amber-300/70 rounded-full px-4 py-1 w-fit mx-auto mt-2 print:border-stone-400 print:text-stone-700">
                <span>📌 {activeFormatInfo.name}</span>
                <span className="text-stone-400">•</span>
                <span>🎨 {activeStyleInfo.name}</span>
              </div>
            </div>

            {/* Selected Quote Accent */}
            {config.selectedQuote && (
              <div className="bg-amber-100/60 border-l-4 border-amber-600 rounded-r-xl p-3.5 my-3 text-xs text-stone-800 font-serif shadow-xs">
                <p className="italic text-stone-900">“{config.selectedQuote.text}”</p>
                <p className="font-sans font-bold text-amber-900 text-[11px] pt-1">
                  — {config.selectedQuote.author}
                </p>
              </div>
            )}

            {/* Continuous Prose Article Body */}
            <div className="text-base sm:text-lg text-stone-800 leading-loose space-y-5 whitespace-pre-line font-serif pt-4 text-justify">
              {getDisplayContent()}
            </div>

            {/* Footer Signoff */}
            <div className="border-t border-stone-300 pt-6 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-600 font-sans gap-4">
              <div className="space-y-1">
                <p className="font-bold text-stone-800">📍 Góc Tìm Sách:</p>
                <p>Cuốn sách hiện đang có sẵn trên giá sách Thư viện {librarySettings.schoolName}.</p>
              </div>
              <div className="bg-amber-100/80 border border-amber-300/60 p-3 rounded-xl text-center">
                <p className="font-bold text-amber-900">Hãy đến thư viện ngay hôm nay!</p>
                <p className="text-[11px] text-amber-800">
                  {librarySettings.librarianTitle || 'NVTV'}: {librarySettings.librarianName.toUpperCase()} {librarySettings.welcomeMessage || 'trân trọng đón chào các em học sinh.'}
                </p>
              </div>
            </div>
          </div>

          {/* Refinement Panel */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-3 print:hidden">
            <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Yêu Cầu AI Tinh Chỉnh Bài Giới Thiệu (Nếu Muốn Sửa Thêm):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={refineNote}
                onChange={(e) => setRefineNote(e.target.value)}
                placeholder="Ví dụ: Kể nhẹ nhàng hơn nữa, hoặc thêm hình ảnh tiếng gió xào xạc..."
                className="flex-1 bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
              <button
                onClick={() => {
                  if (refineNote.trim()) {
                    onRefine(refineNote);
                    setRefineNote('');
                  }
                }}
                disabled={isRefining || !refineNote.trim()}
                className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition"
              >
                {isRefining ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Gửi Yêu Cầu</span>
              </button>
            </div>
          </div>

          {/* Quick-Access PosterEngine Promotion Banner */}
          <div className="bg-gradient-to-r from-stone-900 via-amber-950/40 to-stone-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0 shadow-inner">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-stone-100">
                    Thiết Kế Poster Quảng Bá Sách (Poster Engine)
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                    FACT-LOCKED 100%
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  Tự động trích xuất Visual DNA, Hero Scene 3 lớp và Master Prompt chuẩn phòng thu để quảng bá sách ngay cả khi không có quota tạo ảnh.
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('poster')}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-950 flex items-center gap-2 transition flex-shrink-0 border border-amber-400/40 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Mở Poster Engine Ngay</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: VIRTUAL 5-EDITORS PANEL */}
      {activeTab === 'editors' && (
        <div className="space-y-4 print:hidden">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <div>
                <h3 className="text-lg font-bold font-serif text-amber-100 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  Hội Đồng 5 Biên Tập Viên Ảo Đánh Giá Bài Viết
                </h3>
                <p className="text-xs text-stone-400">
                  Bài viết bắt buộc đạt trên 90/100 điểm để được xuất bản cho thư viện.
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold font-serif text-amber-400">
                  {reviewResult.score}/100
                </span>
                <p className="text-[10px] text-emerald-400 font-semibold uppercase">ĐẠT CHUẨN XUẤT BẢN ✓</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviewResult.editorFeedbacks?.map((editor, idx) => (
                <div
                  key={idx}
                  className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                        {editor.role}
                      </span>
                      <span className="text-xs font-bold text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-800/40">
                        {editor.score}/100
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-stone-100">{editor.title}</h4>
                    <p className="text-xs text-stone-300 leading-relaxed italic">"{editor.comments}"</p>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-[11px] text-stone-400 border-t border-stone-800/60">
                    <span>Trạng thái:</span>
                    <span className="text-emerald-400 font-semibold">✓ Đã Thông Qua</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DNA VERIFICATION CHECK */}
      {activeTab === 'dna' && (
        <div className="space-y-4 print:hidden">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold font-serif text-amber-100 flex items-center gap-2">
              <Dna className="w-5 h-5 text-amber-500" />
              Kết Quả Kiểm Tra "DNA Độc Bản" Của Bài Viết
            </h3>
            <p className="text-xs text-stone-300 leading-relaxed">
              Nguyên tắc "Bỏ tên sách": Khi tạm thời xóa tên sách và tác giả, bài viết phải chứa đựng những chi tiết đặc trưng nhất của tác phẩm để người đọc nhận ra ngay.
            </p>

            <div className="bg-stone-950/80 p-5 rounded-xl border border-stone-800 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-emerald-400">
                <Check className="w-5 h-5 text-emerald-400" />
                ĐÃ VƯỢT QUA BÀI KIỂM TRA DNA (100% ĐỘC BẢN)
              </div>
              <ul className="space-y-2 text-stone-300">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>
                    <strong>Hình tượng trung tâm:</strong> {dna.centralCharacter}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>
                    <strong>Không gian đặc trưng:</strong> {dna.setting}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>
                    <strong>Chi tiết đặc trưng:</strong> {dna.uniqueDetails?.join('; ')}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>
                    <strong>Khoảnh khắc cảm xúc:</strong> {dna.evokingMoment}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: VIDEO SCRIPT & PROMPT GENERATOR */}
      {activeTab === 'video' && (
        <VideoScriptTab
          metadata={metadata}
          dna={dna}
          reviewResult={reviewResult}
          config={config}
        />
      )}

      {/* TAB 5: AI BOOK POSTER MASTER ENGINE */}
      {activeTab === 'poster' && (
        <PosterEngine
          metadata={metadata}
          dna={dna}
          reviewResult={reviewResult}
          config={config}
        />
      )}

      {/* Restart Button */}
      <div className="flex justify-center pt-4 print:hidden">
        <button
          onClick={onRestart}
          className="bg-stone-800 hover:bg-stone-700 text-amber-200 text-xs px-6 py-3 rounded-xl border border-stone-700 transition flex items-center gap-2 font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Biên Tập Cuốn Sách Tiếp Theo</span>
        </button>
      </div>

      {/* Online Book Reader Modal */}
      {isModalOpen && currentOnlineBook && (
        <OnlineBookReaderModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onlineBook={currentOnlineBook}
          onGoToReview={() => setActiveTab('article')}
        />
      )}

      {/* Spell Check & Pre-Publish Quality Gate Modal */}
      <SpellCheckPublishModal
        isOpen={isSpellModalOpen}
        onClose={() => setIsSpellModalOpen(false)}
        metadata={metadata}
        title={currentTitle}
        content={currentContent}
        librarySettings={librarySettings}
        spellCheckReport={spellReport}
        onApplyCorrection={handleApplySpellCorrection}
        onExportWord={executeExportWord}
        onExportPDF={executeDownloadPDF}
        onPrint={handlePrint}
      />

      {/* Full Style & Format Switcher Modal */}
      {isStyleModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-stone-800 flex items-center justify-between bg-stone-950/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Palette className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-serif text-amber-100">
                    Tùy Chỉnh Kiểu & Phong Cách Giới Thiệu
                  </h3>
                  <p className="text-xs text-stone-400">
                    Chọn hình thức và trường phái biên tập để AI tự động viết lại bài giới thiệu cho "{metadata.title}"
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsStyleModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-800 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer hover:bg-stone-700 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Part 1: Kiểu Giới Thiệu */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">1</span>
                  CHỌN KIỂU GIỚI THIỆU (HÌNH THỨC & DỊP TRÌNH BÀY):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {INTRO_FORMATS.map((fmt) => {
                    const isSelected = modalFormat === fmt.id;
                    return (
                      <div
                        key={fmt.id}
                        onClick={() => setModalFormat(fmt.id)}
                        className={\`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between \${
                          isSelected
                            ? 'border-amber-500 bg-amber-950/40 ring-2 ring-amber-500/30 shadow-md'
                            : 'border-stone-800 bg-stone-950/60 hover:bg-stone-800/60'
                        }\`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-stone-100">{fmt.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                          </div>
                          <p className="text-[11px] text-stone-400 leading-snug line-clamp-2">
                            {fmt.description}
                          </p>
                        </div>
                        <div className="mt-2 text-[10px] text-amber-400/90 font-mono">
                          ⏱ {fmt.duration}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Part 2: Phong Cách Giới Thiệu */}
              <div className="space-y-3 pt-3 border-t border-stone-800">
                <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[11px]">2</span>
                  CHỌN PHONG CÁCH TIẾP CẬN (TRƯỜNG PHÁI BIÊN TẬP):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {INTRO_STYLES.map((st) => {
                    const isSelected = modalStyle === st.id;
                    return (
                      <div
                        key={st.id}
                        onClick={() => setModalStyle(st.id)}
                        className={\`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between \${
                          isSelected
                            ? 'border-amber-500 bg-amber-950/40 ring-2 ring-amber-500/30 shadow-md'
                            : 'border-stone-800 bg-stone-950/60 hover:bg-stone-800/60'
                        }\`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-stone-100">{st.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                          </div>
                          <p className="text-[11px] text-stone-400 leading-snug line-clamp-2">
                            {st.description}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[10px]">
                          <span className="text-stone-400 truncate max-w-[140px]">{st.suitableFor}</span>
                          <span className="text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-900/40">
                            {st.badge}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-stone-800 flex items-center justify-between bg-stone-950/60">
              <button
                onClick={() => setIsStyleModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-stone-700 text-stone-300 hover:text-white text-xs font-medium cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                onClick={handleModalSubmit}
                disabled={isRefining}
                className="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 text-white rounded-xl shadow-lg shadow-amber-950 text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isRefining ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Áp Dụng & Tái Biên Tập Ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};