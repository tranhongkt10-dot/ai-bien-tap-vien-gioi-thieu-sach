import {
  BookVisualDNA,
  PosterArtStyle,
  PosterCompositionType,
  PosterColorPalette,
  PosterDepthLayers,
  PosterHeroScene,
} from '../../types';
import { ART_STYLE_DEFINITIONS } from '../../utils/poster/artDirectionEngine';
import { COMPOSITION_DEFINITIONS } from '../../utils/poster/compositionEngine';
import { buildFactLockReport } from '../../utils/poster/factLock';

export interface BuildPosterPromptParams {
  bookTitle: string;
  author: string;
  genre?: string;
  targetAudience?: string;
  visualDna?: BookVisualDNA;
  heroScene?: PosterHeroScene;
  artStyle: PosterArtStyle;
  compositionType: PosterCompositionType;
  colorPalette: PosterColorPalette;
  depthLayers?: PosterDepthLayers;
  customInstruction?: string;
}

export interface BuiltPosterPromptResult {
  fullEnglishPrompt: string;
  vietnamesePrompt: string;
  negativePrompt: string;
  aspectRatio: string;
}

export function buildMasterPosterPrompt(params: BuildPosterPromptParams): BuiltPosterPromptResult {
  const artStyleDef = ART_STYLE_DEFINITIONS[params.artStyle] || ART_STYLE_DEFINITIONS.cinematic_children_illustration;
  const compDef = COMPOSITION_DEFINITIONS[params.compositionType] || COMPOSITION_DEFINITIONS.centered_composition;

  const factLock = buildFactLockReport({
    title: params.bookTitle,
    author: params.author,
    centralCharacter: params.visualDna?.heroCharacter,
    supportingCharacters: params.visualDna?.supportingCharacters,
    setting: params.visualDna?.heroEnvironment,
    genre: params.genre,
  });

  // 1. Core Subject & Action
  const heroChar = params.visualDna?.heroCharacter || 'The central heroic protagonist';
  const heroAction = params.heroScene?.characterAction || params.visualDna?.coreAction || 'embarking on an unforgettable journey';
  const heroEnv = params.heroScene?.environmentSetting || params.visualDna?.heroEnvironment || 'a breathtaking world';
  const heroObject = params.visualDna?.heroObject ? `holding or accompanied by ${params.visualDna.heroObject}` : '';
  const heroEmotion = params.heroScene?.emotionalImpression || params.visualDna?.coreEmotion || 'deep courage and wonder';
  const visualSymbol = params.visualDna?.visualSymbol ? `symbolizing ${params.visualDna.visualSymbol}` : '';

  // 2. 3-Layer Depth
  const fg = params.depthLayers?.foreground || 'intricate atmospheric foreground elements framing the lower border';
  const mg = params.depthLayers?.midground || `${heroChar} in ${heroAction}`;
  const bg = params.depthLayers?.background || `epic vista of ${heroEnv} extending into distant horizons`;

  // 3. Color & Lighting
  const primaryColor = params.colorPalette.primaryColor;
  const accentColor = params.colorPalette.accentColor;
  const lightingColor = params.colorPalette.lightingColor;
  const atmosphericColor = params.colorPalette.atmosphericColor;

  // 4. English Prompt Construction
  let promptParts: string[] = [];

  if (params.artStyle === 'storybook_infographic') {
    promptParts = [
      `A charming multi-panel children's book promotional poster infographic for "${params.bookTitle}" by ${params.author}.`,
      `Style & Medium: Hand-drawn storybook illustration meets creative educational infographic, warm cream and light pastel background (#FFF8F0), soft watercolor washes, crisp ink linework, and cheerful children's book illustration aesthetic.`,
      `Top Section: Top-left features a 3D book cover illustration of "${params.bookTitle}" with spine and cover art. Top-right features bold playful headline typography with dual-color lettering and a hand-drawn comic thought bubble stating key story themes. Whimsical story ticket badge with doodle arrows.`,
      `Center Hero Scene: Wide warm illustration of ${heroChar} happily in ${heroEnv} during ${heroAction}. Surrounded by playful hand-drawn sketched doodle arrows pointing to iconic objects and whimsical metaphors with handwritten labels.`,
      `Mini Vignettes: 2-3 side story panels depicting heartwarming story moments: students reading, secret childhood meetings, and memorable classroom scenes.`,
      `Lower Library Section: Illustrated warm scene of a friendly Vietnamese school librarian (wearing glasses, warm yellow cardigan) holding the book and smiling happily with enthusiastic elementary school students in school uniforms (white shirts with blue accents, red scarves). Comic speech bubble inviting students to borrow the book.`,
      `Bottom Information Banner: Library bookmark panel "GÓC TÌM SÁCH" at Tran Quoc Toan Primary School Library, decorated with colorful arrows, books, and school emblem badge.`,
      `Aesthetic & Vibe: Nostalgic, heartwarming, joyful, rich visual storytelling, ultra-detailed, publish-ready children's literature poster art.`,
    ];
  } else {
    promptParts = [
      // Header & Style Signature
      `Masterpiece book poster illustration for "${params.bookTitle}" by ${params.author}.`,
      `Style: ${artStyleDef.promptSignature}.`,
      // Central Narrative
      `Subject: ${heroChar}, ${heroAction}, ${heroObject}. Expression: radiant with ${heroEmotion}.`,
      // Environment & Setting
      `Setting: ${heroEnv}, ${visualSymbol}.`,
      // Composition & Perspective
      `Composition: ${compDef.promptDescription}. Designed as an iconic vertical book promotion poster.`,
      // 3-Layer Depth Breakdown
      `Layered Depth: [Foreground: ${fg}], [Midground: ${mg}], [Background: ${bg}].`,
      // Color & Lighting Palette
      `Color Palette: Harmonious tones dominated by ${primaryColor}, striking ${accentColor} accents, ${lightingColor} golden highlights, and ${atmosphericColor} depth shadows.`,
      // Quality Boosters
      `Lighting & Ambience: Volumetric sun rays, soft rim light, sparkling ambient dust particles, cinematic depth of field, high clarity, museum-quality digital storytelling art, 8k resolution feel.`,
    ];
  }

  if (params.customInstruction && params.customInstruction.trim().length > 0) {
    promptParts.push(`Special Director Notes: ${params.customInstruction.trim()}`);
  }

  const fullEnglishPrompt = promptParts.join(' ');

  // Vietnamese Summary for Library & Teachers
  const vietnamesePrompt = `Tranh minh họa Poster Quảng Bá Sách "${params.bookTitle}" (${params.author}). Phong cách: ${artStyleDef.vietnameseTitle}. Bố cục: ${compDef.vietnameseTitle}. Trọng tâm: ${heroChar} - ${heroAction} tại ${heroEnv}. Chiều sâu 3 lớp: Tiền cảnh (${fg}) -> Trung cảnh (${mg}) -> Hậu cảnh (${bg}). Hòa sắc chủ đạo: ${primaryColor}, điểm nhấn: ${accentColor}, ánh sáng: ${lightingColor}.`;

  const negativePrompt = factLock.negativePromptRules.join(', ');

  return {
    fullEnglishPrompt,
    vietnamesePrompt,
    negativePrompt,
    aspectRatio: '2:3',
  };
}
