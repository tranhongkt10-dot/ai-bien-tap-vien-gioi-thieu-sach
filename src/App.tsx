import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Step1SourceSelection } from './components/Step1SourceSelection';
import { Step2VerificationTable } from './components/Step2VerificationTable';
import { Step3DnaAndConfig } from './components/Step3DnaAndConfig';
import { Step4ReviewOutput } from './components/Step4ReviewOutput';
import { OnlineBookReaderModal } from './components/OnlineBookReaderModal';
import {
  BookMetadata,
  BookDNA,
  GenerationConfig,
  BookReviewResult,
  OnlineBookData,
  SchoolLibrarySettings,
  IntroStyleCategory,
} from './types';
import { getSavedLibrarySettings, subscribeLibrarySettings } from './utils/librarySettings';
import { Sparkles, Loader2, BookOpen, AlertCircle } from 'lucide-react';

export default function App() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [metadata, setMetadata] = useState<BookMetadata | null>(null);
  const [dna, setDna] = useState<BookDNA | null>(null);
  const [config, setConfig] = useState<GenerationConfig | null>(null);
  const [selectedIntroStyle, setSelectedIntroStyle] = useState<IntroStyleCategory>('author_centric');
  const [reviewResult, setReviewResult] = useState<BookReviewResult | null>(null);

  // Online Book Reader State
  const [onlineBook, setOnlineBook] = useState<OnlineBookData | null>(null);
  const [isOnlineReaderOpen, setIsOnlineReaderOpen] = useState<boolean>(false);
  const [librarySettings, setLibrarySettings] = useState<SchoolLibrarySettings>(getSavedLibrarySettings());

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeLibrarySettings((updated) => {
      setLibrarySettings(updated);
    });
    return unsubscribe;
  }, []);

  // Handle Step 1 Complete (Analysis of PDF / Text / Sample)
  const handleAnalysisComplete = (
    extractedMetadata: BookMetadata,
    extractedDna: BookDNA,
    extractedOnlineBook?: OnlineBookData
  ) => {
    setMetadata(extractedMetadata);
    setDna(extractedDna);
    if (extractedOnlineBook) {
      setOnlineBook(extractedOnlineBook);
    }
    setCurrentStep(2);
    setError(null);
  };

  // Handle 1-Click Online Book Reading & Generation straight to Step 4
  const handleFullOnlineComplete = (
    extractedMetadata: BookMetadata,
    extractedDna: BookDNA,
    extractedReview: BookReviewResult,
    extractedOnlineBook: OnlineBookData
  ) => {
    setMetadata(extractedMetadata);
    setDna(extractedDna);
    setReviewResult(extractedReview);
    setOnlineBook(extractedOnlineBook);
    const currentSaved = getSavedLibrarySettings();
    setConfig({
      introFormat: 'flag_salute',
      introStyle: 'author_centric',
      narratorVoice: 'librarian',
      targetGrade: 'grade_3',
      narrativeStyle: 'book_self_narrative',
      librarySettings: currentSaved,
    });
    setCurrentStep(4);
    setError(null);
  };

  const handleOpenOnlineReader = (bookData?: OnlineBookData) => {
    if (bookData) {
      setOnlineBook(bookData);
    }
    setIsOnlineReaderOpen(true);
  };

  // Handle Step 2 Complete (User confirms Metadata in Bảng Xác Nhận)
  const handleConfirmMetadata = (confirmedMetadata: BookMetadata) => {
    setMetadata(confirmedMetadata);
    setCurrentStep(3);
  };

  // Handle Step 3 Start Generation
  const handleStartGeneration = async (genConfig: GenerationConfig) => {
    if (!metadata || !dna) return;

    setConfig(genConfig);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/generate-introduction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata,
          dna,
          config: genConfig,
        }),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Biên tập bài giới thiệu sách thất bại.');
      }

      setReviewResult(resData.data);
      setCurrentStep(4);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Đã xảy ra lỗi khi biên tập bài giới thiệu sách.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Refinement from Step 4
  const handleRefine = async (customPrompt: string) => {
    if (!metadata || !dna || !config) return;

    setIsRefining(true);
    setError(null);

    try {
      const updatedConfig = {
        ...config,
        customNote: config.customNote
          ? `${config.customNote}. Bổ sung: ${customPrompt}`
          : customPrompt,
      };

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/generate-introduction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata,
          dna,
          config: updatedConfig,
        }),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Tinh chỉnh bài viết thất bại.');
      }

      setReviewResult(resData.data);
      setConfig(updatedConfig);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi khi gửi yêu cầu tinh chỉnh.');
    } finally {
      setIsRefining(false);
    }
  };

  // Handle Quick Style or Format Switch from Step 4
  const handleRegenerateWithConfig = async (newConfig: GenerationConfig) => {
    if (!metadata || !dna) return;

    setIsRefining(true);
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/generate-introduction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata,
          dna,
          config: newConfig,
        }),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Biên tập lại bài viết thất bại.');
      }

      setReviewResult(resData.data);
      setConfig(newConfig);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi khi biên tập lại theo phong cách mới.');
    } finally {
      setIsRefining(false);
    }
  };

  // Reset process to step 1
  const handleReset = () => {
    setCurrentStep(1);
    setMetadata(null);
    setDna(null);
    setConfig(null);
    setSelectedIntroStyle('author_centric');
    setReviewResult(null);
    setOnlineBook(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans selection:bg-amber-500 selection:text-stone-950">
      {/* Header */}
      <Header
        currentStep={currentStep}
        onStepClick={(step) => setCurrentStep(step)}
        onReset={handleReset}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Error Alert Banner */}
        {error && (
          <div className="bg-red-950/80 border border-red-700/60 text-red-200 p-4 rounded-2xl text-xs flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-300 hover:text-white font-bold ml-4 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Global Loading Overlay */}
        {isLoading && currentStep === 3 && (
          <div className="bg-stone-900/90 border border-amber-800/50 rounded-2xl p-12 text-center space-y-4 max-w-2xl mx-auto my-12 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-amber-900/40 border border-amber-500/50 flex items-center justify-center text-amber-400 mx-auto animate-bounce">
              <Sparkles className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold font-serif text-amber-100">
                AI Đang Biên Tập Bài Giới Thiệu...
              </h3>
              <p className="text-xs text-stone-300 leading-relaxed max-w-md mx-auto">
                Quy trình Prompt Master: Áp dụng quy tắc "Kể - Gợi - Dừng" • Kiểm tra Bỏ Tên Sách • Chấm điểm qua 5 Biên tập viên ảo...
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 bg-amber-950/60 px-4 py-1.5 rounded-full border border-amber-800/40">
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              <span>Đang hoàn thiện văn phong truyền cảm hứng</span>
            </div>
          </div>
        )}

        {/* STEP 1: SOURCE SELECTION */}
        {currentStep === 1 && (
          <Step1SourceSelection
            onAnalysisComplete={handleAnalysisComplete}
            selectedIntroStyle={selectedIntroStyle}
            onIntroStyleChange={setSelectedIntroStyle}
            onFullOnlineComplete={handleFullOnlineComplete}
            onOpenOnlineReader={handleOpenOnlineReader}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
            setError={setError}
          />
        )}

        {/* STEP 2: VERIFICATION TABLE */}
        {currentStep === 2 && metadata && dna && (
          <Step2VerificationTable
            metadata={metadata}
            dna={dna}
            onConfirm={handleConfirmMetadata}
            onBackToSource={() => setCurrentStep(1)}
          />
        )}

        {/* STEP 3: DNA & CONFIGURATION */}
        {currentStep === 3 && metadata && dna && !isLoading && (
          <Step3DnaAndConfig
            metadata={metadata}
            dna={dna}
            onStartGeneration={handleStartGeneration}
            isLoading={isLoading}
            initialIntroStyle={selectedIntroStyle}
          />
        )}

        {/* STEP 4: REVIEW OUTPUT & AUDIO SPEECH */}
        {currentStep === 4 && metadata && dna && reviewResult && config && (
          <Step4ReviewOutput
            metadata={metadata}
            dna={dna}
            reviewResult={reviewResult}
            config={config}
            onlineBook={onlineBook}
            onOpenOnlineReader={handleOpenOnlineReader}
            onRefine={handleRefine}
            onRegenerateWithConfig={handleRegenerateWithConfig}
            isRefining={isRefining}
            onRestart={handleReset}
          />
        )}
      </main>

      {/* Online Book Reader Global Modal (Accessible from anywhere) */}
      {isOnlineReaderOpen && onlineBook && (
        <OnlineBookReaderModal
          isOpen={isOnlineReaderOpen}
          onClose={() => setIsOnlineReaderOpen(false)}
          onlineBook={onlineBook}
          onGoToReview={() => {
            setIsOnlineReaderOpen(false);
            if (reviewResult) {
              setCurrentStep(4);
            }
          }}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-stone-900 bg-stone-950 py-6 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium text-stone-300">
            THƯ VIỆN {librarySettings.schoolName.toUpperCase()} • {librarySettings.librarianTitle || 'NVTV'}: {librarySettings.librarianName.toUpperCase()}
          </p>
          <p className="text-stone-600">
            Hệ thống AI Biên Tập Viên Giới Thiệu Sách Tiểu Học & Đọc Sách Trực Tuyến • Prompt Master
          </p>
        </div>
      </footer>
    </div>
  );
}
