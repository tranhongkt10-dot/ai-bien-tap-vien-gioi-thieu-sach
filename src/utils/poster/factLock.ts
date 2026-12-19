/**
 * FACT LOCK UTILITY FOR AI BOOK POSTER MASTER ENGINE
 * Strict rule: Never hallucinate character facts, historical eras, architectural details, or plot twists.
 * AI is strictly restricted to creative visual choices (camera, lighting, composition, color, depth).
 */

export interface FactLockReport {
  isCompliant: boolean;
  bookTitle: string;
  author: string;
  lockedCharacters: string[];
  lockedSetting: string;
  permittedCreativeAspects: string[];
  forbiddenFabrications: string[];
  negativePromptRules: string[];
}

export function buildFactLockReport(params: {
  title: string;
  author: string;
  centralCharacter?: string;
  supportingCharacters?: string[];
  setting?: string;
  timeEra?: string;
  genre?: string;
}): FactLockReport {
  const lockedCharacters: string[] = [];
  if (params.centralCharacter) lockedCharacters.push(params.centralCharacter);
  if (params.supportingCharacters && Array.isArray(params.supportingCharacters)) {
    params.supportingCharacters.forEach((c) => {
      if (c && !lockedCharacters.includes(c)) lockedCharacters.push(c);
    });
  }

  // Strict Fact-Lock Negative Prompt Rules aligning with professional publishing standards
  const negativePromptRules = [
    'plain background',
    'empty composition',
    'generic poster',
    'simple poster',
    'boring layout',
    'flat illustration',
    'low detail',
    'weak composition',
    'tiny main character',
    'character hidden in background',
    'excessive text',
    'unreadable typography',
    'random letters',
    'misspelled title',
    'distorted characters',
    'extra limbs',
    'duplicate characters',
    'incorrect anatomy',
    'plastic-looking characters',
    'excessive 3D rendering',
    'cheap cartoon style',
    'stock-photo appearance',
    'unrelated objects',
    'unrelated characters',
    'invented scenes',
    'invented costumes',
    'invented locations',
    'visual clutter',
    'excessive frames',
    'rigid grid layout',
    'excessive icons',
    'excessive decorative elements',
    'watermark',
    'logo',
    'blurry image',
    'low resolution',
    'no boring composition',
    'no flat composition',
    'no generic stock illustration',
    'no empty background',
    'no isolated character',
    'no random characters',
    'no invented story details',
    'no incorrect costumes',
    'no incorrect locations',
    'no visual clutter',
    'no weak focal point',
    'no duplicate characters',
    'no distorted anatomy',
    'no meaningless objects',
    'no generic banner',
    'no copied reference composition',
    'no dull colors',
    'no lifeless scene',
  ];

  return {
    isCompliant: true,
    bookTitle: params.title || 'Chưa đặt tên',
    author: params.author || 'Tác giả',
    lockedCharacters,
    lockedSetting: `${params.setting || 'Bối cảnh sách'}${params.timeEra ? ` (${params.timeEra})` : ''}`,
    permittedCreativeAspects: [
      'Góc máy (Cinematic camera angle & perspective)',
      'Ánh sáng môi trường (Atmospheric lighting & rim light)',
      'Bố cục 3 lớp (Foreground, Midground, Background depth)',
      'Hòa sắc & Bảng màu (Harmonious storytelling color palette)',
      'Phong cách minh họa tranh truyện nghệ thuật cao cấp',
    ],
    forbiddenFabrications: [
      'Không tự ý thêm nhân vật (no random characters, no duplicate characters)',
      'Không vẽ sai trang phục văn hóa/lịch sử (no incorrect costumes)',
      'Không thay đổi bối cảnh địa danh lịch sử hay không gian cốt lõi (no incorrect locations)',
      'Không bịa đặt chi tiết cốt truyện (no invented story details)',
      'Không tạo hình ảnh đơn điệu, phẳng hoặc không có chiều sâu (no flat composition)',
    ],
    negativePromptRules,
  };
}
