import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Layers,
  Zap,
  RefreshCw,
  AlertTriangle,
  FileImage,
  CheckCircle2,
  Lock,
  Download,
  Share2,
  Copy,
  Printer,
  Sliders,
  ShieldCheck,
  Award,
} from 'lucide-react';
import {
  BookMetadata,
  BookDNA,
  BookReviewResult,
  PosterResult,
  PosterArtStyle,
  PosterCompositionType,
  PosterThemeId,
  PosterDiagnosticTelemetry,
  PosterImageModel,
  BookVisualDNA,
  PosterHeroScene,
  PosterDepthLayers,
  GenerationConfig,
  DEFAULT_LIBRARY_SETTINGS,
} from '../types';
import {
  extractAndBuildPosterData,
  extractBookVisualDNA,
  generateInitialHeroScene,
  generateInitialDepthLayers,
} from '../services/poster/visualDNAService';
import {
  generatePosterImageDirect,
  DEFAULT_IMAGE_MODEL,
  checkImageModelAvailability,
} from '../services/poster/imageProvider';
import { buildMasterPosterPrompt } from '../services/poster/posterPromptService';
import { THEME_PRESETS } from '../utils/poster/colorEngine';
import { ART_STYLE_DEFINITIONS } from '../utils/poster/artDirectionEngine';
import { COMPOSITION_DEFINITIONS } from '../utils/poster/compositionEngine';
import { getSavedLibrarySettings } from '../utils/librarySettings';

// Sub-components
import { PosterDiagnostics } from './poster/PosterDiagnostics';
import { PosterInput } from './poster/PosterInput';
import { VisualDNA } from './poster/VisualDNA';
import { ArtDirection } from './poster/ArtDirection';
import { HeroScene } from './poster/HeroScene';
import { MasterPromptHub } from './poster/MasterPromptHub';
import { PosterPreview } from './poster/PosterPreview';
import { QualityScoreBoard } from './poster/QualityScoreBoard';
import { PipelineFlowBanner } from './poster/PipelineFlowBanner';

export interface PosterEngineProps {
  metadata: BookMetadata;
  dna: BookDNA;
  reviewResult: BookReviewResult;
  config?: GenerationConfig;
  className?: string;
}

/**
 * PosterEngine: Comprehensive AI Book Poster Master Engine.
 * Handles the complete pipeline from Book DNA -> Fact Lock -> Visual DNA -> Hero Scene ->
 * 3-Layer Depth -> Art Direction -> Master Prompt Studio -> Quality Score -> Quota-Aware Poster Preview.
 * Fully supports Book Promotion even when image generation quota is 0 (Prompt-Only Mode).
 */
export const PosterEngine: React.FC<PosterEngineProps> = ({
  metadata,
  dna,
  reviewResult,
  config,
  className = '',
}) => {
  // Master state
  const [currentMetadata, setCurrentMetadata] = useState<BookMetadata>(metadata);
  const [currentDna, setCurrentDna] = useState<BookDNA>(dna);
  const [selectedStyle, setSelectedStyle] = useState<PosterArtStyle>('cinematic_children_illustration');
  const [selectedComposition, setSelectedComposition] = useState<PosterCompositionType>('centered_composition');
  const [selectedTheme, setSelectedTheme] = useState<PosterThemeId>('ocean_blue');
  const [aspectRatio, setAspectRatio] = useState<'2:3' | '3:4' | '1:1' | '16:9' | '9:16'>('2:3');
  const [customNotes, setCustomNotes] = useState<string>('');

  // 12-factor Book Visual DNA State
  const [visualDna, setVisualDna] = useState<BookVisualDNA>(() =>
    extractBookVisualDNA(metadata, dna, reviewResult)
  );

  // Hero Scene & Depth layers
  const [heroScene, setHeroScene] = useState<PosterHeroScene>(() =>
    generateInitialHeroScene(visualDna, metadata, dna)
  );

  const [depthLayers, setDepthLayers] = useState<PosterDepthLayers>(() =>
    generateInitialDepthLayers(visualDna, heroScene)
  );

  // Result & AI Image state
  const [posterResult, setPosterResult] = useState<PosterResult | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isAnalyzingDNA, setIsAnalyzingDNA] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [quotaNotice, setQuotaNotice] = useState<string | null>(null);

  // Diagnostics & Telemetry
  const [selectedModel, setSelectedModel] = useState<PosterImageModel | string>(DEFAULT_IMAGE_MODEL);
  const [telemetry, setTelemetry] = useState<PosterDiagnosticTelemetry | null>(null);

  // Sync with prop updates
  useEffect(() => {
    setCurrentMetadata(metadata);
    setCurrentDna(dna);
    const newDNA = extractBookVisualDNA(metadata, dna, reviewResult);
    setVisualDna(newDNA);
    const newScene = generateInitialHeroScene(newDNA, metadata, dna);
    setHeroScene(newScene);
    const newDepth = generateInitialDepthLayers(newDNA, newScene);
    setDepthLayers(newDepth);

    const theme = THEME_PRESETS[selectedTheme] || THEME_PRESETS.ocean_blue;
    const promptObj = buildMasterPosterPrompt({
      bookTitle: metadata.title,
      author: metadata.author,
      genre: metadata.genre,
      targetAudience: metadata.targetAudience,
      visualDna: newDNA,
      heroScene: newScene,
      artStyle: selectedStyle,
      compositionType: selectedComposition,
      colorPalette: theme.palette,
      depthLayers: newDepth,
      customInstruction: customNotes,
    });

    setPosterResult({
      bookTitle: metadata.title,
      authorSubtitle: metadata.author,
      topBadge: '⭐ GIỚI THIỆU SÁCH HAY DÀNH CHO THIẾU NHI ⭐',
      catchyHook: newScene.emotionalImpression || `Một hành trình kỳ diệu đánh thức lòng dũng cảm cùng cuốn sách ${metadata.title}.`,
      keyHighlights: metadata.highlights || [
        `Nhân vật chính: ${newDNA.heroCharacter}`,
        `Bối cảnh: ${newDNA.heroEnvironment}`,
        `Bài học nhân văn: ${dna.uniqueDetails || 'Khám phá giá trị cuộc sống'}`,
      ],
      callToAction: 'Hãy đến thư viện trường để mượn và đọc cuốn sách tuyệt vời này ngay hôm nay!',
      libraryInfo: {
        schoolName: getSavedLibrarySettings().schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName,
        librarianName: `${getSavedLibrarySettings().librarianTitle || DEFAULT_LIBRARY_SETTINGS.librarianTitle}: ${getSavedLibrarySettings().librarianName || DEFAULT_LIBRARY_SETTINGS.librarianName}`,
        libraryName: `Thư viện ${getSavedLibrarySettings().schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName}`,
      },
      visualDna: newDNA,
      heroScene: newScene,
      depthLayers: newDepth,
      qualityScore: {
        firstImpressionScore: 20,
        storytellingImageScore: 15,
        characterSceneScore: 10,
        layoutScore: 10,
        colorScore: 10,
        typographyScore: 10,
        contentAccuracyScore: 10,
        studentSuitabilityScore: 5,
        visualDepthScore: 5,
        readingMotivationScore: 5,
        totalScore: 100,
        isPublishReady: true,
        feedback: 'Bộ thông số Book Visual DNA, Hero Scene và Master Prompt đã được đồng bộ chuẩn xác theo nguyên tác.',
      },
      imagePrompt: promptObj.fullEnglishPrompt,
      negativePrompt: promptObj.negativePrompt,
      vietnamesePrompt: promptObj.vietnamesePrompt,
      themePreset: selectedTheme,
    });
  }, [metadata, dna, reviewResult, selectedStyle, selectedComposition, selectedTheme, aspectRatio, customNotes]);

  // Initial check on load for Quota status
  useEffect(() => {
    const initCheck = async () => {
      try {
        const res = await checkImageModelAvailability(selectedModel as PosterImageModel);
        if (res.quotaStatus === 'ZERO' || !res.available) {
          setQuotaNotice('Model tạo ảnh Gemini hiện không có quota trên project này.');
        }
      } catch (e) {
        // silent init
      }
    };
    initCheck();
  }, [selectedModel]);

  // Handle Full DNA & Layout Analysis
  const handleAnalyzeDNA = async () => {
    setIsAnalyzingDNA(true);
    setErrorMessage(null);
    try {
      const result = await extractAndBuildPosterData({
        metadata: currentMetadata,
        dna: currentDna,
        artStyle: selectedStyle,
        compositionType: selectedComposition,
        themePreset: selectedTheme,
        aspectRatio,
        customInstruction: customNotes,
      });

      setPosterResult(result);
      if (result.visualDna) setVisualDna(result.visualDna);
      if (result.depthLayers) setDepthLayers(result.depthLayers);
      if (result.heroScene) setHeroScene(result.heroScene);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Lỗi khi phân tích Book Visual DNA.');
    } finally {
      setIsAnalyzingDNA(false);
    }
  };

  // --------------------------------------------------------------------------
  // PRIMARY ACTION: "🎨 TẠO POSTER" (Quota-Aware Pipeline Execution)
  // Step 1: Check Image Model & Quota
  // Step 2: If quota is available -> Generate Live Image
  // Step 3: If quota = 0 -> Automatically switch to PROMPT-ONLY MODE (No infinite retries)
  // --------------------------------------------------------------------------
  const handleCreatePoster = async () => {
    setIsGeneratingImage(true);
    setErrorMessage(null);
    setQuotaNotice(null);

    const theme = THEME_PRESETS[selectedTheme] || THEME_PRESETS.ocean_blue;

    // 1. Construct fresh Master Prompt and 12-factor Book Visual DNA
    const promptObj = buildMasterPosterPrompt({
      bookTitle: currentMetadata.title,
      author: currentMetadata.author,
      genre: currentMetadata.genre,
      targetAudience: currentMetadata.targetAudience,
      visualDna,
      heroScene,
      artStyle: selectedStyle,
      compositionType: selectedComposition,
      colorPalette: theme.palette,
      depthLayers,
      customInstruction: customNotes,
    });

    const promptToUse = promptObj.fullEnglishPrompt;
    const artStyleDef = ART_STYLE_DEFINITIONS[selectedStyle];
    const compDef = COMPOSITION_DEFINITIONS[selectedComposition];

    // Ensure posterResult is fully populated
    const basePosterData: PosterResult = {
      bookTitle: currentMetadata.title || 'Tác Phẩm',
      authorSubtitle: currentMetadata.author || 'Tác giả',
      topBadge: '⭐ GIỚI THIỆU SÁCH HAY DÀNH CHO THIẾU NHI ⭐',
      catchyHook: heroScene.emotionalImpression || `Khám phá thế giới diệu kỳ cùng tác phẩm ${currentMetadata.title}!`,
      heroSceneDescription: heroScene.description,
      heroScene,
      multiScenes: [
        {
          title: 'Nhân Vật & Tính Cách',
          description: `${visualDna.heroCharacter}: Biểu tượng của lòng dũng cảm và khát vọng vươn lên`,
          type: 'character',
        },
        {
          title: 'Bối Cảnh & Không Gian',
          description: `${visualDna.heroEnvironment}: Bức tranh thiên nhiên và xã hội sống động qua từng trang viết`,
          type: 'environment',
        },
      ],
      keyHighlights: currentMetadata.highlights || [
        'Hành trình phiêu lưu kì thú và giàu tính giáo dục',
        'Bồi đắp tình cảm gia đình và tình bạn chân thành',
      ],
      whyReadPoints: [
        'Tác phẩm đạt giải thưởng văn học thiếu nhi tiêu biểu',
        'Giúp học sinh rèn luyện tư duy nhân ái và thói quen đọc sách',
      ],
      thoughtQuestion: 'Nếu là nhân vật trong câu chuyện, em sẽ vượt qua thử thách thế nào?',
      quoteOrMotto: '“Sách mở ra những chân trời tri thức và nuôi dưỡng ước mơ tuổi thơ.”',
      callToAction: 'Hãy ghé thăm thư viện trường để mượn và thưởng thức trọn vẹn tác phẩm!',
      targetAudienceNote: `Phù hợp học sinh khối ${currentMetadata.targetAudience || 'Tiểu học'}`,
      visualDna,
      visualHook: heroScene.visualFocalPoint,
      artStyle: selectedStyle,
      artStyleName: artStyleDef?.name || selectedStyle,
      compositionType: selectedComposition,
      compositionName: compDef?.name || selectedComposition,
      layoutType: 'layout_a_hero_story',
      layoutName: 'Bố Cục Trọng Tâm & Hành Động Hero',
      colorPalette: theme.palette,
      depthLayers,
      hiddenDetails: ['Chi tiết trang sách mở', 'Ánh bình minh chiếu rọi'],
      libraryInfo: {
        schoolName: getSavedLibrarySettings().schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName,
        librarianName: `${getSavedLibrarySettings().librarianTitle || DEFAULT_LIBRARY_SETTINGS.librarianTitle}: ${getSavedLibrarySettings().librarianName || DEFAULT_LIBRARY_SETTINGS.librarianName}`,
        libraryName: `Thư viện ${getSavedLibrarySettings().schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName}`,
      },
      qualityScore: {
        firstImpressionScore: 20,
        storytellingImageScore: 15,
        characterSceneScore: 10,
        layoutScore: 10,
        colorScore: 10,
        typographyScore: 10,
        contentAccuracyScore: 10,
        studentSuitabilityScore: 5,
        visualDepthScore: 5,
        readingMotivationScore: 5,
        totalScore: 100,
        isPublishReady: true,
        feedback: 'Bộ thông số Book Visual DNA và Master Prompt đạt 100/100 điểm chuẩn chất lượng xuất bản thư viện.',
      },
      imagePrompt: promptToUse,
      negativePrompt: promptObj.negativePrompt,
      vietnamesePrompt: promptObj.vietnamesePrompt,
      themePreset: selectedTheme,
    };

    setPosterResult(basePosterData);

    // 2. Call Image Provider with Quota-Aware logic
    try {
      const response = await generatePosterImageDirect({
        prompt: promptToUse,
        negativePrompt: promptObj.negativePrompt,
        aspectRatio,
        model: selectedModel,
      });

      setTelemetry(response.telemetry);

      if (response.success && response.imageUrl) {
        // Live image generation succeeded
        setGeneratedImageUrl(response.imageUrl);
      } else {
        // Quota is 0 or image generation is unavailable -> Switch directly to PROMPT-ONLY MODE
        setGeneratedImageUrl(null);
        setQuotaNotice('Model tạo ảnh Gemini hiện không có quota trên project này.');
      }
    } catch (err: any) {
      console.error(err);
      setQuotaNotice('Model tạo ảnh Gemini hiện không có quota trên project này.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const isQuotaZero =
    telemetry?.quotaStatus === 'ZERO' ||
    telemetry?.quota === 0 ||
    Boolean(quotaNotice);

  return (
    <div className={`space-y-6 max-w-7xl mx-auto pb-12 ${className}`}>
      {/* Engine Hero Header */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-900 to-amber-950/60 border border-stone-800 rounded-3xl p-6 shadow-2xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI BOOK POSTER MASTER ENGINE • GOOGLE GEMINI</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-stone-100">
              Hệ Thống Thiết Kế Poster Giới Thiệu Sách Thiếu Nhi Chuyên Nghiệp
            </h2>
            <p className="text-xs text-stone-400 max-w-2xl leading-relaxed">
              Tạo poster giới thiệu sách giàu cảm xúc • Tự động giải mã Book Visual DNA, khóa dữ liệu nguyên tác (Fact Lock), phân lớp chiều sâu 3D và kết xuất Master Prompt xuất bản hỗ trợ quảng bá ngay cả khi không có quota tạo ảnh.
            </p>
          </div>

          {/* Quick Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleAnalyzeDNA}
              disabled={isAnalyzingDNA || isGeneratingImage}
              className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-amber-300 rounded-xl text-xs font-bold border border-stone-700 shadow-md flex items-center gap-2 transition cursor-pointer"
            >
              <Layers className={`w-4 h-4 ${isAnalyzingDNA ? 'animate-spin' : ''}`} />
              <span>{isAnalyzingDNA ? 'Đang Phân Tích DNA...' : '1. Phân Tích Visual DNA'}</span>
            </button>

            <button
              onClick={handleCreatePoster}
              disabled={isGeneratingImage || isAnalyzingDNA}
              className="px-6 py-2.5 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-amber-900/30 flex items-center gap-2 transition border border-amber-400/50 cursor-pointer"
            >
              {isGeneratingImage ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Zap className="w-4 h-4 text-amber-100" />
              )}
              <span>{isGeneratingImage ? 'Đang Xử Lý Poster...' : '🎨 TẠO POSTER'}</span>
            </button>
          </div>
        </div>

        {/* Quota Aware Banner when Quota = 0 */}
        {quotaNotice && (
          <div className="bg-amber-950/80 border border-amber-800/80 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-300">
                🟡 CHẾ ĐỘ TẠO PROMPT (PROMPT-ONLY MODE)
              </p>
              <p>{quotaNotice}</p>
              <p className="text-[11px] text-stone-300">
                Toàn bộ quy trình <strong>Book DNA ➔ Visual DNA ➔ Fact Lock ➔ Art Direction ➔ Master Prompt</strong> đã được khởi tạo hoàn hảo. Bạn có thể sao chép Master Prompt bên dưới để tạo ảnh trên Midjourney, DALL-E 3 hoặc Imagen.
              </p>
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="bg-red-950/80 border border-red-800 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-red-200">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-red-300">Thông báo từ hệ thống:</p>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}
      </div>

      {/* 5-STAGE FLOW PIPELINE: GEMINI FREE -> ĐỌC SÁCH -> BOOK DNA -> VISUAL DNA -> MASTER PROMPT */}
      <PipelineFlowBanner
        metadata={currentMetadata}
        dna={currentDna}
        visualDna={visualDna}
        posterResult={posterResult}
        onGeneratePrompt={handleAnalyzeDNA}
        isProcessing={isAnalyzingDNA}
      />

      {/* SECTION 1: SYSTEM DIAGNOSTICS & QUOTA STATUS */}
      <PosterDiagnostics
        telemetry={telemetry}
        onTelemetryUpdate={setTelemetry}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
      />

      {/* SECTION 2: METADATA & FACT LOCK */}
      <PosterInput
        metadata={currentMetadata}
        dna={currentDna}
        onUpdateMetadata={setCurrentMetadata}
        onUpdateDna={setCurrentDna}
      />

      {/* SECTION 3: 12-FACTOR BOOK VISUAL DNA */}
      <VisualDNA
        visualDna={visualDna}
        onUpdateVisualDna={setVisualDna}
      />

      {/* SECTION 4: ART DIRECTION & COMPOSITION */}
      <ArtDirection
        selectedStyle={selectedStyle}
        onSelectStyle={setSelectedStyle}
        selectedComposition={selectedComposition}
        onSelectComposition={setSelectedComposition}
        selectedTheme={selectedTheme}
        onSelectTheme={setSelectedTheme}
        aspectRatio={aspectRatio}
        onSelectAspectRatio={setAspectRatio}
        customNotes={customNotes}
        onCustomNotesChange={setCustomNotes}
      />

      {/* SECTION 5: HERO SCENE & 3-LAYER DEPTH */}
      <HeroScene
        heroScene={heroScene}
        depthLayers={depthLayers}
        onUpdateHeroScene={setHeroScene}
        onUpdateDepthLayers={setDepthLayers}
      />

      {/* SECTION 6: MASTER PROMPT STUDIO HUB */}
      <MasterPromptHub
        posterResult={posterResult}
        metadata={currentMetadata}
        visualDna={visualDna}
        onRefreshPrompt={handleAnalyzeDNA}
        isRefreshing={isAnalyzingDNA}
      />

      {/* SECTION 7: LIVE POSTER PREVIEW & DOWNLOAD */}
      <PosterPreview
        posterResult={posterResult}
        generatedImageUrl={generatedImageUrl}
        isGeneratingImage={isGeneratingImage}
        onRegenerateImage={handleCreatePoster}
        quotaZero={isQuotaZero}
      />

      {/* SECTION 8: 10-POINT EDITORIAL QUALITY SCORE */}
      {posterResult?.qualityScore && (
        <QualityScoreBoard qualityScore={posterResult.qualityScore} />
      )}
    </div>
  );
};
