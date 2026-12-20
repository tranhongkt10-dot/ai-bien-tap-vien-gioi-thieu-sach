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

/**
 * Creates the artwork layer only. Exact Vietnamese typography, book title,
 * school identity and calls-to-action are rendered by PosterPreview in HTML.
 * This separation prevents image models from hallucinating Vietnamese lettering.
 */
export function buildMasterPosterPrompt(params: BuildPosterPromptParams): BuiltPosterPromptResult {
  const artStyleDef =
    ART_STYLE_DEFINITIONS[params.artStyle] ||
    ART_STYLE_DEFINITIONS.cinematic_children_illustration;
  const compDef =
    COMPOSITION_DEFINITIONS[params.compositionType] ||
    COMPOSITION_DEFINITIONS.centered_composition;

  const factLock = buildFactLockReport({
    title: params.bookTitle,
    author: params.author,
    centralCharacter: params.visualDna?.heroCharacter,
    supportingCharacters: params.visualDna?.supportingCharacters,
    setting: params.visualDna?.heroEnvironment,
    genre: params.genre,
  });

  const heroChar = params.visualDna?.heroCharacter || 'the story protagonist';
  const heroAction =
    params.heroScene?.characterAction ||
    params.visualDna?.coreAction ||
    'experiencing a meaningful moment from the story';
  const heroEnv =
    params.heroScene?.environmentSetting ||
    params.visualDna?.heroEnvironment ||
    'an evocative story world';
  const heroObject = params.visualDna?.heroObject || '';
  const heroEmotion =
    params.heroScene?.emotionalImpression ||
    params.visualDna?.coreEmotion ||
    'wonder, courage and warmth';
  const visualSymbol = params.visualDna?.visualSymbol || '';
  const fg = params.depthLayers?.foreground || 'subtle foreground framing elements';
  const mg = params.depthLayers?.midground || heroChar;
  const bg = params.depthLayers?.background || heroEnv;

  const palette = params.colorPalette;
  const audience = params.targetAudience || 'primary school readers';
  const composition = compDef.promptDescription || 'strong cinematic focal composition';

  const promptParts = [
    'Create a premium, publication-quality vertical key-art illustration for a Vietnamese children book campaign.',
    'This is the artwork layer for a professionally typeset poster, NOT a finished text poster.',
    \`Book context for visual research only: "\${params.bookTitle}" by \${params.author || 'the credited author'}; genre: \${params.genre || 'children literature'}.\`,
    \`Art direction: \${artStyleDef.promptSignature}. Sophisticated editorial illustration, intentional visual hierarchy, refined material rendering, exceptionally polished finish.\`,
    \`Authentic story subject: \${heroChar}. Depict the subject \${heroAction}. Preserve recognizable age, clothing, cultural context and character identity where known; do not invent unrelated protagonists.\`,
    \`Emotional direction: \${heroEmotion}. Environment: \${heroEnv}.\`,
    heroObject ? \`Important story object: \${heroObject}. Render it clearly and meaningfully.\` : '',
    visualSymbol ? \`Visual motif grounded in the story: \${visualSymbol}.\` : '',
    \`Composition: \${composition}. One unmistakable hero focal point, clear silhouette, controlled negative space, elegant framing and balanced asymmetry. The main action occupies the central 55–65 percent of the canvas.\`,
    \`Three-dimensional scene staging: foreground \${fg}; midground \${mg}; background \${bg}. Separate the planes with atmospheric perspective, believable scale, depth of field and carefully controlled contrast.\`,
    \`Color system: dominant \${palette.primaryColor}; accent \${palette.accentColor}; highlights \${palette.lightingColor}; atmospheric shadows \${palette.atmosphericColor}. Use a disciplined palette, rich but not oversaturated.\`,
    'Lighting: cinematic motivated key light, delicate rim light, subtle volumetric atmosphere, luminous focal subject, deep but readable shadows, nuanced highlights.',
    \`Audience: \${audience}. Emotionally engaging and age-appropriate, never childish in craft or visually cluttered.\`,
    'Reserve visually calm, low-detail space near the top and bottom for a separate typography overlay. Keep important faces and story objects away from the extreme edges.',
    'High-end book-cover art direction, sophisticated color grading, crisp focal detail, tactile illustration finish, print-ready visual clarity.',
    'ABSOLUTE TEXT RULE: render no text whatsoever. No letters, no words, no numbers, no title, no author name, no captions, no labels, no speech bubbles, no fake book cover typography, no logos, no watermarks, no signatures. The poster typography will be typeset separately.',
    'Do not create a collage, comic panels, split-screen, infographic, decorative text blocks or multiple competing focal points. One cohesive cinematic scene only.',
  ].filter(Boolean);

  if (params.customInstruction?.trim()) {
    promptParts.push(
      \`Additional art-director guidance, subordinate to factual accuracy and the no-text rule: \${params.customInstruction.trim()}\`
    );
  }

  const fullEnglishPrompt = promptParts.join(' ');

  const vietnamesePrompt =
    \`Tạo lớp minh họa chủ đạo cao cấp cho poster giới thiệu sách "\${params.bookTitle}" của \${params.author}. \` +
    \`Phong cách: \${artStyleDef.vietnameseTitle}. Bố cục: \${compDef.vietnameseTitle}. \` +
    \`Nhân vật và hành động: \${heroChar} – \${heroAction}. Bối cảnh: \${heroEnv}. \` +
    \`Màu chủ đạo: \${palette.primaryColor}; điểm nhấn: \${palette.accentColor}; ánh sáng: \${palette.lightingColor}. \` +
    'Chỉ tạo hình minh họa, tuyệt đối không tạo chữ; tiêu đề và nội dung tiếng Việt sẽ được dàn trang riêng để bảo đảm chính xác.';

  const negativePrompt = [
    ...factLock.negativePromptRules,
    'text',
    'letters',
    'words',
    'numbers',
    'misspelled typography',
    'fake Vietnamese text',
    'watermark',
    'logo',
    'signature',
    'speech bubble',
    'comic panels',
    'collage',
    'low resolution',
    'blurry face',
    'deformed hands',
    'extra fingers',
    'duplicate characters',
    'cluttered composition',
    'oversaturated colors',
  ].filter(Boolean).join(', ');

  return {
    fullEnglishPrompt,
    vietnamesePrompt,
    negativePrompt,
    aspectRatio: '2:3',
  };
}
