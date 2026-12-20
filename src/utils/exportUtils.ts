import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from 'docx';
import { saveAs } from 'file-saver';
import {
  BookMetadata,
  BookReviewResult,
  GenerationConfig,
  VideoScriptResult,
  PosterResult,
  SchoolLibrarySettings,
  DEFAULT_LIBRARY_SETTINGS,
} from '../types';
import {
  getSavedLibrarySettings,
  syncArticleContentWithSettings,
} from './librarySettings';

/** Chuẩn hóa dấu câu và khoảng trắng tiếng Việt trước khi đưa vào Word. */
export function cleanVietnameseTypography(input: string): string {
  if (!input) return '';
  return input
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+([,.!?;:])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function safeFileName(value: string, fallback: string): string {
  const cleaned = (value || fallback)
    .normalize('NFC')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 100);
  return cleaned || fallback;
}

function addParagraphs(text: string, options?: {
  bold?: boolean;
  italic?: boolean;
  size?: number;
  color?: string;
  alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
}): Paragraph[] {
  const normalized = cleanVietnameseTypography(text || '');
  if (!normalized) return [];
  return normalized.split('\n').map((line) => new Paragraph({
    alignment: options?.alignment,
    spacing: { after: 120, line: 360 },
    children: [new TextRun({
      text: line,
      bold: options?.bold,
      italics: options?.italic,
      size: options?.size || 24,
      color: options?.color,
      font: 'Times New Roman',
    })],
  }));
}

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel] = HeadingLevel.HEADING_1): Paragraph {
  return new Paragraph({
    text: cleanVietnameseTypography(text),
    heading: level,
    spacing: { before: 240, after: 120 },
    keepNext: true,
  });
}

function titleParagraph(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 160, after: 240 },
    children: [new TextRun({
      text: cleanVietnameseTypography(text),
      bold: true,
      size: 32,
      color: '7C2D12',
      font: 'Times New Roman',
    })],
  });
}

function metadataParagraph(label: string, value?: string): Paragraph {
  if (!value || !value.trim()) return new Paragraph({ spacing: { after: 0 } });
  return new Paragraph({
    spacing: { after: 80 },
    children: [
      new TextRun({ text: label + ': ', bold: true, font: 'Times New Roman', size: 22 }),
      new TextRun({ text: cleanVietnameseTypography(value), font: 'Times New Roman', size: 22 }),
    ],
  });
}

function buildDocument(children: Paragraph[]): Document {
  return new Document({
    creator: 'AI Biên tập viên giới thiệu sách',
    title: 'Tài liệu giới thiệu sách',
    description: 'Tài liệu được xuất từ ứng dụng AI Biên tập viên giới thiệu sách.',
    styles: {
      default: {
        document: {
          run: { font: 'Times New Roman', size: 24 },
          paragraph: { spacing: { line: 360, after: 120 } },
        },
        heading1: {
          run: { font: 'Times New Roman', size: 28, bold: true, color: '7C2D12' },
          paragraph: { spacing: { before: 240, after: 120 } },
        },
        heading2: {
          run: { font: 'Times New Roman', size: 26, bold: true, color: '9A3412' },
          paragraph: { spacing: { before: 180, after: 100 } },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          margin: { top: 1134, right: 1134, bottom: 1134, left: 1417 },
        },
      },
      children,
    }],
  });
}

async function saveDocument(document: Document, fileName: string): Promise<void> {
  const blob = await Packer.toBlob(document);
  saveAs(blob, fileName.endsWith('.docx') ? fileName : fileName + '.docx');
}

/**
 * Xuất bài giới thiệu sách đã biên tập sang Word.
 * Giữ nguyên nội dung bài viết và đồng bộ tên trường/người phụ trách theo cấu hình thư viện.
 */
export async function exportToWordDocx(
  metadata: BookMetadata,
  reviewResult: BookReviewResult,
  config: GenerationConfig,
  displayContent: string,
  librarySettings?: SchoolLibrarySettings
): Promise<void> {
  const settings = librarySettings || config.librarySettings || getSavedLibrarySettings() || DEFAULT_LIBRARY_SETTINGS;
  const rawContent = displayContent || reviewResult.content || '';
  const syncedContent = syncArticleContentWithSettings(rawContent, settings);
  const children: Paragraph[] = [];

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({
      text: cleanVietnameseTypography(settings.schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName).toLocaleUpperCase('vi-VN'),
      bold: true,
      size: 24,
      font: 'Times New Roman',
    })],
  }));
  children.push(titleParagraph(reviewResult.title || 'GIỚI THIỆU SÁCH'));
  const authorLine = metadata.author ? 'Tác giả: ' + metadata.author : '';
  if (authorLine) children.push(...addParagraphs(authorLine, { italic: true, alignment: AlignmentType.CENTER }));
  const details = [
    metadata.publisher ? 'Nhà xuất bản: ' + metadata.publisher : '',
    metadata.publishYear ? 'Năm xuất bản: ' + metadata.publishYear : '',
    metadata.genre ? 'Thể loại: ' + metadata.genre : '',
    metadata.translator ? 'Người dịch: ' + metadata.translator : '',
  ].filter(Boolean);
  if (details.length) {
    children.push(...addParagraphs(details.join(' | '), { size: 20, alignment: AlignmentType.CENTER, color: '666666' }));
  }
  children.push(new Paragraph({ spacing: { after: 180 }, border: { bottom: { color: 'C2410C', space: 1, size: 8, style: BorderStyle.SINGLE } } }));

  const contentLines = cleanVietnameseTypography(syncedContent).split('\n');
  for (const line of contentLines) {
    const trimmed = line.trim();
    if (!trimmed) {
      children.push(new Paragraph({ spacing: { after: 80 } }));
      continue;
    }
    const isSectionHeading = /^(PHẦN\s+\d+|CHƯƠNG\s+\d+|I{1,3}\.|[1-9]\.\s|[A-ZÀ-ỸĐ][A-ZÀ-ỸĐ\s]{4,}:)$/.test(trimmed);
    if (isSectionHeading) {
      children.push(heading(trimmed, HeadingLevel.HEADING_2));
    } else {
      children.push(...addParagraphs(trimmed));
    }
  }

  if (metadata.highlights?.length) {
    children.push(heading('ĐIỂM NỔI BẬT CỦA CUỐN SÁCH'));
    for (const item of metadata.highlights) {
      children.push(new Paragraph({
        bullet: { level: 0 },
        indent: { left: 360, hanging: 180 },
        spacing: { after: 80 },
        children: [new TextRun({ text: cleanVietnameseTypography(item), font: 'Times New Roman', size: 22 })],
      }));
    }
  }

  if (config.selectedQuote?.text) {
    children.push(heading('THÔNG ĐIỆP TỪ TRANG SÁCH'));
    children.push(...addParagraphs('“' + config.selectedQuote.text + '”', { italic: true, alignment: AlignmentType.CENTER }));
    if (config.selectedQuote.author) {
      children.push(...addParagraphs('— ' + config.selectedQuote.author, { alignment: AlignmentType.RIGHT, size: 20 }));
    }
  }

  children.push(new Paragraph({ spacing: { before: 300 }, alignment: AlignmentType.RIGHT, children: [
    new TextRun({ text: (settings.librarianTitle || 'NVTV') + ': ' + (settings.librarianName || ''), bold: true, font: 'Times New Roman', size: 22 }),
  ] }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 240 }, children: [
    new TextRun({ text: 'TRÂN TRỌNG GIỚI THIỆU!', bold: true, color: '9A3412', font: 'Times New Roman', size: 24 }),
  ] }));

  const doc = buildDocument(children);
  await saveDocument(doc, safeFileName(metadata.title || reviewResult.title, 'Gioi_Thieu_Sach'));
}

/** Xuất kịch bản video gồm thông tin tổng quan và đầy đủ nội dung từng phân cảnh. */
export async function exportVideoScriptToWordDocx(
  metadata: BookMetadata,
  videoScript: VideoScriptResult
): Promise<void> {
  const children: Paragraph[] = [];
  children.push(titleParagraph('KỊCH BẢN VIDEO GIỚI THIỆU SÁCH'));
  children.push(...addParagraphs(metadata.title || videoScript.title, { bold: true, size: 26, alignment: AlignmentType.CENTER }));
  children.push(metadataParagraph('Tác giả', metadata.author)!);
  children.push(metadataParagraph('Thời lượng dự kiến', videoScript.durationText)!);
  children.push(metadataParagraph('Phong cách', videoScript.style)!);
  children.push(metadataParagraph('Đối tượng', videoScript.targetAudience)!);
  children.push(heading('MẠCH KỂ CHÍNH'));
  children.push(...addParagraphs(videoScript.centralStory));
  children.push(heading('THỐNG NHẤT NHÂN VẬT'));
  children.push(...addParagraphs(videoScript.characterContinuity));

  if (videoScript.geminiStoryboardMasterPrompt) {
    children.push(heading('MASTER PROMPT STORYBOARD'));
    children.push(...addParagraphs(videoScript.geminiStoryboardMasterPrompt, { size: 20 }));
  }

  for (const scene of videoScript.scenes || []) {
    children.push(heading('PHÂN CẢNH ' + scene.sceneNumber + ': ' + scene.sceneTitle));
    children.push(metadataParagraph('Thời lượng', scene.duration)!);
    children.push(metadataParagraph('Mục đích', scene.purpose)!);
    children.push(heading('Hình ảnh và bối cảnh', HeadingLevel.HEADING_2));
    children.push(...addParagraphs(scene.visualDescription));
    children.push(metadataParagraph('Góc quay', scene.camera)!);
    children.push(metadataParagraph('Âm thanh / Nhạc nền', scene.audioBgm)!);
    children.push(heading('Lời dẫn', HeadingLevel.HEADING_2));
    children.push(...addParagraphs(scene.voiceover, { italic: true }));
    if (scene.screenText) {
      children.push(heading('Chữ hiển thị trên màn hình', HeadingLevel.HEADING_2));
      children.push(...addParagraphs(scene.screenText));
    }
    children.push(heading('Prompt tạo hình ảnh', HeadingLevel.HEADING_2));
    children.push(...addParagraphs(scene.geminiPrompt || scene.imagePrompt, { size: 20 }));
    if (scene.videoPrompt) {
      children.push(heading('Prompt tạo chuyển động video', HeadingLevel.HEADING_2));
      children.push(...addParagraphs(scene.videoPrompt, { size: 20 }));
    }
    if (scene.negativePrompt) {
      children.push(heading('Negative prompt', HeadingLevel.HEADING_2));
      children.push(...addParagraphs(scene.negativePrompt, { size: 20 }));
    }
  }

  await saveDocument(buildDocument(children), safeFileName(metadata.title || videoScript.title, 'Kich_Ban_Video') + '_Kich_Ban_Video');
}

/** Xuất hồ sơ nội dung poster; không phụ thuộc ảnh đã tạo thành công hay chưa. */
export async function exportPosterToWordDocx(
  poster: PosterResult,
  librarySettings?: SchoolLibrarySettings
): Promise<void> {
  const settings = librarySettings || getSavedLibrarySettings() || DEFAULT_LIBRARY_SETTINGS;
  const visualDna = poster.visualDna;
  const depth = poster.depthLayers;
  const score = poster.qualityScore;
  const children: Paragraph[] = [];

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({
      text: cleanVietnameseTypography(settings.schoolName || poster.libraryInfo?.schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName).toLocaleUpperCase('vi-VN'),
      bold: true,
      size: 24,
      font: 'Times New Roman',
    })],
  }));
  children.push(titleParagraph('HỒ SƠ THIẾT KẾ POSTER GIỚI THIỆU SÁCH'));
  children.push(...addParagraphs(poster.bookTitle || 'Tác phẩm', { bold: true, size: 28, alignment: AlignmentType.CENTER }));
  children.push(...addParagraphs('Tác giả: ' + (poster.authorSubtitle || 'Chưa cập nhật'), { alignment: AlignmentType.CENTER }));
  children.push(...addParagraphs(poster.topBadge || '', { alignment: AlignmentType.CENTER, italic: true }));
  children.push(heading('1. Ý TƯỞNG TRUYỀN THÔNG'));
  children.push(...addParagraphs(poster.visualHook || poster.catchyHook || ''));
  children.push(...addParagraphs(poster.catchyHook || ''));
  children.push(heading('2. NHÂN VẬT VÀ DNA THỊ GIÁC'));
  const dnaRows: [string, string][] = [
    ['Nhân vật trung tâm', visualDna?.heroCharacter || ''],
    ['Nhân vật hỗ trợ', (visualDna?.supportingCharacters || []).join(', ')],
    ['Đạo cụ chủ đạo', visualDna?.heroObject || ''],
    ['Không gian', visualDna?.heroEnvironment || ''],
    ['Hành động', visualDna?.coreAction || ''],
    ['Cảm xúc', visualDna?.coreEmotion || ''],
    ['Biểu tượng', visualDna?.visualSymbol || ''],
    ['Ngôn ngữ màu sắc', visualDna?.colorDNA || ''],
    ['Ánh sáng', visualDna?.lightingDNA || ''],
    ['Không khí', visualDna?.atmosphere || ''],
    ['Ngôn ngữ máy quay', visualDna?.cameraLanguage || ''],
    ['Ẩn dụ thị giác', visualDna?.visualMetaphor || ''],
  ];
  for (const [label, value] of dnaRows) {
    if (value) children.push(metadataParagraph(label, value)!);
  }

  children.push(heading('3. BỐ CỤC VÀ PHÂN LỚP KHÔNG GIAN'));
  children.push(metadataParagraph('Phong cách mỹ thuật', poster.artStyleName || poster.artStyle)!);
  children.push(metadataParagraph('Kiểu bố cục', poster.compositionName || poster.compositionType)!);
  children.push(metadataParagraph('Mẫu trình bày', poster.layoutName || poster.layoutType)!);
  if (depth) {
    children.push(metadataParagraph('Tiền cảnh', depth.foreground)!);
    children.push(metadataParagraph('Trung cảnh', depth.midground)!);
    children.push(metadataParagraph('Hậu cảnh', depth.background)!);
    children.push(metadataParagraph('Lớp không khí', depth.atmosphericLayer)!);
  }

  children.push(heading('4. CẢNH CHÍNH'));
  children.push(metadataParagraph('Tiêu đề cảnh', poster.heroScene?.title)!);
  children.push(...addParagraphs(poster.heroScene?.description || poster.heroSceneDescription || ''));
  children.push(metadataParagraph('Hành động nhân vật', poster.heroScene?.characterAction)!);
  children.push(metadataParagraph('Bối cảnh', poster.heroScene?.environmentSetting)!);
  children.push(metadataParagraph('Ấn tượng cảm xúc', poster.heroScene?.emotionalImpression)!);
  children.push(metadataParagraph('Điểm nhìn', poster.heroScene?.visualFocalPoint)!);

  const listSections: [string, string[] | undefined][] = [
    ['5. CÁC CHI TIẾT ẨN', poster.hiddenDetails],
    ['6. CÁC CẢNH PHỤ', poster.multiScenes?.map((item) => item.title + ': ' + item.description)],
    ['7. ĐIỂM NỔI BẬT CỦA SÁCH', poster.keyHighlights],
    ['8. LÝ DO NÊN ĐỌC', poster.whyReadPoints],
  ];
  for (const [sectionTitle, items] of listSections) {
    if (!items?.length) continue;
    children.push(heading(sectionTitle));
    for (const item of items) {
      children.push(new Paragraph({
        bullet: { level: 0 },
        indent: { left: 360, hanging: 180 },
        spacing: { after: 80 },
        children: [new TextRun({ text: cleanVietnameseTypography(item), font: 'Times New Roman', size: 22 })],
      }));
    }
  }

  children.push(heading('9. THÔNG ĐIỆP VÀ KÊU GỌI'));
  children.push(metadataParagraph('Câu hỏi gợi suy nghĩ', poster.thoughtQuestion)!);
  children.push(metadataParagraph('Trích dẫn / Thông điệp', poster.quoteOrMotto)!);
  children.push(metadataParagraph('Lời kêu gọi', poster.callToAction)!);
  children.push(metadataParagraph('Đối tượng độc giả', poster.targetAudienceNote)!);
  children.push(heading('10. THÔNG TIN THƯ VIỆN'));
  children.push(metadataParagraph('Tên thư viện', poster.libraryInfo?.libraryName)!);
  children.push(metadataParagraph('Trường', settings.schoolName || poster.libraryInfo?.schoolName)!);
  children.push(metadataParagraph('Nhân viên thư viện', settings.librarianName || poster.libraryInfo?.librarianName)!);

  if (score) {
    children.push(heading('11. ĐÁNH GIÁ CHẤT LƯỢNG POSTER'));
    const scoreRows: [string, number | undefined][] = [
      ['Ấn tượng ban đầu', score.firstImpressionScore],
      ['Kể chuyện bằng hình ảnh', score.storytellingImageScore],
      ['Nhân vật và cảnh', score.characterSceneScore],
      ['Bố cục', score.layoutScore],
      ['Màu sắc', score.colorScore],
      ['Kiểu chữ', score.typographyScore],
      ['Độ chính xác nội dung', score.contentAccuracyScore],
      ['Phù hợp học sinh', score.studentSuitabilityScore],
      ['Chiều sâu thị giác', score.visualDepthScore],
      ['Khơi gợi hứng thú đọc', score.readingMotivationScore],
    ];
    for (const [label, value] of scoreRows) {
      if (typeof value === 'number') children.push(metadataParagraph(label, value + ' điểm')!);
    }
    children.push(metadataParagraph('Tổng điểm', typeof score.totalScore === 'number' ? score.totalScore + '/100' : '')!);
    children.push(metadataParagraph('Trạng thái', score.isPublishReady ? 'Đạt yêu cầu xuất bản' : 'Cần tiếp tục hoàn thiện')!);
    children.push(...addParagraphs(score.feedback || ''));
  }

  children.push(heading('12. PROMPT TẠO ẢNH'));
  children.push(...addParagraphs(poster.vietnamesePrompt || poster.imagePrompt || '', { size: 20 }));
  if (poster.negativePrompt) {
    children.push(heading('Negative Prompt', HeadingLevel.HEADING_2));
    children.push(...addParagraphs(poster.negativePrompt, { size: 20 }));
  }

  await saveDocument(buildDocument(children), safeFileName(poster.bookTitle, 'Poster_Gioi_Thieu_Sach') + '_Ho_So_Poster');
}
