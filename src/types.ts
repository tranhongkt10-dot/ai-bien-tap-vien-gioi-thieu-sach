export interface BookMetadata {
  title: string;
  author: string;
  translator?: string;
  editor?: string;
  publisher?: string;
  publishYear?: string;
  genre: string;
  targetAudience: string;
  highlights: string[];
  rawText?: string;
  ocrWarnings?: string[];
  coverImageUrl?: string;
}

export interface BookDNA {
  centralCharacter: string;
  setting: string;
  conflict: string;
  uniqueDetails: string[];
  evokingMoment: string;
  dominantEmotion: string;
  differentiator: string;
  curiosityTriggers: string[];
}

export type NarratorVoice =
  | 'male_student'
  | 'female_student'
  | 'duo_students'
  | 'librarian'
  | 'book_itself'
  | 'ai_auto';

export type TargetGrade =
  | 'grade_1_2'
  | 'grade_3'
  | 'grade_4_5'
  | 'whole_school';

export type NarrativeStyleId =
  | 'book_self_narrative'
  | 'forgotten_friend'
  | 'librarian_dream'
  | 'letter_from_book'
  | 'unexpected_library_meeting'
  | 'afternoon_at_library'
  | 'talking_bookshelf'
  | 'call_from_pages'
  | 'secret_door'
  | 'train_through_pages'
  | 'object_speaks'
  | 'librarian_memory'
  | 'unanswered_question'
  | 'memorable_moment'
  | 'vivid_storytelling'
  | 'letter_to_readers'
  | 'character_portrait'
  | 'reflective_insight'
  | 'interactive_challenge'
  | 'adventure_experience'
  | 'ai_auto';

export type IntroPresentationFormat =
  | 'flag_salute' // Bài phát biểu chào cờ đầu tuần
  | 'school_radio' // Bản tin phát thanh măng non / Podcast
  | 'library_session' // Giờ đọc sách tại thư viện / Chuyên đề
  | 'quick_pitch' // Điểm sách nhanh 100 giây / Mini-review
  | 'weekly_bulletin' // Chuyên mục "Mỗi tuần một cuốn sách" / Báo tường
  | 'skit_dialogue' // Tiểu phẩm / Hoạt cảnh sân khấu hóa
  | 'ai_auto_format'; // AI tự động tối ưu hình thức

export type IntroStyleCategory =
  | 'traditional' // Phong cách Truyền Thống (Sư phạm, chuẩn mực)
  | 'modern' // Phong cách Hiện Đại (Kể chuyện điện ảnh, Hook bất ngờ)
  | 'author_centric' // Phong cách Tác Giả & Tác Phẩm (Chân dung nhà văn & Cảm hứng)
  | 'emotional_heart' // Phong cách Cảm Xúc & Hạt Giống Tâm Hồn (Sâu lắng & Chạm trái tim)
  | 'mystery_curiosity' // Phong cách Khám Phá & Bí Ẩn (Thách đố & Trinh thám)
  | 'humorous_fun' // Phong cách Hồn Nhiên & Tinh Nghịch (Dí dỏm, góc nhìn học trò)
  | 'ai_auto_style'; // AI tự động tối ưu phong cách

export interface IntroFormatInfo {
  id: IntroPresentationFormat;
  name: string;
  badge: string;
  iconName: string;
  description: string;
  duration: string;
  suitableOccasion: string;
}

export interface IntroStyleInfo {
  id: IntroStyleCategory;
  name: string;
  badge: string;
  iconName: string;
  description: string;
  coreApproach: string;
  suitableFor: string;
}

export interface NarrativeStyleInfo {
  id: NarrativeStyleId;
  name: string;
  description: string;
  suitableFor?: string;
}

export interface SchoolLibrarySettings {
  schoolName: string;
  librarianName: string;
  librarianTitle?: string;
  welcomeMessage?: string;
}

export const DEFAULT_LIBRARY_SETTINGS: SchoolLibrarySettings = {
  schoolName: 'Trường Tiểu học Lê Đình Chinh',
  librarianName: 'Trần Nữ Thủy Hồng',
  librarianTitle: 'NVTV',
  welcomeMessage: 'Trân trọng đón chào quý thầy cô và các em học sinh thân yêu đến với Thư viện Trường Tiểu học Lê Đình Chinh!',
};

export const PRESET_SCHOOLS = [
  'Trường Tiểu học Lê Đình Chinh',
  'Trường Tiểu học Tô Hiệu',
  'Trường TH Trần Quốc Toản',
  'Trường TH Lê Văn Tám',
] as const;

export const PRESET_LIBRARIANS = [
  'Trần Nữ Thủy Hồng',
  'Nguyễn Thị Ánh Hồng',
  'Nguyễn Thị Ngọc Ánh',
  'Lưu Thị Trang',
] as const;

export const LIBRARIAN_AFFILIATIONS: Record<string, { school: string; shortSchool: string }> = {
  'Nguyễn Thị Ánh Hồng': {
    school: 'Trường Tiểu học Tô Hiệu',
    shortSchool: 'TH Tô Hiệu',
  },
  'Trần Nữ Thủy Hồng': {
    school: 'Trường Tiểu học Lê Đình Chinh',
    shortSchool: 'TH Lê Đình Chinh',
  },
  'Nguyễn Thị Ngọc Ánh': {
    school: 'Trường Tiểu học Lê Đình Chinh',
    shortSchool: 'TH Lê Đình Chinh',
  },
  'Lưu Thị Trang': {
    school: 'Trường TH Trần Quốc Toản',
    shortSchool: 'TH Trần Quốc Toản',
  },
};

export const SCHOOL_PRESET_DETAILS: Record<string, { defaultLibrarian: string; allLibrarians: string[]; shortBadge: string }> = {
  'Trường Tiểu học Tô Hiệu': {
    defaultLibrarian: 'Nguyễn Thị Ánh Hồng',
    allLibrarians: ['Nguyễn Thị Ánh Hồng'],
    shortBadge: 'Cô Ánh Hồng',
  },
  'Trường TH Tô Hiệu': {
    defaultLibrarian: 'Nguyễn Thị Ánh Hồng',
    allLibrarians: ['Nguyễn Thị Ánh Hồng'],
    shortBadge: 'Cô Ánh Hồng',
  },
  'Trường Tiểu học Lê Đình Chinh': {
    defaultLibrarian: 'Trần Nữ Thủy Hồng',
    allLibrarians: ['Trần Nữ Thủy Hồng', 'Nguyễn Thị Ngọc Ánh'],
    shortBadge: 'Cô Thủy Hồng / Ngọc Ánh',
  },
  'Trường TH Lê Đình Chinh': {
    defaultLibrarian: 'Trần Nữ Thủy Hồng',
    allLibrarians: ['Trần Nữ Thủy Hồng', 'Nguyễn Thị Ngọc Ánh'],
    shortBadge: 'Cô Thủy Hồng / Ngọc Ánh',
  },
  'Trường TH Trần Quốc Toản': {
    defaultLibrarian: 'Lưu Thị Trang',
    allLibrarians: ['Lưu Thị Trang'],
    shortBadge: 'Cô Lưu Thị Trang',
  },
  'Trường Tiểu học Trần Quốc Toản': {
    defaultLibrarian: 'Lưu Thị Trang',
    allLibrarians: ['Lưu Thị Trang'],
    shortBadge: 'Cô Lưu Thị Trang',
  },
  'Trường TH Lê Văn Tám': {
    defaultLibrarian: 'Lưu Thị Trang',
    allLibrarians: ['Lưu Thị Trang'],
    shortBadge: 'Cô Lưu Thị Trang',
  },
  'Trường Tiểu học Lê Văn Tám': {
    defaultLibrarian: 'Lưu Thị Trang',
    allLibrarians: ['Lưu Thị Trang'],
    shortBadge: 'Cô Lưu Thị Trang',
  },
};

export interface BookQuote {
  id: string;
  quote: string;
  author: string;
  category: 'vietnam' | 'world' | 'children' | 'library' | 'wisdom';
  categoryName: string;
  theme?: string;
  suitableGrade?: string;
}

export interface GenerationConfig {
  narratorVoice: NarratorVoice;
  targetGrade: TargetGrade;
  narrativeStyle: NarrativeStyleId;
  introFormat?: IntroPresentationFormat;
  introStyle?: IntroStyleCategory;
  customTitle?: string;
  customNote?: string;
  /** Yêu cầu giới thiệu do người dùng tự soạn thành prompt. */
  authorIntroRequest?: string;
  /** Chỉ dẫn phong cách giới thiệu do người dùng tự soạn thành prompt. */
  authorStylePrompt?: string;
  selectedQuote?: {
    text: string;
    author: string;
    category?: string;
  };
  librarySettings?: SchoolLibrarySettings;
}

export interface VirtualEditorFeedback {
  role: string;
  title: string;
  score: number;
  comments: string;
  passed: boolean;
}

export interface SpellCheckIssue {
  id: string;
  originalText: string;
  suggestedText: string;
  type: 'spelling' | 'tone_mark' | 'punctuation' | 'grammar' | 'vocabulary' | 'proper_noun' | 'spacing';
  typeName: string;
  explanation: string;
  context: string;
}

export interface SpellCheckReport {
  isClean: boolean;
  score: number;
  errorCount: number;
  issues: SpellCheckIssue[];
  correctedTitle: string;
  correctedContent: string;
  summary: string;
  checkedAt: string;
}

export interface BookReviewResult {
  title: string;
  content: string;
  score: number;
  editorFeedbacks: VirtualEditorFeedback[];
  wordCount: number;
  readingTimeMinutes: number;
  dnaCheckPassed: boolean;
  dnaTestQuestion?: string;
  spellCheckReport?: SpellCheckReport;
  introFormat?: IntroPresentationFormat;
  introStyle?: IntroStyleCategory;
}

export interface VideoScene {
  sceneNumber: number;
  sceneTitle: string;
  duration: string;
  purpose: string;
  visualDescription: string;
  camera: string;
  audioBgm: string;
  voiceover: string;
  screenText: string;
  imagePrompt: string;
  videoPrompt: string;
  negativePrompt?: string;
  geminiPrompt?: string;
}

export interface VideoScriptResult {
  title: string;
  durationText: string;
  style: string;
  targetAudience: string;
  centralStory: string;
  characterContinuity: string;
  geminiStoryboardMasterPrompt?: string;
  scenes: VideoScene[];
}

export interface OnlineBookChapter {
  chapterNumber: number;
  title: string;
  subtitle?: string;
  summary: string;
  content: string; // Nội dung đoạn đọc trực tuyến chân thực, giàu cảm xúc
  readingTimeMinutes: number;
  keyTakeaway?: string;
}

export interface OnlineBookData {
  bookTitle: string;
  author: string;
  translator?: string;
  publisher?: string;
  publishYear?: string;
  genre?: string;
  coverColor?: string;
  coverImageUrl?: string;
  readingAge?: string;
  totalEstimatedPages?: number;
  synopsis: string;
  authorBio?: string;
  chapters: OnlineBookChapter[];
  curatedQuotes: string[];
  characterProfiles: {
    name: string;
    role: string;
    personality: string;
    description: string;
  }[];
  moralLessons: string[];
  discussionQuestions: string[];
  onlineReadingSourceNote?: string;
}

export interface OnlineBookReadFullResponse {
  metadata: BookMetadata;
  dna: BookDNA;
  reviewResult: BookReviewResult;
  onlineBook: OnlineBookData;
}

export interface SampleBook {
  id: string;
  title: string;
  author: string;
  translator?: string;
  publisher: string;
  publishYear: string;
  genre: string;
  targetAudience: string;
  coverColor: string;
  highlights: string[];
  description: string;
  dna: BookDNA;
  sampleContent: string;
  category?: 'vietnam_classic' | 'world_classic' | 'history_heritage' | 'science_skills' | 'heart_growth';
  categoryName?: string;
}

// ==========================================
// 🎨 AI BOOK POSTER MASTER ENGINE TYPES (NEW ARCHITECTURE)
// ==========================================

export type PosterArtStyle =
  | 'storybook_infographic'
  | 'cinematic_children_illustration'
  | 'premium_storybook_illustration'
  | 'painterly_storybook'
  | 'watercolor_digital_painting'
  | 'three_d_storytelling'
  | 'adventure_illustration'
  | 'historical_illustration'
  | 'vietnamese_cultural_illustration'
  | 'environmental_illustration'
  | 'fantasy_storybook'
  | 'magical_realism'
  | 'editorial_illustration'
  | 'educational_illustration'
  | 'character_driven_illustration';

export type PosterCompositionType =
  | 'centered_composition'
  | 'dynamic_diagonal'
  | 'rule_of_thirds'
  | 'cinematic_wide_to_vertical'
  | 'character_focus'
  | 'environmental_storytelling'
  | 'collage_storytelling'
  | 'layered_narrative'
  | 'poster_illustration_composition';

export type PosterLayoutType =
  | 'layout_a_hero_story'
  | 'layout_b_visual_collage'
  | 'layout_c_cinematic'
  | 'layout_d_journey_map'
  | 'layout_e_character_focus'
  | 'layout_f_infographic_story'
  | 'layout_g_open_book_world'
  | 'layout_h_vertical_story'
  | 'layout_i_magazine_cover'
  | 'layout_j_organic_collage';

export type PosterThemeId =
  | 'ocean_blue'
  | 'emerald_forest'
  | 'golden_warm'
  | 'crimson_classic'
  | 'cosmic_purple'
  | 'sunset_adventure'
  | 'vintage_parchment'
  | 'cyber_future'
  | 'magical_pastel';

/** 12-factor Book Visual DNA (Section 6) */
export interface BookVisualDNA {
  heroCharacter: string;
  supportingCharacters: string[];
  heroObject: string;
  heroEnvironment: string;
  coreAction: string;
  coreEmotion: string;
  visualSymbol: string;
  colorDNA: string;
  lightingDNA: string;
  atmosphere: string;
  cameraLanguage: string;
  visualMetaphor: string;
  antiFabricationRules?: string[];
}

/** 3-Layer Depth Engine (Section 9 & 12) */
export interface PosterDepthLayers {
  foreground: string;
  midground: string;
  background: string;
  atmosphericLayer?: string;
}

/** 5-Color Palette Engine (Section 14) */
export interface PosterColorPalette {
  primaryColor: string;
  secondaryColors: string[];
  accentColor: string;
  lightingColor: string;
  atmosphericColor: string;
  bgGradient: string;
  cardBg: string;
  textColor: string;
  accentTextColor: string;
}

/** Hero Scene Definition (Section 10) */
export interface PosterHeroScene {
  title: string;
  description: string;
  characterAction: string;
  environmentSetting: string;
  emotionalImpression: string;
  visualFocalPoint: string;
}

export interface PosterQualityScore {
  firstImpressionScore: number; // Max 20
  storytellingImageScore: number; // Max 15
  characterSceneScore: number; // Max 10
  layoutScore: number; // Max 10
  colorScore: number; // Max 10
  typographyScore: number; // Max 10
  contentAccuracyScore: number; // Max 10
  studentSuitabilityScore: number; // Max 5
  visualDepthScore: number; // Max 5
  readingMotivationScore: number; // Max 5
  totalScore: number; // Sum out of 100
  isPublishReady: boolean; // >= 90
  feedback: string;
}

export interface PosterMultiSceneItem {
  title: string;
  description: string;
  type: 'character' | 'action' | 'moment' | 'object' | 'environment';
  badgeIcon?: string;
}

export type PosterVisualComplexity = 'basic' | 'vibrant' | 'cinematic' | 'premium';
export type PosterAspectRatio = '2:3' | '3:4' | '1:1' | '16:9' | '9:16';

export interface AnnotatedStoryObject {
  id: string;
  name: string;
  label: string; // e.g. "GỐI", "BÁNH", "LÂU ĐÀI"
  iconType?: string;
  note?: string;
  pointerDirection?: 'left' | 'right' | 'top' | 'bottom';
  xPercent?: number; // 0-100 for canvas placement
  yPercent?: number; // 0-100 for canvas placement
}

export interface PosterMiniVignette {
  id: string;
  title: string; // e.g. "CUỘC HỌP BÍ MẬT DƯỚI GẦM GIƯỜNG"
  description: string;
  badgeLabel?: string;
  sceneType?: 'classroom' | 'secret_meeting' | 'reading' | 'punishment' | 'adventure' | 'friendship';
}

export interface PosterStoryMotif {
  title: string; // e.g. "CHUYẾN TÀU TUỔI THƠ"
  subtitle?: string; // e.g. "quay ngược thời gian"
  ticketText?: string; // e.g. "CHO TÔI XIN MỘT VÉ ĐI TUỔI THƠ"
  symbolName?: string; // e.g. "Chuyến tàu hỏa hơi nước"
}

export interface PosterResult {
  visualDna: BookVisualDNA;
  visualHook: string;
  artStyle: PosterArtStyle;
  artStyleName: string;
  compositionType: PosterCompositionType;
  compositionName: string;
  layoutType: PosterLayoutType;
  layoutName: string;
  colorPalette: PosterColorPalette;
  depthLayers: PosterDepthLayers;
  heroScene: PosterHeroScene;
  hiddenDetails: string[];
  topBadge: string;
  bookTitle: string;
  authorSubtitle: string;
  catchyHook: string;
  heroSceneDescription: string;
  multiScenes: PosterMultiSceneItem[];
  keyHighlights: string[];
  whyReadPoints: string[];
  thoughtQuestion: string;
  quoteOrMotto: string;
  callToAction: string;
  targetAudienceNote: string;
  libraryInfo: {
    libraryName: string;
    librarianName: string;
    schoolName: string;
  };
  qualityScore: PosterQualityScore;
  imagePrompt: string;
  negativePrompt: string;
  vietnamesePrompt: string;
  generatedImageUrl?: string;
  themePreset: PosterThemeId;
  visualComplexity?: PosterVisualComplexity;
  aspectRatio?: PosterAspectRatio;
  showRealBookCover?: boolean;

  // 🎨 Storybook Infographic Poster Specifics (Infographic Báo Tường Thư Viện)
  thoughtBubble?: string; // e.g. "Một câu chuyện cho ai còn giữ đôi mắt trẻ thơ..."
  storyMotif?: PosterStoryMotif;
  annotatedObjects?: AnnotatedStoryObject[];
  miniVignettes?: PosterMiniVignette[];
  librarianSpeech?: string; // e.g. "Gặp cô Trần Nữ Thủy Hồng tại thư viện để mượn sách nhé!"
  librarianQuote?: string; // e.g. "Đọc sách hôm nay... cho ai còn giữ đôi mắt trẻ thơ..."
  readingVoiceBadge?: string; // e.g. "Giọng đọc: ai_auto"
  publisherName?: string;
}

export type PosterImageModel =
  | 'gemini-3.1-flash-image'
  | 'gemini-3-pro-image'
  | 'gemini-3.1-flash-lite-image'
  | string;

export interface PosterDiagnosticTelemetry {
  provider: string; // e.g. 'Google Gemini'
  model: string;
  apiMethod: string;
  quota?: number | string; // e.g. 0 or 1
  quotaStatus?: 'AVAILABLE' | 'ZERO' | 'RATE_LIMITED' | 'UNAVAILABLE' | 'UNKNOWN';
  httpStatus?: number;
  imageStatus?: 'AVAILABLE' | 'UNAVAILABLE';
  actionRecommended?: 'LIVE_IMAGE' | 'PROMPT-ONLY MODE';
  requestStatus: 'IDLE' | 'READY' | 'SENDING' | 'PROCESSING' | 'COMPLETE' | 'ERROR';
  imageReceived: boolean;
  imageSizeKb?: number;
  statusCode?: number;
  durationMs?: number;
  errorCode?: string;
  errorMessage?: string;
  rawDetails?: string;
  promptSnippet?: string;
}
