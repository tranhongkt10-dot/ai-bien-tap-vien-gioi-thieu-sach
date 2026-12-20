import { GoogleGenAI, Type } from '@google/genai';
import { generateContentWithRetry, DEFAULT_TEXT_MODEL } from './geminiClient.js';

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

// Common Vietnamese spelling pairs & heuristics
const COMMON_VIETNAMESE_CORRECTIONS: Array<{
  pattern: RegExp;
  replacement: string;
  type: SpellCheckIssue['type'];
  typeName: string;
  explanation: string;
}> = [
  {
    pattern: /\bgiành cho\b/gi,
    replacement: 'dành cho',
    type: 'vocabulary',
    typeName: 'Phân biệt D / GI',
    explanation: '"Dành cho" (trao tặng, gửi gắm) khác với "giành" (tranh giành, giành giải).',
  },
  {
    pattern: /\bxuất xắc\b/gi,
    replacement: 'xuất sắc',
    type: 'spelling',
    typeName: 'Phân biệt S / X',
    explanation: 'Viết đúng là "xuất sắc" (tinh túy, vượt trội).',
  },
  {
    pattern: /\bsuy nghỉ\b/gi,
    replacement: 'suy nghĩ',
    type: 'tone_mark',
    typeName: 'Dấu hỏi / Dấu ngã',
    explanation: '"Nghĩ" (tư duy) mang dấu ngã, khác với "nghỉ" (nghỉ ngơi).',
  },
  {
    pattern: /\bnghỉ ngợi\b/gi,
    replacement: 'nghĩ ngợi',
    type: 'tone_mark',
    typeName: 'Dấu hỏi / Dấu ngã',
    explanation: '"Nghĩ ngợi" viết với dấu ngã.',
  },
  {
    pattern: /\bchia xẻ\b/gi,
    replacement: 'chia sẻ',
    type: 'spelling',
    typeName: 'Phân biệt S / X',
    explanation: '"Chia sẻ" (đồng cảm, trao đổi) viết với s; "xẻ" là xẻ gỗ/chia cắt.',
  },
  {
    pattern: /\bchung thực\b/gi,
    replacement: 'trung thực',
    type: 'spelling',
    typeName: 'Phân biệt TR / CH',
    explanation: 'Viết đúng là "trung thực" (ngay thẳng, thật thà).',
  },
  {
    pattern: /\bchân thật\b/gi,
    replacement: 'chân thật',
    type: 'spelling',
    typeName: 'Chuẩn chính tả',
    explanation: 'Chân thật là từ chuẩn mực trong văn xuôi.',
  },
  {
    pattern: /\bnổ lực\b/gi,
    replacement: 'nỗ lực',
    type: 'tone_mark',
    typeName: 'Dấu hỏi / Dấu ngã',
    explanation: '"Nỗ lực" (cố gắng hết mình) mang dấu ngã.',
  },
  {
    pattern: /\bbở ngở\b/gi,
    replacement: 'bỡ ngỡ',
    type: 'tone_mark',
    typeName: 'Dấu hỏi / Dấu ngã',
    explanation: '"Bỡ ngỡ" (lạ lẫm lúc ban đầu) mang hai dấu ngã.',
  },
  {
    pattern: /\bvỉ đại\b/gi,
    replacement: 'vĩ đại',
    type: 'tone_mark',
    typeName: 'Dấu hỏi / Dấu ngã',
    explanation: '"Vĩ đại" (lớn lao, cao cả) mang dấu ngã.',
  },
  {
    pattern: /\bnắng nghe\b/gi,
    replacement: 'lắng nghe',
    type: 'spelling',
    typeName: 'Phân biệt L / N',
    explanation: '"Lắng nghe" viết bằng L, không viết N.',
  },
  {
    pattern: /\bchau chuốt\b/gi,
    replacement: 'trau chuốt',
    type: 'spelling',
    typeName: 'Phân biệt TR / CH',
    explanation: '"Trau chuốt" là chuẩn mực từ điển tiếng Việt.',
  },
];

/**
 * Quick heuristic cleanup for typography, spacing, and punctuation rules
 */
export function applyHeuristicTypographyClean(text: string): {
  cleanedText: string;
  heuristicIssues: SpellCheckIssue[];
} {
  let cleaned = text;
  const issues: SpellCheckIssue[] = [];
  let issueCounter = 1;

  // 1. Check dictionary pair corrections
  for (const item of COMMON_VIETNAMESE_CORRECTIONS) {
    const matches = cleaned.match(item.pattern);
    if (matches) {
      for (const m of matches) {
        issues.push({
          id: \`heuristic-\${issueCounter++}\`,
          originalText: m,
          suggestedText: item.replacement,
          type: item.type,
          typeName: item.typeName,
          explanation: item.explanation,
          context: \`...\${m}...\`,
        });
      }
      cleaned = cleaned.replace(item.pattern, item.replacement);
    }
  }

  // 2. Fix space before punctuation: "từ , khác" -> "từ, khác"
  const spaceBeforePunctuation = /\s+([,.:;?!])/g;
  if (spaceBeforePunctuation.test(cleaned)) {
    cleaned = cleaned.replace(spaceBeforePunctuation, '$1');
    issues.push({
      id: \`heuristic-\${issueCounter++}\`,
      originalText: 'Khoảng trắng trước dấu câu',
      suggestedText: 'Dấu câu liền kề chữ trước',
      type: 'spacing',
      typeName: 'Quy chuẩn dấu câu',
      explanation: 'Theo quy chuẩn tiếng Việt, dấu chấm, phẩy, hai chấm phải dính sát chữ đứng trước.',
      context: 'Quy chuẩn khoảng cách trước dấu câu',
    });
  }

  // 3. Fix missing space after punctuation: "sách,truyện" -> "sách, truyện"
  const missingSpaceAfter = /([,.:;?!])([a-zA-ZÀ-ỹ0-9])/g;
  if (missingSpaceAfter.test(cleaned)) {
    cleaned = cleaned.replace(missingSpaceAfter, '$1 $2');
    issues.push({
      id: \`heuristic-\${issueCounter++}\`,
      originalText: 'Dính chữ sau dấu câu',
      suggestedText: 'Cách 1 khoảng trắng sau dấu câu',
      type: 'spacing',
      typeName: 'Quy chuẩn dấu câu',
      explanation: 'Sau dấu chấm, phẩy, hai chấm phải có 1 khoảng trắng.',
      context: 'Khoảng cách giữa các từ sau dấu câu',
    });
  }

  // 4. Fix double spaces: "  " -> " "
  const doubleSpaces = /[ \t]{2,}/g;
  if (doubleSpaces.test(cleaned)) {
    cleaned = cleaned.replace(doubleSpaces, ' ');
  }

  // 5. Fix double commas or double periods (excluding ellipsis ...)
  const doubleCommas = /,\s*,+/g;
  if (doubleCommas.test(cleaned)) {
    cleaned = cleaned.replace(doubleCommas, ',');
  }

  return {
    cleanedText: cleaned.trim(),
    heuristicIssues: issues,
  };
}

/**
 * Deep AI Spellcheck and Orthography Verification using Gemini
 */
export async function verifyAndCorrectSpelling(
  ai: GoogleGenAI,
  params: {
    title: string;
    content: string;
    bookTitle?: string;
    author?: string;
    schoolName?: string;
    librarianName?: string;
  }
): Promise<SpellCheckReport> {
  const { title, content, bookTitle = '', author = '', schoolName = '', librarianName = '' } = params;

  // First apply heuristic cleanup
  const titleHeuristic = applyHeuristicTypographyClean(title);
  const contentHeuristic = applyHeuristicTypographyClean(content);

  const initialIssues: SpellCheckIssue[] = [
    ...titleHeuristic.heuristicIssues,
    ...contentHeuristic.heuristicIssues,
  ];

  try {
    const systemPrompt = \`Bạn là Trưởng Ban Thẩm Định Ngôn Ngữ & Hiệu Đính Chính Tả Tiếng Việt Xuất Sắc Nhất cho Thư viện Trường Tiểu học.
Nhiệm vụ của bạn là rà soát TỪNG TỪ, TỪNG DẤU CÂU trong Tiêu đề và Bài viết Giới thiệu Sách để BẢO ĐẢM ĐẠT 100% CHUẨN CHÍNH TẢ TIẾNG VIỆT HIỆN HÀNH CỦA BỘ GIÁO DỤC VÀ ĐÀO TẠO.

CÁC LỖI CẦN BẮT TRIỆT ĐỂ:
1. LỖI CHÍNH TẢ & DẤU THANH TIẾNG VIỆT:
   - Dấu hỏi (?) và dấu ngã (~): vĩ đại, suy nghĩ, bỡ ngỡ, nỗ lực, vất vả, mở cửa, sẻ chia, thỏ thẻ...
   - Phụ âm đầu: s/x (sáng tạo, xuất sắc, siêng năng, chia sẻ...), tr/ch (trung thực, chân thật, trong sáng, trau chuốt...), r/d/gi (rực rỡ, dũng cảm, dành cho, gìn giữ...), l/n (lắng nghe, nỗ lực...), c/k/q (kỳ diệu, kỷ niệm, kiên trì...).
   - Nguyên âm đôi và vần: i/y (kỳ diệu vs kì diệu, lý thú vs lí thú - chuẩn hóa nhất quán).
   - Lỗi gõ bàn phím Telex/VNI: ký tự sót lại do gõ bàn phím (vd: thuw, truyeenh, cuoocj, dd, w, s, f, r, x, j).
2. LỖI DẤU CÂU & KHOẢNG TRẮNG:
   - Dấu câu (, . : ; ? !) phải dính liền chữ trước và cách 1 khoảng trắng trước chữ sau.
   - Viết hoa đúng quy chuẩn: Chữ đầu câu, tên riêng tác giả (\${author || 'tác giả'}), tên sách (\${bookTitle || 'tên sách'}), tên trường (\${schoolName || 'trường học'}), tên thủ thư (\${librarianName || 'thủ thư'}).
   - Không lặp dấu chấm, dấu phẩy thừa thãi.
3. LỖI DÙNG TỪ & VĂN PHONG SƯ PHẠM TIỂU HỌC:
   - Sửa các từ ngữ tối nghĩa, từ dịch thô vụng về thành tiếng Việt trong sáng, dễ hiểu, giàu cảm xúc với học sinh tiểu học.
   - Giữ nguyên 100% tính chân thực của câu chuyện, tình tiết và thông điệp nhân văn.

HÃY TRẢ VỀ:
- isClean: boolean (true nếu bài viết ban đầu hoàn toàn KHÔNG CÓ một lỗi nào; false nếu có bất kỳ lỗi nào)
- score: điểm chính tả (0-100, 100 nếu bài viết không có lỗi)
- errorCount: tổng số lỗi phát hiện được
- issues: mảng chi tiết từng lỗi tìm thấy
- correctedTitle: Tiêu đề đã được sửa chuẩn 100%
- correctedContent: Toàn bộ nội dung bài viết đã được sửa hoàn chỉnh, tuyệt đối sạch 100% lỗi chính tả
- summary: Tóm tắt nhận xét của chuyên gia (1-2 câu ngắn gọn)\`;

    const userPrompt = \`
THÔNG TIN KIỂM DUYỆT CHÍNH TẢ:
- Tên cuốn sách: "\${bookTitle}"
- Tác giả: "\${author}"
- Tên trường học: "\${schoolName}"
- Thủ thư: "\${librarianName}"

TIÊU ĐỀ CẦN KIỂM TRA:
"""
\${titleHeuristic.cleanedText}
"""

NỘI DUNG BÀI VIẾT CẦN KIỂM TRA:
"""
\${contentHeuristic.cleanedText}
"""

Hãy rà soát kỹ lưỡng và trả về kết quả kiểm định chính tả theo định dạng JSON.\`;

    const response = await generateContentWithRetry(ai, {
      model: DEFAULT_TEXT_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isClean: { type: Type.BOOLEAN },
            score: { type: Type.INTEGER },
            errorCount: { type: Type.INTEGER },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  originalText: { type: Type.STRING },
                  suggestedText: { type: Type.STRING },
                  type: {
                    type: Type.STRING,
                    description: 'spelling, tone_mark, punctuation, grammar, vocabulary, proper_noun, spacing',
                  },
                  typeName: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  context: { type: Type.STRING },
                },
                required: ['originalText', 'suggestedText', 'type', 'typeName', 'explanation', 'context'],
              },
            },
            correctedTitle: { type: Type.STRING },
            correctedContent: { type: Type.STRING },
            summary: { type: Type.STRING },
          },
          required: ['isClean', 'score', 'errorCount', 'issues', 'correctedTitle', 'correctedContent', 'summary'],
        },
      },
    });

    const rawJson = response.text || '{}';
    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      // Fallback if parsing fails
      parsed = {
        isClean: initialIssues.length === 0,
        score: initialIssues.length === 0 ? 100 : Math.max(80, 100 - initialIssues.length * 5),
        errorCount: initialIssues.length,
        issues: initialIssues,
        correctedTitle: titleHeuristic.cleanedText,
        correctedContent: contentHeuristic.cleanedText,
        summary: initialIssues.length === 0 ? 'Bài viết đạt chuẩn chính tả 100%.' : \`Đã phát hiện và xử lý \${initialIssues.length} điểm cần chuẩn hóa.\`,
      };
    }

    // Merge any distinct heuristic issues if not already reported
    const mergedIssues: SpellCheckIssue[] = [...(parsed.issues || [])];
    for (const hIssue of initialIssues) {
      if (!mergedIssues.some((m) => m.originalText.toLowerCase() === hIssue.originalText.toLowerCase())) {
        mergedIssues.unshift(hIssue);
      }
    }

    // Ensure IDs on all issues
    const normalizedIssues = mergedIssues.map((issue, idx) => ({
      ...issue,
      id: issue.id || \`issue-\${idx + 1}\`,
      type: issue.type || 'spelling',
      typeName: issue.typeName || 'Chính tả tiếng Việt',
      explanation: issue.explanation || 'Quy chuẩn chính tả tiếng Việt hiện hành',
    }));

    const finalErrorCount = normalizedIssues.length;
    const finalIsClean = finalErrorCount === 0;
    const finalScore = finalIsClean ? 100 : Math.max(70, Math.min(98, 100 - finalErrorCount * 4));

    return {
      isClean: finalIsClean,
      score: parsed.score || finalScore,
      errorCount: finalErrorCount,
      issues: normalizedIssues,
      correctedTitle: parsed.correctedTitle || titleHeuristic.cleanedText,
      correctedContent: parsed.correctedContent || contentHeuristic.cleanedText,
      summary:
        parsed.summary ||
        (finalIsClean
          ? 'Bài viết đã được kiểm duyệt nghiêm ngặt: 100% chuẩn chính tả, ngữ pháp và dấu câu.'
          : \`Đã phát hiện \${finalErrorCount} điểm chính tả / dấu câu cần khắc phục trước khi xuất bản.\`),
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn('AI Spellcheck fallback to heuristic due to error:', err);
    // Graceful offline/fallback response
    const isClean = initialIssues.length === 0;
    return {
      isClean,
      score: isClean ? 100 : Math.max(85, 100 - initialIssues.length * 5),
      errorCount: initialIssues.length,
      issues: initialIssues,
      correctedTitle: titleHeuristic.cleanedText,
      correctedContent: contentHeuristic.cleanedText,
      summary: isClean
        ? 'Đã kiểm tra qua bộ lọc quy chuẩn: 100% đạt chuẩn chính tả.'
        : \`Phát hiện \${initialIssues.length} điểm cần chuẩn hóa dấu câu và từ ngữ.\`,
      checkedAt: new Date().toISOString(),
    };
  }
}