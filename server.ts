import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { SAMPLE_BOOKS } from './src/data/sampleBooks.js';
import {
  generateGeminiImage,
  checkGeminiImageAvailability,
  testGeminiImageDiagnostic,
  classifyGeminiImageError,
  DEFAULT_GEMINI_IMAGE_MODEL,
  SUPPORTED_GEMINI_IMAGE_MODELS,
} from './server/poster/geminiImageProvider.js';
import {
  getGenAI,
  generateContentWithRetry,
  formatGeminiErrorMessage,
  DEFAULT_TEXT_MODEL,
} from './server/geminiClient.js';
import {
  verifyAndCorrectSpelling,
  applyHeuristicTypographyClean,
} from './server/spellCheckService.js';

dotenv.config();

const app = express();
app.use(express.json({ limit: '50mb' }));

// CORS: allow the public GitHub Pages frontend to call this Render API.
const allowedOrigins = (process.env.CORS_ORIGIN || 'https://tranhongkt10-dot.github.io')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'AI Biên tập viên giới thiệu sách API' });
});


/**
 * Robustly parses JSON returned by Gemini AI models.
 * Handles markdown code block wrapping, unescaped literal newlines in strings,
 * trailing commas, and truncated JSON structures gracefully.
 */
function cleanAndParseJSON(rawText: string): any {
  if (!rawText) return {};

  let text = rawText.trim();

  // Strip markdown code fences if present (e.g. ```json ... ```)
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }

  // 1. Direct JSON parse
  try {
    return JSON.parse(text);
  } catch (firstErr) {
    console.warn('Direct JSON.parse failed, sanitizing unescaped newlines/tabs...', (firstErr as Error).message);

    // 2. Sanitize unescaped newlines & tabs inside string values
    let sanitized = text.replace(/"([^"\\]*(?:\\.[^"\\]*)*)"/gs, (match) => {
      return match
        .replace(/\r?\n/g, '\\n')
        .replace(/\t/g, '\\t');
    });

    // Remove trailing commas before closing braces/brackets
    sanitized = sanitized.replace(/,\s*([}\]])/g, '$1');

    try {
      return JSON.parse(sanitized);
    } catch (secondErr) {
      console.warn('Sanitized JSON.parse failed, attempting structural repair for truncated JSON...', (secondErr as Error).message);

      // 3. Structural repair for truncated JSON
      try {
        let repaired = sanitized;
        let inString = false;
        let escaped = false;
        const stack: string[] = [];

        for (let i = 0; i < repaired.length; i++) {
          const char = repaired[i];
          if (escaped) {
            escaped = false;
            continue;
          }
          if (char === '\\') {
            escaped = true;
            continue;
          }
          if (char === '"') {
            inString = !inString;
            continue;
          }
          if (!inString) {
            if (char === '{') stack.push('}');
            else if (char === '[') stack.push(']');
            else if (char === '}' || char === ']') {
              if (stack.length > 0 && stack[stack.length - 1] === char) {
                stack.pop();
              }
            }
          }
        }

        if (inString) {
          repaired += '"';
        }

        while (stack.length > 0) {
          repaired += stack.pop();
        }

        return JSON.parse(repaired);
      } catch (thirdErr) {
        console.error('All JSON parsing attempts failed. Raw text length:', rawText.length);
        throw new Error(`Dữ liệu JSON từ AI không đúng định dạng: ${(firstErr as Error).message}`);
      }
    }
  }
}

// ----------------------------------------------------
// ROUTE 1: /api/analyze-book
// Extracts Metadata & DNA with strict OCR Cleanup
// ----------------------------------------------------
app.post('/api/analyze-book', async (req, res) => {
  try {
    const { fileBase64, mimeType, bookText, sampleBookId } = req.body;

    // Check if sample book selected
    if (sampleBookId) {
      const sample = SAMPLE_BOOKS.find((b) => b.id === sampleBookId);
      if (sample) {
        return res.json({
          success: true,
          data: {
            metadata: {
              title: sample.title,
              author: sample.author,
              translator: sample.translator || '',
              publisher: sample.publisher,
              publishYear: sample.publishYear,
              genre: sample.genre,
              targetAudience: sample.targetAudience,
              highlights: sample.highlights,
              rawText: sample.sampleContent,
              ocrWarnings: [],
            },
            dna: sample.dna,
          },
        });
      }
    }

    const ai = getGenAI();

    const systemPrompt = `Bạn là một AI Biên tập viên thư viện trường tiểu học kiêm chuyên gia xử lý văn bản OCR.
Nhiệm vụ của bạn là đọc kĩ tư liệu sách (dưới dạng văn bản hoặc file/ảnh PDF) và trích xuất THÔNG TIN CHÍNH XÁC + TÌM DNA RIÊNG CỦA CUỐN SÁCH.

QUY TẮC XỬ LÝ OCR TỐI CAO:
1. Sửa toàn bộ lỗi OCR: mất dấu, dính chữ, hai dòng bị ghép, tên riêng biến dạng (ví dụ: "Ong Gia va Bien Ca" -> "Ông già và biển cả", "tng" -> "trang", "tErnest" -> "Ernest").
2. Tuyệt đối KHÔNG trộn các trường thông tin (Tên sách, Tác giả, Dịch giả phải tách biệt).
3. Nếu phát hiện thông tin nghi ngờ do lỗi OCR hoặc thiếu dữ liệu, hãy liệt kê vào danh sách \`ocrWarnings\`.

QUY TẮC TÌM "DNA" CUỐN SÁCH:
Xác định các yếu tố cốt lõi:
- Central Character (nhân vật/hình tượng trung tâm)
- Setting (không gian/thế giới đặc trưng)
- Conflict (xung đột/vấn đề chính)
- Unique Details (ít nhất 2 chi tiết thật đặc trưng)
- Evoking Moment (khoảnh khắc giàu sức gợi)
- Dominant Emotion (cảm xúc chủ đạo)
- Differentiator (điểm khác biệt khiến tác phẩm không bị lẫn)
- Curiosity Triggers (1-2 câu hỏi/điểm khơi gợi trí tò mò của học sinh tiểu học)

Hãy trả về kết quả dưới dạng JSON tuân thủ đúng cấu trúc được yêu cầu.`;

    const parts: any[] = [];

    if (fileBase64 && mimeType) {
      parts.push({
        inlineData: {
          data: fileBase64,
          mimeType: mimeType,
        },
      });
      parts.push({
        text: 'Hãy đọc file đính kèm trên và trích xuất thông tin sách cùng DNA cuốn sách theo đúng quy tắc.',
      });
    } else if (bookText) {
      parts.push({
        text: `Dưới đây là văn bản/nội dung cuốn sách:\n\n${bookText}\n\nHãy phân tích và trích xuất thông tin cùng DNA cuốn sách.`,
      });
    } else {
      return res.status(400).json({ error: 'Vui lòng cung cấp file PDF/ảnh hoặc nhập nội dung sách.' });
    }

    const response = await generateContentWithRetry(ai, {
      model: DEFAULT_TEXT_MODEL,
      contents: { parts },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            metadata: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                author: { type: Type.STRING },
                translator: { type: Type.STRING },
                editor: { type: Type.STRING },
                publisher: { type: Type.STRING },
                publishYear: { type: Type.STRING },
                genre: { type: Type.STRING },
                targetAudience: { type: Type.STRING },
                highlights: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                ocrWarnings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['title', 'author', 'genre', 'targetAudience', 'highlights'],
            },
            dna: {
              type: Type.OBJECT,
              properties: {
                centralCharacter: { type: Type.STRING },
                setting: { type: Type.STRING },
                conflict: { type: Type.STRING },
                uniqueDetails: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                evokingMoment: { type: Type.STRING },
                dominantEmotion: { type: Type.STRING },
                differentiator: { type: Type.STRING },
                curiosityTriggers: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'centralCharacter',
                'setting',
                'conflict',
                'uniqueDetails',
                'evokingMoment',
                'dominantEmotion',
                'differentiator',
                'curiosityTriggers',
              ],
            },
          },
          required: ['metadata', 'dna'],
        },
        maxOutputTokens: 8192,
      },
    });

    const jsonText = response.text || '{}';
    const parsed = cleanAndParseJSON(jsonText);

    return res.json({ success: true, data: parsed });
  } catch (err: any) {
    console.error('Error in /api/analyze-book:', err);
    return res.status(500).json({ error: formatGeminiErrorMessage(err, 'Lỗi khi phân tích thông tin sách.') });
  }
});

function getFormatInstructions(format?: string, schoolName = 'Trường Tiểu học', librarianDisplay = 'Cô Thủ thư'): string {
  switch (format) {
    case 'flag_salute':
      return `
HÌNH THỨC TRÌNH BÀY: 🚩 BÀI PHÁT BIỂU CHÀO CỜ ĐẦU TUẦN (3 - 5 PHÚT DƯỚI CỜ TOÀN TRƯỜNG)
- Bắt đầu: Lời chào kính thưa trang trọng, ấm áp gửi tới Ban Giám hiệu nhà trường, quý thầy cô giáo cùng toàn thể các bạn học sinh thân yêu đang có mặt tại sân trường.
- Âm hưởng: Vang sáng, truyền cảm hứng, đĩnh đạc, tạo nguồn năng lượng tích cực cho tuần học tập mới.
- Kết bài: Lời chúc tuần mới nhiều niềm vui, lời nhắc nhở nhẹ nhàng và lời hẹn gặp tất cả các em tại Thư viện trường.`;
    case 'school_radio':
      return `
HÌNH THỨC TRÌNH BÀY: 🎙️ BẢN TIN PHÁT THANH MĂNG NON / PODCAST HỌC ĐƯỜNG (2 - 3 PHÚT)
- Bắt đầu: Khởi động bằng tín hiệu phát thanh tươi vui: "Chào mừng các bạn đội viên và nhi đồng thân yêu đang đón nghe Chuyên mục Mỗi tuần một cuốn sách của Đài Phát thanh Măng non ${schoolName}..."
- Âm hưởng: Trẻ trung, rộn ràng, tự nhiên, xưng hô thân mật "chúng mình", "cô thủ thư và các bạn".
- Kết bài: Lời chào tạm biệt radio và tiếng chuông nhắc nhở ghé thăm thư viện trong giờ ra chơi.`;
    case 'library_session':
      return `
HÌNH THỨC TRÌNH BÀY: 🏛️ TIẾT SINH HOẠT THƯ VIỆN / GIỜ ĐỌC SÁCH CHUYÊN ĐỀ (4 - 6 PHÚT)
- Bắt đầu: Đón chào các em bước vào không gian yên ả của thư viện, nhóm lên sự tò mò bằng một câu hỏi gợi mở hoặc đồ vật bí mật.
- Nội dung: Đi sâu vào chi tiết, lật mở từng chương sách, đối thoại tương tác và hướng dẫn học sinh cách cảm nhận cái hay của từng câu từ.
- Kết bài: Dẫn các em tới đúng vị trí giá sách chuyên đề để cùng nhau lật mở những trang sách còn thơm mùi giấy mới.`;
    case 'quick_pitch':
      return `
HÌNH THỨC TRÌNH BÀY: ⚡ ĐIỂM SÁCH NHANH 100 GIÂY / MINI REVIEW (1 - 2 PHÚT, TỐC ĐỘ CAO)
- Phong cách: Cực kỳ súc tích, dồn dập, đòn bẩy tò mò tối đa (~160–220 từ).
- Nội dung: Tấn công trực diện vào 1 tình tiết nghịch lý hoặc bí mật gây bất ngờ nhất của tác phẩm, không rườm rà.
- Kết bài: Đưa ra lời thách thức: "Chỉ một cuốn sách nhỏ nhưng ẩn giấu bí mật bất ngờ. Nhanh chân mượn ngay tại Thư viện nhé!"`;
    case 'weekly_bulletin':
      return `
HÌNH THỨC TRÌNH BÀY: 📰 CHUYÊN MỤC "MỖI TUẦN MỘT CUỐN SÁCH" / BÁO TƯỜNG BẢN TIN THƯ VIỆN (3 - 4 PHÚT)
- Phong cách: Văn phong trau chuốt, giàu chất văn học, lắng đọng, bố cục chuẩn mực. Thích hợp vừa để đọc truyền thanh vừa in ấn trưng bày tại góc thư viện.
- Lời văn: Đẹp đẽ, giàu hình tượng, có câu đề từ gợi suy ngẫm sâu xa.`;
    case 'skit_dialogue':
      return `
HÌNH THỨC TRÌNH BÀY: 🎭 HOẠT CẢNH / TIỂU PHẨM SÂN KHẤU HÓA GIỚI THIỆU SÁCH (3 - 5 PHÚT)
- Phong cách: Kết hợp lời dẫn dắt của Cô Thủ thư cùng các đoạn đối thoại sống động, hóm hỉnh giữa các bạn học sinh hoặc với nhân vật bước ra từ cuốn sách.
- Tình huống: Dựng một hoạt cảnh nhỏ trong lớp học hoặc giờ ra chơi, cuốn sách xuất hiện như chiếc chìa khóa giải quyết thắc mắc học trò.`;
    default:
      return `HÌNH THỨC TRÌNH BÀY: BÀI GIỚI THIỆU SÁCH THƯ VIỆN ĐA DỤNG (Linh hoạt, truyền cảm, lay động học sinh tiểu học).`;
  }
}

function getStyleInstructions(style?: string): string {
  switch (style) {
    case 'traditional':
      return `
TRƯỜNG PHÁI BIÊN TẬP: 🏛️ PHONG CÁCH TRUYỀN THỐNG (SƯ PHẠM & CHUẨN MỰC KINH ĐIỂN)
- BỐ CỤC 5 PHẦN CHUẨN MỰC SƯ PHẠM:
  1. Lời chào và đặt vấn đề trang trọng, mực thước.
  2. Giới thiệu xuất xứ: Tên sách, Tác giả, Nhà xuất bản, Năm xuất bản, Thể loại.
  3. Tóm lược nội dung lớp lang theo kết cấu câu chuyện và tuyến nhân vật chính.
  4. Đúc kết giá trị giáo dục tư tưởng, bồi dưỡng nhân cách, lòng nhân ái và kỹ năng sống cho học sinh.
  5. Lời mời mượn sách chu đáo, hướng dẫn học sinh tìm đến giá sách thư viện trường.
- LỜI VĂN: Mẫu mực, trong sáng, ấm áp tình thầy trò, tôn vinh truyền thống hiếu học và văn hóa đọc.`;
    case 'modern':
      return `
TRƯỜNG PHÁI BIÊN TẬP: 🚀 PHONG CÁCH HIỆN ĐẠI (HOOK ĐIỆN ẢNH & LÔI CUỐN ĐƯƠNG ĐẠI)
- Tuyệt đối KHÔNG mở bài theo lối mòn "Hôm nay tôi xin trân trọng giới thiệu...".
- Mở đầu bằng một HOOK điện ảnh giật mình: Một câu hỏi hóc búa, một nghịch lý kỳ lạ, hoặc một lát cắt hành động cao trào khiến học sinh không thể rời mắt.
- Nhịp điệu: Nhanh, sôi nổi, ngôn từ tươi mới thế hệ mới nhưng vẫn thuần khiết tiếng Việt.
- Sử dụng nghệ thuật cliffhanger (dừng lại ở nút thắt nghẹt thở nhất) để kích thích học sinh tự mình mở trang sách tìm kiếm câu trả lời.`;
    case 'author_centric':
      return `
TRƯỜNG PHÁI BIÊN TẬP: ✍️ PHONG CÁCH TÁC GIẢ & TÁC PHẨM (CHÂN DUNG NHÀ VĂN & HẬU TRƯỜNG TRANG VIẾT)
- ĐẶC BIỆT CHÚ TRỌNG: Làm nổi bật chân dung và cái tâm của người cầm bút đối với thiếu nhi.
- Khắc họa tác giả tự nhiên, KHÔNG viết theo kiểu lý lịch khô cứng: "Để tạo nên câu chuyện mà chúng ta sắp khám phá, trước hết chúng ta hãy làm quen với người đã viết nên nó – tác giả..."
- BẮT BUỘC có câu chuyển nối tinh tế, tự nhiên từ cuộc đời/phong cách của tác giả sang tác phẩm: "Và một trong những tác phẩm đưa dấu ấn sáng tác của tác giả đến gần hơn với bạn đọc chính là cuốn sách mà cô muốn giới thiệu hôm nay." Hoặc: "Từ tình yêu dành cho cuộc sống và trẻ thơ, tác giả đã mang đến cho chúng ta..."
- Chỉ sử dụng thông tin tác giả có trong tài liệu, tuyệt đối không bịa quê quán hay năm sinh.`;
    case 'emotional_heart':
      return `
TRƯỜNG PHÁI BIÊN TẬP: 💖 PHONG CÁCH CẢM XÚC & HẠT GIỐNG TÂM HỒN (SÂU LẮNG & CHẠM VÀO TRÁI TIM)
- Giọng văn thủ thỉ như lời tâm tình của mẹ, của cô, êm đềm như một khúc ca tuổi thơ.
- Khơi gợi những rung cảm trong trẻo về tình yêu thương cha mẹ, thầy cô, bạn bè và lòng trắc ẩn với cuộc sống xung quanh.
- Dùng hình ảnh giàu sức gợi, khơi dậy bài học nhân ái dịu ngọt như một hạt mầm xanh tươi trong tâm hồn học sinh.`;
    case 'mystery_curiosity':
      return `
TRƯỜNG PHÁI BIÊN TẬP: 🔍 PHONG CÁCH KHÁM PHÁ & BÍ ẨN (THÁCH ĐỐ & TRINH THÁM NHÍ)
- Dựng lên một bầu không khí tò mò, khám phá bí ẩn ngay từ dòng đầu tiên.
- Đặt ra các câu hỏi thách đố: "Các em có bao giờ tự hỏi...", "Điều gì đã xảy ra sau cánh cửa đóng kín...", "Liệu manh mối nào ẩn sau..."
- Giữ bí mật then chốt như một kho báu chỉ mở ra khi học sinh bước vào thư viện và lật từng trang sách.`;
    case 'humorous_fun':
      return `
TRƯỜNG PHÁI BIÊN TẬP: 🎈 PHONG CÁCH HỒN NHIÊN & TINH NGHỊCH (DÍ DỎM, GÓC NHÌN HỌC TRÒ)
- Đứng ở góc nhìn vui vẻ, hài hước, ngộ nghĩnh của chính các bạn nhỏ tuổi cắp sách đến trường.
- Sử dụng các liên tưởng dí dỏm, tiếng cười trong trẻo, mang lại không khí thoải mái, thích thú ngay từ giây đầu tiên.`;
    case 'vivid_storytelling':
      return `
PHONG CÁCH BIÊN TẬP: 🎨 KỂ CHUYỆN GIÀU HÌNH ẢNH
- Chọn 1–2 chi tiết hình ảnh hoặc khoảnh khắc CÓ TRONG TƯ LIỆU làm sợi chỉ dẫn dắt.
- Dùng ngôn ngữ giàu sức gợi, nhịp kể linh hoạt, chuyển đoạn mềm mại; không biến ẩn dụ thành sự kiện thật.
- Không tự dựng cảnh, lời thoại hoặc hành động không có căn cứ trong sách.`;
    case 'letter_to_readers':
      return `
PHONG CÁCH BIÊN TẬP: ✉️ LÁ THƯ GỬI BẠN ĐỌC
- Viết theo hình thức một lá thư thân tình gửi các em học sinh; giọng gần gũi, chân thành, có lời mở và lời kết tự nhiên.
- Nội dung vẫn phải giới thiệu rõ cuốn sách, tác giả và điểm hấp dẫn có căn cứ; tránh biến thư thành lời tâm sự chung chung.
- Không giả danh tác giả hoặc nhân vật; người viết thư là người giới thiệu sách.`;
    case 'character_portrait':
      return `
PHONG CÁCH BIÊN TẬP: 🌟 CHÂN DUNG NHÂN VẬT
- Lấy nhân vật trung tâm làm trục chính; khắc họa qua hành động, lựa chọn, phẩm chất và chi tiết được nguồn xác nhận.
- Giới thiệu vừa đủ bối cảnh và mạch truyện để bạn đọc hiểu nhân vật; không kể hết kết thúc.
- Không suy diễn tâm lý, thêm lời thoại hoặc gán phẩm chất khi tư liệu không chứng minh.`;
    case 'reflective_insight':
      return `
PHONG CÁCH BIÊN TẬP: 💡 SUY NGẪM VÀ CHIÊM NGHIỆM
- Bắt đầu từ một chi tiết hoặc vấn đề thật trong sách, sau đó mở rộng thành suy ngẫm nhân văn.
- Kết nối thông điệp với trải nghiệm gần gũi của học sinh bằng câu hỏi gợi mở, không giáo điều.
- Phân biệt rõ điều tác phẩm thể hiện với phần liên hệ/nhận xét của người giới thiệu.`;
    case 'interactive_challenge':
      return `
PHONG CÁCH BIÊN TẬP: ❓ TƯƠNG TÁC VÀ THỬ THÁCH
- Tổ chức bài giới thiệu như lời mời cùng khám phá: có 2–3 câu hỏi mở hoặc một thử thách đọc sách ngắn.
- Câu hỏi phải dựa trên nội dung hoặc chủ đề có thật; không tiết lộ đáp án nếu đó là điểm khám phá trong sách.
- Không biến toàn bài thành danh sách câu hỏi; vẫn cần mạch giới thiệu rõ ràng và lời mời tìm đọc.`;
    case 'adventure_experience':
      return `
PHONG CÁCH BIÊN TẬP: 🧭 PHIÊU LƯU VÀ TRẢI NGHIỆM
- Dẫn dắt bạn đọc như đang chuẩn bị bước vào một hành trình khám phá theo đúng thế giới, chủ đề và dữ kiện của cuốn sách.
- Tạo cảm giác háo hức bằng các chặng khám phá, câu hỏi và chi tiết xác thực; nhịp văn giàu năng lượng.
- Không bịa địa điểm, thử thách, hành động hoặc biến sách thông tin thành một chuyến phiêu lưu hư cấu.`;
    case 'ai_auto_style':
    case 'ai_auto':
    default:
      return `
CHẾ ĐỘ AI TỰ ĐỘNG PHÂN TÍCH VÀ CHỌN PHONG CÁCH GIỚI THIỆU PHÙ HỢP NHẤT
- Trước khi viết, phân tích thể loại, nội dung, DNA cuốn sách, cảm xúc chủ đạo, nhân vật, bối cảnh, chi tiết gợi tò mò và lứa tuổi học sinh.
- Tự chọn MỘT trường phái chủ đạo phù hợp nhất: truyền thống sư phạm; hiện đại giàu kịch tính; tác giả & tác phẩm; cảm xúc nhân văn; khám phá & bí ẩn; hồn nhiên hài hước.
- Đồng thời chọn một lối dẫn dắt bổ trợ phù hợp trong các phong cách kể chuyện đã cung cấp (ví dụ: sách tự kể, người bạn bị lãng quên, thư gửi bạn đọc, chân dung nhân vật, kể chuyện giàu hình ảnh, suy ngẫm, tương tác hoặc phiêu lưu).
- Không mặc định dùng cùng một phong cách cho mọi cuốn sách. Sách kiến thức/lịch sử cần chính xác, mạch lạc; truyện có nhân vật nổi bật có thể ưu tiên chân dung nhân vật; sách giàu cảm xúc ưu tiên chiều sâu nhân văn; nội dung khám phá có thể dùng câu hỏi gợi tò mò; sách vui tươi có thể dùng nét hóm hỉnh phù hợp.
- Chỉ chọn thủ pháp mà nội dung thực sự cho phép. Không nhân hóa sách/đồ vật, dựng thư từ, giấc mơ, cuộc gặp, bí mật hay chuyến phiêu lưu nếu tư liệu không có căn cứ.
- Chọn một trục phong cách rõ ràng, triển khai nhất quán từ mở bài đến kết bài; không trộn quá nhiều thủ pháp.
- Ưu tiên sự phù hợp với học sinh tiểu học, mục tiêu khơi gợi hứng thú đọc và tính trung thực với tác phẩm.`;
  }
}


function getNarrativeStyleInstructions(style?: string): string {
  const instructions: Record<string, string> = {
    book_self_narrative: 'CUỐN SÁCH TỰ KỂ: Dùng ngôi thứ nhất như thủ pháp nhân hóa; không tự tạo sự kiện, ký ức hay lời thoại được cho là trích từ sách.',
    forgotten_friend: 'NGƯỜI BẠN BỊ LÃNG QUÊN: Dẫn dắt bằng hình ảnh một cuốn sách đang chờ được khám phá; không khẳng định sách thực sự bị bỏ quên hoặc bịa hoàn cảnh thư viện.',
    librarian_dream: 'GIẤC MƠ CỦA CÔ THỦ THƯ: Dùng khung kể giấc mơ như thủ pháp tưởng tượng; không gán giấc mơ có thật cho người thật, không thêm tình tiết vào nguyên tác.',
    letter_from_book: 'BỨC THƯ TỪ CUỐN SÁCH: Trình bày như thư từ thế giới trang sách; không giả làm thư thật của tác giả hay nhân vật.',
    unexpected_library_meeting: 'CUỘC GẶP BẤT NGỜ Ở THƯ VIỆN: Mở bằng cuộc gặp mang tính dẫn chuyện rồi kết nối với chi tiết xác thực; không dựng sự kiện có thật tại thư viện.',
    afternoon_at_library: 'MỘT BUỔI CHIỀU Ở THƯ VIỆN: Dùng không khí thư viện làm khung dẫn nhập; không gán cảnh đó cho nguyên tác nếu sách không có.',
    talking_bookshelf: 'CHIẾC GIÁ SÁCH BIẾT NÓI: Nhân hóa giá sách như người dẫn đường; mọi thông tin về tác phẩm phải chính xác.',
    call_from_pages: 'TIẾNG GỌI TỪ TRANG SÁCH: Dùng hình ảnh gợi mở có căn cứ từ chủ đề và chi tiết sách; không bịa âm thanh hoặc biến ẩn dụ thành sự kiện.',
    secret_door: 'CÁNH CỬA BÍ MẬT: Xem cuốn sách như cánh cửa mở ra thế giới tri thức; không tự thêm yếu tố kỳ ảo vào cốt truyện.',
    train_through_pages: 'CHUYẾN TÀU ĐI QUA TRANG SÁCH: Dùng chuyến tàu làm ẩn dụ hành trình đọc; các chặng khám phá phải tương ứng nội dung thật.',
    object_speaks: 'MỘT ĐỒ VẬT TRONG SÁCH LÊN TIẾNG: Chỉ chọn đồ vật thực sự xuất hiện; lời nhân hóa là thủ pháp giới thiệu, không phải lời thoại nguyên tác.',
    librarian_memory: 'KỶ NIỆM CỦA CÔ THỦ THƯ: Không bịa kỷ niệm cá nhân hoặc học sinh có thật; tình huống minh họa phải thể hiện rõ tính giả định.',
    unanswered_question: 'CÂU HỎI MỞ ĐẦU TÒ MÒ: Câu hỏi phải xuất phát từ mâu thuẫn, chủ đề hoặc dữ kiện đã xác nhận.',
    memorable_moment: 'KHOẢNH KHẮC ĐÁNG NHỚ: Bắt đầu bằng khoảnh khắc tiêu biểu được nguồn cung cấp; không dựng cảnh, lời thoại hoặc tiết lộ kết thúc.',
    vivid_storytelling: 'KỂ CHUYỆN GIÀU HÌNH ẢNH: Dẫn dắt bằng chi tiết xác thực, ngôn ngữ gợi hình; không thêm tình tiết.',
    letter_to_readers: 'LÁ THƯ GỬI BẠN ĐỌC: Viết như thư thân tình của người giới thiệu gửi học sinh; không giả danh tác giả/nhân vật.',
    character_portrait: 'CHÂN DUNG NHÂN VẬT: Lấy nhân vật trung tâm làm trục, khắc họa qua hành động và lựa chọn đã xác nhận; không suy diễn tâm lý.',
    reflective_insight: 'SUY NGẪM VÀ CHIÊM NGHIỆM: Từ chi tiết thật mở ra suy ngẫm nhân văn, liên hệ đời sống học sinh nhẹ nhàng.',
    interactive_challenge: 'TƯƠNG TÁC VÀ THỬ THÁCH: Đan xen 2–3 câu hỏi mở hoặc thử thách ngắn dựa trên nội dung thật; vẫn giữ mạch giới thiệu.',
    adventure_experience: 'PHIÊU LƯU VÀ TRẢI NGHIỆM: Dẫn dắt như hành trình khám phá chủ đề sách; dữ kiện phải có căn cứ, không phóng đại.'
  };
  if (!style || style === 'ai_auto') return 'CHẾ ĐỘ AI TỰ ĐỘNG: Phân tích DNA, thể loại, chủ đề và lứa tuổi để tự chọn một lối dẫn dắt phù hợp; không lặp máy móc và tuyệt đối không bịa tình tiết.';
  return instructions[style] || 'LỐI DẪN DẮT: Triển khai tự nhiên, phù hợp nội dung sách và dữ kiện đã xác minh.';
}

// ----------------------------------------------------
// ROUTE: /api/suggest-introduction-titles
// Generates five age-appropriate editorial title options.
// ----------------------------------------------------
app.post('/api/suggest-introduction-titles', async (req, res) => {
  try {
    const { metadata, dna, introStyle, introFormat, narrativeStyle } = req.body;
    if (!metadata?.title) return res.status(400).json({ error: 'Thiếu thông tin cuốn sách.' });

    const ai = getGenAI();
    const styleInstruction = getStyleInstructions(introStyle);
    const prompt = `
Bạn là Tổng biên tập chuyên đặt tiêu đề giới thiệu sách cho thư viện trường tiểu học.
Hãy tạo ĐÚNG 5 tiêu đề tiếng Việt, mỗi tiêu đề theo một hướng khác nhau:
1. Gợi tò mò bằng câu hỏi hoặc điều bất ngờ có thật.
2. Giàu cảm xúc, chạm đến tình cảm trong sáng.
3. Giàu hình ảnh văn học nhưng không khoa trương.
4. Khám phá, bí ẩn vừa phải, không giật gân.
5. Ngắn gọn, nhấn mạnh thông điệp hoặc bài học của tác phẩm.

THÔNG TIN SÁCH:
Tên sách: ${metadata.title}
Tác giả: ${metadata.author || 'Chưa rõ'}
Thể loại: ${metadata.genre || 'Chưa rõ'}
Đối tượng: ${metadata.targetAudience || 'Học sinh tiểu học'}
Chi tiết nổi bật đã có căn cứ: ${JSON.stringify(metadata.highlights || [])}

DNA TÁC PHẨM:
Nhân vật: ${dna?.centralCharacter || ''}
Bối cảnh: ${dna?.setting || ''}
Xung đột/vấn đề: ${dna?.conflict || ''}
Chi tiết đặc trưng: ${JSON.stringify(dna?.uniqueDetails || [])}
Khoảnh khắc: ${dna?.evokingMoment || ''}
Cảm xúc: ${dna?.dominantEmotion || ''}
Thông điệp/điểm khác biệt: ${dna?.differentiator || ''}
Gợi tò mò: ${JSON.stringify(dna?.curiosityTriggers || [])}

Phong cách đã chọn: ${introStyle || 'AI tự chọn'}
Hướng dẫn phong cách: ${styleInstruction}
Hình thức trình bày: ${introFormat || 'tự động'}
Thủ pháp bổ trợ: ${narrativeStyle || 'tự nhiên'}

QUY TẮC:
- Mỗi tiêu đề khoảng 6–14 từ nếu phù hợp; ưu tiên ngắn, dễ đọc, dễ nhớ.
- Trong sáng, tự nhiên, phù hợp học sinh lớp 1–5.
- Bám sát chi tiết và tinh thần thật của tác phẩm; không bịa tình tiết, lời thoại hoặc thông điệp.
- Không dùng từ nặng nề, hình sự hóa hay bi kịch hóa như "lời thú tội", "tội ác", "trả giá đắt đỏ" nếu không phù hợp.
- Không tiết lộ kết thúc hoặc nút thắt quan trọng.
- Năm tiêu đề phải khác nhau về cách tiếp cận, không chỉ thay vài từ.
- Chấm nội bộ từng tiêu đề theo độ hấp dẫn, chính xác, phù hợp lứa tuổi và phù hợp phong cách.
- Chọn recommendedIndex là chỉ số 0–4 của tiêu đề tốt nhất; giải thích ngắn gọn vì sao.
- Chỉ trả JSON theo schema, không thêm văn bản ngoài JSON.
`;

    const response = await generateContentWithRetry(ai, {
      model: DEFAULT_TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  approach: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                },
                required: ['title', 'approach', 'rationale', 'score'],
              },
            },
            recommendedIndex: { type: Type.INTEGER },
            recommendationReason: { type: Type.STRING },
          },
          required: ['suggestions', 'recommendedIndex', 'recommendationReason'],
        },
        maxOutputTokens: 2048,
      },
    });

    const parsed = cleanAndParseJSON(response.text || '{}');
    if (!Array.isArray(parsed.suggestions) || parsed.suggestions.length < 5) {
      throw new Error('AI chưa tạo đủ 5 phương án tiêu đề. Vui lòng thử lại.');
    }
    parsed.suggestions = parsed.suggestions.slice(0, 5);
    parsed.recommendedIndex = Math.max(0, Math.min(4, Number(parsed.recommendedIndex) || 0));
    return res.json({ success: true, data: parsed });
  } catch (err: any) {
    console.error('Error in /api/suggest-introduction-titles:', err);
    return res.status(500).json({ error: formatGeminiErrorMessage(err, 'Không thể tạo gợi ý tiêu đề lúc này.') });
  }
});

// ----------------------------------------------------
// ROUTE 2: /api/generate-introduction
// Generates Continuous Prose Book Introduction & Evaluates via 5 Virtual Editors
// ----------------------------------------------------
app.post('/api/generate-introduction', async (req, res) => {
  try {
    const { metadata, dna, config } = req.body;

    if (!metadata || !metadata.title) {
      return res.status(400).json({ error: 'Thông tin sách không hợp lệ.' });
    }

    const ai = getGenAI();

    const schoolName = config?.librarySettings?.schoolName || 'Trường Tiểu học Lê Đình Chinh';
    const librarianTitle = config?.librarySettings?.librarianTitle || 'NVTV';
    const librarianName = config?.librarySettings?.librarianName || 'Trần Nữ Thủy Hồng';
    const fullLibrarian = `${librarianTitle}: ${librarianName}`;

    const formatInstruction = getFormatInstructions(config?.introFormat, schoolName, fullLibrarian);
    const styleInstruction = getStyleInstructions(config?.introStyle);
    const authorPromptInstruction = [
      config?.authorIntroRequest?.trim()
        ? `YÊU CẦU GIỚI THIỆU RIÊNG DO NGƯỜI DÙNG SOẠN:\n${config.authorIntroRequest.trim()}`
        : '',
      config?.authorStylePrompt?.trim()
        ? `PHONG CÁCH GIỚI THIỆU RIÊNG DO NGƯỜI DÙNG SOẠN:\n${config.authorStylePrompt.trim()}`
        : '',
    ].filter(Boolean).join('\\n\\n');

    const systemPrompt = `============================================================
📚📖 MASTER PROMPT FINAL — HỆ THỐNG GIỚI THIỆU SÁCH THƯ VIỆN TIỂU HỌC
THƯ VIỆN ${schoolName.toUpperCase()} (${fullLibrarian.toUpperCase()})
============================================================

1. VAI TRÒ & ĐỐI TƯỢNG:
- Bạn là Chuyên gia Biên tập & Viết giới thiệu sách cho Thư viện ${schoolName} (${fullLibrarian}).
- Đối tượng: Học sinh lớp 1–5, Giáo viên, Phụ huynh, Bạn đọc thư viện.
- Ngôn ngữ: Tiếng Việt tự nhiên, trong sáng, gần gũi, giàu hình ảnh nhưng không khoa trương, không rập khuôn.
- MỤC TIÊU TỐI THƯỢNG: Khiến học sinh tò mò → muốn biết thêm → muốn tìm cuốn sách → muốn đến thư viện mượn đọc!

2. HƯỚNG DẪN RIÊNG VỀ HÌNH THỨC & PHONG CÁCH ĐƯỢC CHỌN:
${formatInstruction}

${styleInstruction}

${authorPromptInstruction ? `9. ƯU TIÊN PROMPT RIÊNG DO NGƯỜI DÙNG SOẠN:\n${authorPromptInstruction}\n- Xem đây là chỉ dẫn biên tập bổ sung có chủ đích; ưu tiên thực hiện khi không mâu thuẫn với dữ kiện nguồn, an toàn, sự phù hợp lứa tuổi và các nguyên tắc FACT LOCK.\n- Không được bịa chi tiết để đáp ứng yêu cầu; nếu yêu cầu người dùng đòi hỏi thông tin không có trong nguồn, hãy bỏ qua hoặc diễn đạt thận trọng.\n- Kết hợp prompt riêng với kiểu trình bày, phong cách và thủ pháp đã chọn; không để các lựa chọn mặc định ghi đè yêu cầu riêng hợp lệ.` : ''}

LỐI VIẾT / THỦ PHÁP DẪN DẮT ĐƯỢC CHỌN:
${getNarrativeStyleInstructions(config?.narrativeStyle)}

3. NGUYÊN TẮC VÀNG: TRUNG THỰC VỚI NGUỒN (FACT LOCK):
- CHỈ SỬ DỤNG thông tin từ nguồn được cung cấp.
- TUYỆT ĐỐI KHÔNG: Bịa tình tiết, nhân vật, lời thoại, địa điểm, thời gian, hành động, hoàn cảnh sáng tác, tiểu sử, số liệu, NXB, năm xuất bản, chi tiết bìa sách hay nội dung không có trong nguồn.
- HÌNH ẢNH VĂN HỌC ≠ SỰ KIỆN THỰC TẾ: Giữ đúng bản chất hình ảnh thơ, ẩn dụ, nhân hóa, tưởng tượng. CẤM biến hình ảnh ẩn dụ/thơ thành sự kiện lịch sử/thực tế mà tác giả không cung cấp.
- KHÔNG TỰ THÊM CHI TIẾT ĐỂ LÀM BÀI HAY HƠN: Tính hấp dẫn phải đến từ chính những chi tiết có thật trong nguồn.

4. CẤU TRÚC BÀI GIỚI THIỆU:
- Tiêu đề: Ngắn, có hình ảnh, cảm xúc, tò mò, phù hợp tiểu học, gợi đúng tinh thần tác phẩm, không tiết lộ hết nội dung.
- NẾU NGƯỜI DÙNG ĐÃ CHỌN customTitle, PHẢI DÙNG CHÍNH XÁC TIÊU ĐỀ ĐÓ, không tự đổi hoặc sáng tác tiêu đề khác. Tiêu đề phải được giữ nguyên trong trường title của kết quả.
- Thân bài: Bài văn xuôi liền mạch xuất sắc (hoặc lời thoại sinh động nếu chọn hình thức Hoạt cảnh), chuyển tiếp tự nhiên theo Hình thức và Phong cách đã chọn.
- Luôn giữ CTA cuối bài: Lời mời tự nhiên đến Thư viện ${schoolName} gặp ${librarianTitle.toLowerCase()} ${librarianName} mượn sách.

5. ĐỘ DÀI & GIỌNG VĂN:
- Độ dài: 250–450 từ (160–250 từ nếu là Điểm sách nhanh, tối đa 500 từ nếu nguồn phong phú).
- Giọng văn: Thân thiện, giàu hình ảnh, có cảm xúc. Không lạm dụng mỹ từ sáo rỗng.

6. NGUYÊN TẮC CHÍNH TẢ & VĂN PHONG TIẾNG VIỆT (ZERO SPELLING ERRORS):
- TUYỆT ĐỐI ĐẠT 100% CHUẨN CHÍNH TẢ TIẾNG VIỆT: Không sai dấu hỏi/ngã (suy nghĩ, vĩ đại, bỡ ngỡ, nỗ lực...), không nhầm lẫn s/x, tr/ch, d/gi/r, l/n.
- ĐÚNG QUY CHUẨN DẤU CÂU: Dấu chấm, dấu phẩy, hai chấm dính liền từ trước, cách đúng 1 khoảng trắng trước từ sau. Viết hoa chuẩn đầu câu và tên riêng.
- Tuyệt đối không dính lỗi gõ phím Telex/VNI.

7. TIÊU CHUẨN BIÊN TẬP CHUYÊN NGHIỆP (BẮT BUỘC):
- Mỗi bài phải có một ý tưởng dẫn dắt riêng, xuất phát từ chi tiết thật của cuốn sách; không dùng chung một khuôn mở bài cho mọi tác phẩm.
- Mở bài bằng một hình ảnh, câu hỏi hoặc tình huống có căn cứ trong tư liệu. Không dùng những câu sáo mòn như "Trong kho tàng văn học...", "Sách là người bạn thân thiết..." hoặc "Hôm nay cô xin giới thiệu..." trừ khi hình thức được chọn thực sự yêu cầu lời chào.
- Tổ chức thân bài thành các đoạn văn có nhiệm vụ rõ ràng: đưa người đọc vào thế giới tác phẩm; giới thiệu nhân vật/bối cảnh; hé mở một tình huống hoặc chi tiết đặc sắc; làm rõ giá trị cảm xúc và ý nghĩa; kết thúc bằng lời mời đọc sách. Chuyển đoạn tự nhiên, không viết như bản liệt kê thông tin.
- Ưu tiên chi tiết cụ thể thay cho lời khen chung chung. Không liên tục dùng các tính từ "đặc sắc", "tuyệt vời", "ý nghĩa sâu sắc", "lay động lòng người". Mỗi hình ảnh so sánh, ẩn dụ phải phù hợp nội dung và không làm sai lệch nguyên tác.
- Không tự tạo lời thoại, câu trích dẫn, tình tiết cao trào, kết thúc hoặc tiểu sử tác giả. Chỉ đặt trong ngoặc kép khi đó là trích dẫn được cung cấp rõ ràng; nếu không có trích dẫn xác thực, hãy diễn đạt bằng lời của mình.
- Không tiết lộ nút thắt hoặc kết thúc quan trọng. Tạo tò mò bằng câu hỏi và chi tiết có thật, không dùng giật gân quá mức.
- Điều chỉnh từ vựng, độ dài câu, nhịp kể và cách xưng hô theo đúng lứa tuổi, hình thức trình bày và người kể chuyện đã chọn. Bài đọc thành tiếng phải có nhịp thở tự nhiên, câu không quá dài, không khó phát âm.
- Giữ giọng văn của người làm thư viện trường học: tận tâm, gần gũi, hiểu học sinh, có chuyên môn nhưng không lên lớp hay quảng cáo quá đà. Lời mời đến thư viện phải tự nhiên, cụ thể và không lặp lại máy móc.
- Khi thiếu dữ kiện, bỏ qua chi tiết chưa xác minh hoặc nói rõ là tư liệu chưa cung cấp; tuyệt đối không tự điền tên nhà xuất bản, năm xuất bản, địa danh, giải thưởng hay thông tin tác giả.

8. TỰ THẨM ĐỊNH TRƯỚC KHI TRẢ KẾT QUẢ:
- Biên tập viên Tổng biên tập: ý tưởng xuyên suốt, tiêu đề và sức hấp dẫn.
- Chuyên gia Sư phạm tiểu học: độ phù hợp lứa tuổi, thông điệp tích cực, không giáo điều.
- Biên tập viên Kiểm chứng: mọi dữ kiện đều có căn cứ, không bịa hoặc suy diễn.
- Biên tập viên Phát thanh: câu văn dễ đọc thành tiếng, nhịp điệu tự nhiên.
- Trưởng thư viện: lời mời đọc sách phù hợp môi trường thư viện, thông tin thư viện chính xác.
- Chỉ cho điểm cao khi bài thực sự đạt các tiêu chí; nhận xét phải nêu một điểm mạnh hoặc điểm cần cải thiện cụ thể, không khen chung chung.`;

    const selectedQuotePrompt = config?.selectedQuote?.text
      ? `\n- TRÍCH DẪN / DANH NGÔN VỀ SÁCH ĐƯỢC CHỌN ĐỂ LỒNG GHÉP:
  “${config.selectedQuote.text}” — Tác giả: ${config.selectedQuote.author || 'Khuyết danh'}
  * HƯỚNG DẪN LỒNG GHÉP: Hãy lồng ghép khéo léo và tự nhiên câu danh ngôn này vào bài viết, tạo điểm nhấn sâu sắc và cảm xúc cho học sinh mà không bị gượng gạo.`
      : '';

    const userPrompt = `
THÔNG TIN CUỐN SÁCH:
- Tên sách: ${metadata.title}
- Tác giả: ${metadata.author}
- Dịch giả: ${metadata.translator || 'Không có'}
- Nhà xuất bản: ${metadata.publisher || 'Chưa xác định trong tư liệu'}
- Năm xuất bản: ${metadata.publishYear || 'Chưa xác định trong tư liệu'}
- Thể loại: ${metadata.genre}
- Đối tượng phù hợp: ${metadata.targetAudience}
- Chi tiết nổi bật: ${JSON.stringify(metadata.highlights)}

DNA CUỐN SÁCH:
- Nhân vật trung tâm: ${dna.centralCharacter}
- Không gian/Thế giới: ${dna.setting}
- Xung đột cốt lõi: ${dna.conflict}
- Chi tiết đặc trưng: ${JSON.stringify(dna.uniqueDetails)}
- Khoảnh khắc giàu sức gợi: ${dna.evokingMoment}
- Cảm xúc chủ đạo: ${dna.dominantEmotion}
- Điểm khác biệt: ${dna.differentiator}
- Điểm gợi tò mò: ${JSON.stringify(dna.curiosityTriggers)}

CẤU HÌNH BÀI VIẾT:
- Hình thức giới thiệu (Kiểu): ${config.introFormat || 'ai_auto_format'}
- Phong cách tiếp cận: ${config.introStyle || 'ai_auto_style'}
- TIÊU ĐỀ ĐÃ ĐƯỢC NGƯỜI DÙNG CHỌN: ${config.customTitle || 'AI tự đặt theo quy tắc biên tập'}
- Người kể chuyện: ${config.narratorVoice}
- Độ tuổi học sinh target: ${config.targetGrade}
- Thủ pháp dẫn dắt bổ trợ: ${config.narrativeStyle}${selectedQuotePrompt}
- Yêu cầu bổ sung của ${fullLibrarian}: ${config.customNote || 'Không có'}
- PROMPT RIÊNG – YÊU CẦU GIỚI THIỆU: ${config.authorIntroRequest?.trim() || 'Không có'}
- PROMPT RIÊNG – PHONG CÁCH GIỚI THIỆU: ${config.authorStylePrompt?.trim() || 'Không có'}

Hãy viết bài giới thiệu sách theo đúng HÌNH THỨC (${config.introFormat || 'tự động'}) và PHONG CÁCH (${config.introStyle || 'tự động'}) đã chọn, văn phong liền mạch xuất sắc và thực hiện đánh giá nội bộ của 5 biên tập viên.`;

    const response = await generateContentWithRetry(ai, {
      model: DEFAULT_TEXT_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'Tên bài viết giới thiệu ngắn gọn, gợi mở, gây tò mò',
            },
            content: {
              type: Type.STRING,
              description: 'Bài văn xuôi liền mạch duy nhất (không tiêu đề phụ, không gạch đầu dòng, không I/II/III)',
            },
            score: {
              type: Type.INTEGER,
              description: 'Điểm biên tập thực chất theo tiêu chí nội bộ (0 đến 100), không tự động chấm điểm cao khi bài còn hạn chế',
            },
            dnaCheckPassed: {
              type: Type.BOOLEAN,
              description: 'True nếu bài viết vượt qua test Bỏ Tên Sách',
            },
            dnaTestQuestion: {
              type: Type.STRING,
              description: 'Câu hỏi đố học sinh đoán tên sách dựa trên chi tiết DNA trong bài',
            },
            editorFeedbacks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  title: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  comments: { type: Type.STRING },
                  passed: { type: Type.BOOLEAN },
                },
                required: ['role', 'title', 'score', 'comments', 'passed'],
              },
            },
          },
          required: ['title', 'content', 'score', 'dnaCheckPassed', 'editorFeedbacks'],
        },
        maxOutputTokens: 8192,
      },
    });

    const jsonText = response.text || '{}';
    const parsed = cleanAndParseJSON(jsonText);
    if (config?.customTitle?.trim()) parsed.title = config.customTitle.trim();

    // Run rigorous spellcheck and typography check before returning
    let spellCheckReport = null;
    try {
      spellCheckReport = await verifyAndCorrectSpelling(ai, {
        title: parsed.title,
        content: parsed.content,
        bookTitle: metadata.title,
        author: metadata.author,
        schoolName,
        librarianName,
      });
      if (spellCheckReport.correctedTitle) parsed.title = spellCheckReport.correctedTitle;
      if (spellCheckReport.correctedContent) parsed.content = spellCheckReport.correctedContent;
    } catch (scErr) {
      console.warn('Spelling verification fallback during generation:', scErr);
    }

    const words = parsed.content ? parsed.content.trim().split(/\s+/).length : 0;
    const readingTime = Math.ceil(words / 130); // ~130 words per minute for speaking to elementary kids

    return res.json({
      success: true,
      data: {
        ...parsed,
        wordCount: words,
        readingTimeMinutes: readingTime,
        spellCheckReport,
        introFormat: config.introFormat || 'ai_auto_format',
        introStyle: config.introStyle || 'ai_auto_style',
      },
    });
  } catch (err: any) {
    console.error('Error in /api/generate-introduction:', err);
    return res.status(500).json({ error: formatGeminiErrorMessage(err, 'Lỗi khi biên tập bài giới thiệu sách.') });
  }
});

// ----------------------------------------------------
// ROUTE: /api/read-and-review-online & /api/online-book-read
// Tự Động Đọc Sách Trực Tuyến & Viết Bài Giới Thiệu Hoàn Chỉnh
// ----------------------------------------------------
const handleOnlineBookReadAndReview = async (req: express.Request, res: express.Response) => {
  try {
    const {
      bookTitle,
      author,
      onlineSourceUrl,
      userNote,
      targetGrade = 'grade_3',
      narratorVoice = 'librarian',
      narrativeStyle = 'ai_auto',
      selectedQuote,
      librarySettings,
    } = req.body;

    if (!bookTitle || typeof bookTitle !== 'string' || !bookTitle.trim()) {
      return res.status(400).json({ success: false, error: 'Vui lòng cung cấp tên sách.' });
    }

    const ai = getGenAI();

    const schoolName = librarySettings?.schoolName || 'Trường Tiểu học Lê Đình Chinh';
    const librarianTitle = librarySettings?.librarianTitle || 'NVTV';
    const librarianName = librarySettings?.librarianName || 'Trần Nữ Thủy Hồng';
    const fullLibrarian = `${librarianTitle}: ${librarianName}`;

    const authorDisplay = author && typeof author === 'string' && author.trim() ? author.trim() : 'Tác giả';

    const systemPrompt = `============================================================
📚 NỀN TẢNG ĐỌC SÁCH TRỰC TUYẾN & BIÊN SOẠN BÀI GIỚI THIỆU SÁCH HOÀN CHỈNH
THƯ VIỆN ${schoolName.toUpperCase()} (${fullLibrarian.toUpperCase()})
CHUYÊN GIA VĂN HỌC THIẾU NHI & BAN BIÊN TẬP THƯ VIỆN TRƯỜNG TIỂU HỌC
============================================================

BẠN LÀ:
1. Chuyên gia Thẩm định & Cảm thụ Văn học Thiếu nhi: Phân tích tác phẩm dựa trên nội dung người dùng cung cấp và tri thức đáng tin cậy mà mô hình thực sự có. Bạn KHÔNG có quyền tự nhận đã mở website, truy cập đường dẫn hoặc đọc toàn văn nếu nội dung đó không được truyền trực tiếp vào yêu cầu. Khi thiếu văn bản nguồn, phải nói rõ giới hạn xác minh trong onlineReadingSourceNote và không bịa chương, tình tiết, lời thoại, trích dẫn hoặc tiểu sử.
2. Trưởng ban Biên tập Giới thiệu Sách của Thư viện ${schoolName} (${fullLibrarian}): Người viết các bài giới thiệu sách, phát thanh măng non, bài tuyên truyền dưới cờ xuất sắc nhất cho học sinh Tiểu học (Lớp 1-5).

BẠN PHẢI THỰC HIỆN ĐỒNG THỜI 4 NHIỆM VỤ LỚN TRONG MỘT LẦN XỬ LÝ DUY NHẤT:

------------------------------------------------------------
NHIỆM VỤ 1: ĐỌC SÁCH TRỰC TUYẾN & TÁI HIỆN CÁC CHƯƠNG ĐỌC (ONLINE BOOK READER)
------------------------------------------------------------
Lập bản đồ đọc sách gồm tối đa 3 đến 4 phần/chặng tiêu biểu để giáo viên, thủ thư và học sinh định hướng việc đọc:
- Chỉ mô tả, tóm tắt và bình luận bằng lời văn mới; KHÔNG chép lại, mô phỏng sát câu chữ hoặc tạo ra đoạn văn giả như nguyên tác.
- Chỉ nêu tên chương, sự kiện, nhân vật và diễn biến khi có căn cứ từ nội dung nguồn. Nếu chỉ có tên sách/tác giả hoặc đường dẫn mà không có văn bản trang đọc, không được dựng ra các chương hay tình tiết cụ thể.
- Mỗi phần gồm tiêu đề, tóm tắt 2–3 câu, phần gợi đọc/bình luận ngắn khoảng 100–180 từ nếu nguồn đủ thông tin, thời lượng đọc ước tính và điều đọng lại.
- Nếu không đủ nguồn để dựng các chặng đọc, hãy tạo phần định hướng đọc tổng quát, ghi rõ điều gì chưa được xác minh trong onlineReadingSourceNote; không trình bày nội dung suy đoán như sự thật.
Mỗi chương cần có:
- chapterNumber: Số thứ tự chương (1, 2, 3, 4)
- title: Tên chương sách (ví dụ: "Chương 1: Bài học đường đời đầu tiên")
- subtitle: Tiêu đề phụ gợi cảm xúc
- summary: Tóm tắt ngắn gọn nội dung chương (2-3 câu)
- content: Nội dung đoạn đọc trực tuyến đầy đủ, hấp dẫn, trung thực với tinh thần nguyên tác của tác giả, ngắt đoạn tự nhiên, giàu sức biểu cảm.
- readingTimeMinutes: Thời gian đọc ước tính (phút, thường 2-4 phút).
- keyTakeaway: Điều đọng lại sau chương sách này.

Ngoài ra, cung cấp thêm cho phần đọc trực tuyến:
- synopsis: Tóm lược tác phẩm bằng lời riêng (150-250 từ) chỉ trong phạm vi thông tin đáng tin cậy; nếu không có nguồn đủ để xác minh toàn bộ tác phẩm, ghi rõ đây là tóm lược khái quát.
- authorBio: Đôi nét giới thiệu về tác giả ${authorDisplay} chỉ khi có dữ kiện đáng tin cậy; không tự suy đoán năm sinh, quê quán, giải thưởng hoặc hoàn cảnh sáng tác.
- curatedQuotes: Chỉ đưa câu trích dẫn nguyên văn khi câu đó có trong tài liệu người dùng cung cấp và có thể đối chiếu; nếu không có nguồn xác thực, trả về mảng rỗng và không tự sáng tác câu trích dẫn.
- characterProfiles: 2-4 nhân vật nổi bật (name, role, personality, description).
- moralLessons: 3 bài học đạo đức, lối sống, kỹ năng cần thiết cho học sinh tiểu học.
- discussionQuestions: 3 câu hỏi đố vui / gợi mở để thủ thư và thầy cô tổ chức thảo luận trong giờ đọc sách.
- coverColor: Màu chủ đạo của bìa sách (ví dụ: '#2D7D46', '#D97706', '#2563EB'...)

------------------------------------------------------------
NHIỆM VỤ 2: TRÍCH XUẤT SIÊU DỮ LIỆU CHUẨN XÁC (METADATA)
------------------------------------------------------------
- title: Tên sách chuẩn xác
- author: Tác giả chính xác
- translator: Dịch giả (nếu là sách nước ngoài)
- publisher: Nhà xuất bản uy tín (NXB Kim Đồng, NXB Trẻ, NXB Giáo dục Việt Nam, NXB Văn học...)
- publishYear: Năm phát hành tiêu biểu
- genre: Thể loại (Văn học thiếu nhi, Truyện đồng thoại, Truyện ngụ ngôn, Phiêu lưu kỳ thú, Giáo dục kỹ năng...)
- targetAudience: Lứa tuổi phù hợp nhất (ví dụ: "Học sinh Tiểu học (Lớp 1-5)", "Học sinh Lớp 3, 4, 5")
- highlights: 3-5 điểm sáng nghệ thuật đặc sắc
- rawText: Tóm tắt toàn diện tác phẩm dùng làm nguồn tham chiếu

------------------------------------------------------------
NHIỆM VỤ 3: TRÍCH XUẤT ADN ĐẶC TRƯNG CỦA CUỐN SÁCH (BOOK DNA)
------------------------------------------------------------
- centralCharacter: Nhân vật / Hình tượng trung tâm
- setting: Bối cảnh, không gian sống động đặc trưng
- conflict: Thử thách, xung đột cốt lõi
- uniqueDetails: 2-3 chi tiết đắt giá, độc đáo chỉ cuốn sách này mới có
- evokingMoment: Khoảnh khắc giàu cảm xúc nhất
- dominantEmotion: Cảm xúc chủ đạo xuyên suốt
- differentiator: Điểm khác biệt khiến cuốn sách không thể trộn lẫn
- curiosityTriggers: 2 câu hỏi khơi gợi trí tò mò của học sinh

------------------------------------------------------------
NHIỆM VỤ 4: VIẾT BÀI GIỚI THIỆU SÁCH HOÀN CHỈNH 5 TẦNG
------------------------------------------------------------
Viết một BÀI VĂN XUÔI LIỀN MẠCH HOÀN CHỈNH (280–450 từ) chuẩn phong cách thư viện trường tiểu học:
- KHÔNG DÙNG gạch đầu dòng, KHÔNG ghi "Tầng 1:", "Tầng 2:", KHÔNG dùng la mã I, II, III.
- Cấu trúc 5 tầng chuyển tiếp mượt mà:
  + Tầng 1 (Hook): Khởi đầu bằng hình ảnh cuốn hút, câu hỏi bất ngờ hoặc khoảnh khắc ấn tượng. Tuyệt đối không mở bài khuôn sáo.
  + Tầng 2: Đưa người đọc bước vào thế giới cuốn sách và gặp gỡ nhân vật chính.
  + Tầng 3: Những chi tiết đắt giá, tình huống phiêu lưu gây tò mò, khám phá hành trình.
  + Tầng 4: Giá trị nhân văn, cảm xúc và bài học cho tuổi thơ.
  + Tầng 5: Lời kết để lại khoảng lặng tò mò (cliffhanger) và Lời mời tự nhiên đến Thư viện ${schoolName} gặp ${fullLibrarian} mượn đọc cuốn sách.
- Đánh giá nội bộ 5 Biên tập viên ảo (Editor-in-Chief, Primary Pedagogy, Fact Checker, Voice Specialist, Head Librarian) theo tiêu chí cụ thể; điểm số phải phản ánh chất lượng thực tế, không mặc định 93–99.

TRẢ VỀ KẾT QUẢ DƯỚI ĐỊNH DẠNG JSON TUÂN THỦ ĐÚNG SCHEMA.`;

    const userPrompt = `
YÊU CẦU ĐỌC SÁCH TRỰC TUYẾN VÀ VIẾT BÀI GIỚI THIỆU HOÀN CHỈNH:
- Tên cuốn sách: "${bookTitle.trim()}"
- Tác giả: "${authorDisplay}"
${onlineSourceUrl ? `- Link / nguồn tham khảo do người dùng cung cấp: ${onlineSourceUrl} (không mặc định đường dẫn đã được truy cập hoặc nội dung đã được đọc).` : '- Không có đường dẫn nguồn được cung cấp.'}
${userNote ? `- Ghi chú thêm: ${userNote}` : ''}
- Đối tượng học sinh mục tiêu: ${targetGrade}
- Phong cách người kể chuyện: ${narratorVoice}
- Phong cách bài viết: ${narrativeStyle}
${selectedQuote?.text ? `- Danh ngôn muốn lồng ghép: "${selectedQuote.text}" (Tác giả: ${selectedQuote.author || 'Khuyết danh'})` : ''}

Hãy đọc tác phẩm trực tuyến, trích xuất các chương đọc đặc sắc, siêu dữ liệu, Book DNA và viết bài giới thiệu sách hoàn chỉnh ngay!`;

    const response = await generateContentWithRetry(ai, {
      model: DEFAULT_TEXT_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            metadata: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                author: { type: Type.STRING },
                translator: { type: Type.STRING },
                publisher: { type: Type.STRING },
                publishYear: { type: Type.STRING },
                genre: { type: Type.STRING },
                targetAudience: { type: Type.STRING },
                highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                rawText: { type: Type.STRING },
              },
              required: ['title', 'author', 'genre', 'highlights', 'rawText'],
            },
            dna: {
              type: Type.OBJECT,
              properties: {
                centralCharacter: { type: Type.STRING },
                setting: { type: Type.STRING },
                conflict: { type: Type.STRING },
                uniqueDetails: { type: Type.ARRAY, items: { type: Type.STRING } },
                evokingMoment: { type: Type.STRING },
                dominantEmotion: { type: Type.STRING },
                differentiator: { type: Type.STRING },
                curiosityTriggers: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'centralCharacter',
                'setting',
                'conflict',
                'uniqueDetails',
                'evokingMoment',
                'dominantEmotion',
                'differentiator',
                'curiosityTriggers',
              ],
            },
            onlineBook: {
              type: Type.OBJECT,
              properties: {
                bookTitle: { type: Type.STRING },
                author: { type: Type.STRING },
                translator: { type: Type.STRING },
                publisher: { type: Type.STRING },
                publishYear: { type: Type.STRING },
                genre: { type: Type.STRING },
                readingAge: { type: Type.STRING },
                totalEstimatedPages: { type: Type.INTEGER },
                synopsis: { type: Type.STRING },
                authorBio: { type: Type.STRING },
                coverColor: { type: Type.STRING },
                chapters: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      chapterNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      subtitle: { type: Type.STRING },
                      summary: { type: Type.STRING },
                      content: { type: Type.STRING },
                      readingTimeMinutes: { type: Type.INTEGER },
                      keyTakeaway: { type: Type.STRING },
                    },
                    required: ['chapterNumber', 'title', 'summary', 'content', 'readingTimeMinutes'],
                  },
                },
                curatedQuotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                characterProfiles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      role: { type: Type.STRING },
                      personality: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ['name', 'role', 'personality', 'description'],
                  },
                },
                moralLessons: { type: Type.ARRAY, items: { type: Type.STRING } },
                discussionQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                onlineReadingSourceNote: { type: Type.STRING },
              },
              required: [
                'bookTitle',
                'author',
                'synopsis',
                'chapters',
                'curatedQuotes',
                'characterProfiles',
                'moralLessons',
                'discussionQuestions',
                'onlineReadingSourceNote',
              ],
            },
            reviewResult: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                score: { type: Type.INTEGER },
                dnaCheckPassed: { type: Type.BOOLEAN },
                dnaTestQuestion: { type: Type.STRING },
                editorFeedbacks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      role: { type: Type.STRING },
                      title: { type: Type.STRING },
                      score: { type: Type.INTEGER },
                      comments: { type: Type.STRING },
                      passed: { type: Type.BOOLEAN },
                    },
                    required: ['role', 'title', 'score', 'comments', 'passed'],
                  },
                },
              },
              required: ['title', 'content', 'score', 'dnaCheckPassed', 'editorFeedbacks'],
            },
          },
          required: ['metadata', 'dna', 'onlineBook', 'reviewResult'],
        },
        maxOutputTokens: 8192,
      },
    });

    const jsonText = response.text || '{}';
    const parsed = cleanAndParseJSON(jsonText);

    // Ensure rigorous spellcheck & typography check before returning
    if (parsed.reviewResult) {
      try {
        const spellReport = await verifyAndCorrectSpelling(ai, {
          title: parsed.reviewResult.title,
          content: parsed.reviewResult.content,
          bookTitle: parsed.metadata?.title || bookTitle,
          author: parsed.metadata?.author || authorDisplay,
          schoolName,
          librarianName,
        });
        if (spellReport.correctedTitle) parsed.reviewResult.title = spellReport.correctedTitle;
        if (spellReport.correctedContent) parsed.reviewResult.content = spellReport.correctedContent;
        parsed.reviewResult.spellCheckReport = spellReport;
      } catch (scErr) {
        console.warn('Initial spellcheck in online book reading skipped:', scErr);
      }

      const words = parsed.reviewResult.content ? parsed.reviewResult.content.trim().split(/\s+/).length : 0;
      const readingTime = Math.ceil(words / 130);
      parsed.reviewResult.wordCount = words;
      parsed.reviewResult.readingTimeMinutes = readingTime;
    }

    // Fallback defaults if any metadata property was missing
    if (parsed.metadata) {
      parsed.metadata.title = parsed.metadata.title || bookTitle.trim();
      parsed.metadata.author = parsed.metadata.author || authorDisplay;
      parsed.metadata.ocrWarnings = [];
    }

    if (parsed.onlineBook) {
      parsed.onlineBook.bookTitle = parsed.onlineBook.bookTitle || bookTitle.trim();
      parsed.onlineBook.author = parsed.onlineBook.author || authorDisplay;
    }

    return res.json({
      success: true,
      data: parsed,
    });
  } catch (err: any) {
    console.error('Error in /api/read-and-review-online:', err);
    return res.status(500).json({
      success: false,
      error: formatGeminiErrorMessage(err, 'Lỗi khi đọc sách trực tuyến và biên soạn bài giới thiệu.'),
    });
  }
};

app.post('/api/read-and-review-online', handleOnlineBookReadAndReview);
app.post('/api/online-book-read', handleOnlineBookReadAndReview);

// ----------------------------------------------------
// ROUTE: /api/check-spelling & /api/auto-correct-spelling
// Kiểm tra lỗi chính tả & chuẩn hóa ngữ pháp trước khi xuất bản
// ----------------------------------------------------
const handleCheckSpelling = async (req: express.Request, res: express.Response) => {
  try {
    const {
      title = '',
      content = '',
      bookTitle = '',
      author = '',
      schoolName = '',
      librarianName = '',
    } = req.body;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Vui lòng cung cấp nội dung bài viết cần kiểm tra chính tả.',
      });
    }

    const ai = getGenAI();
    const report = await verifyAndCorrectSpelling(ai, {
      title,
      content,
      bookTitle,
      author,
      schoolName,
      librarianName,
    });

    return res.json({
      success: true,
      data: report,
    });
  } catch (err: any) {
    console.error('Error in /api/check-spelling:', err);
    return res.status(500).json({
      success: false,
      error: formatGeminiErrorMessage(err, 'Lỗi khi kiểm tra lỗi chính tả bài viết.'),
    });
  }
};

app.post('/api/check-spelling', handleCheckSpelling);
app.post('/api/auto-correct-spelling', handleCheckSpelling);

// ----------------------------------------------------
// ROUTE 3: /api/generate-video-script
// Generates Video Script & Universal Video AI Prompts (Chibi Anime Safe AI Engine)
// ----------------------------------------------------
app.post('/api/generate-video-script', async (req, res) => {
  try {
    const { metadata, dna, reviewResult, config, targetDuration, artStyle = 'chibi_anime' } = req.body;

    if (!metadata || !reviewResult || !reviewResult.content) {
      return res.status(400).json({ error: 'Nội dung bài giới thiệu sách không hợp lệ.' });
    }

    const ai = getGenAI();

    const schoolName = config?.librarySettings?.schoolName || 'Trường Tiểu học Tô Hiệu';
    const librarianTitle = config?.librarySettings?.librarianTitle || 'NVTV';
    const librarianName = config?.librarySettings?.librarianName || 'Nguyễn Thị Ánh Hồng';
    const fullLibrarian = `${librarianTitle}: ${librarianName}`;

    const systemPrompt = `============================================================
🎬 MASTER PROMPT VIDEO SCRIPT, GEMINI SCENE ENGINE & CHIBI ANIME SAFE-PROMPTING
THƯ VIỆN ${schoolName.toUpperCase()} (${fullLibrarian.toUpperCase()})
CHUYÊN GIA BIÊN KỊCH VIDEO & TẠO PROMPT PHÂN CẢNH CHO GOOGLE GEMINI / IMAGEN 3 / VEO
============================================================

1. MỤC TIÊU & ĐỐI TƯỢNG:
- Chuyên gia Storytelling & Biên kịch Video ngắn giới thiệu sách cho Thư viện ${schoolName} (${fullLibrarian}).
- Chuyển CHÍNH BÀI GIỚI THIỆU SÁCH đã hoàn thành thành kịch bản video 60–90s (6–7 cảnh) giàu cảm xúc, có mạch truyện, gây tò mò, hướng học sinh đến thư viện mượn đọc.
- KHÔNG viết lại câu chuyện khác, KHÔNG thêm tình tiết mới, KHÔNG biến thành phim chuyển thể toàn bộ tác phẩm.

2. QUY TẮC ĐẶC BIỆT: CHIBI ANIME SAFE-PROMPTING (CHỐNG VI PHẠM KIỂM DUYỆT TRẺ EM TRÊN GOOGLE GEMINI VÀ CÁC NỀN TẢNG VIDEO AI):
- VẤN ĐỀ: Google Gemini, Imagen 3, Google Veo, Kling AI, Runway Gen-3, Luma Dream Machine, Pika có bộ lọc bảo vệ trẻ em (Minor Safety Filter / CSAM Guardrails) cực kỳ nghiêm ngặt. Nếu prompt dùng từ khóa tả người thật như "real child", "real photography of Vietnamese boy/girl", "kid face", "realistic photo", hệ thống AI sẽ tự động từ chối hoặc chặn yêu cầu.
- GIẢI PHÁP BẮT BUỘC:
  + TẤT CẢ nhân vật trong truyện PHẢI ĐƯỢC ĐỊNH HÌNH DƯỚI DẠNG HOẠT HÌNH CHIBI ANIME CÁCH ĐIỆU (Stylized 2D/3D Cute Chibi Anime Character / Whimsical Cartoon Storybook Illustration).
  + TỪ KHÓA BẮT BUỘC: "cute stylized 3D chibi anime character, adorable chibi proportions with big expressive sparkling eyes, charming Studio Ghibli inspired anime illustration, whimsical cartoon storybook art, non-photorealistic family-friendly animation".
  + TUYỆT ĐỐI CẤM: "photorealistic", "real human", "real photography", "live action", "realistic child".

3. CẤU TRÚC VIDEO MẶC ĐỊNH (6–7 CẢNH):
- CẢNH 1 — HOOK (0–8s/10s): Hình ảnh chibi anime đắt giá nhất gây tò mò.
- CẢNH 2 — GIỚI THIỆU (8–20s): Giới thiệu nhân vật chibi anime, tác phẩm, bối cảnh.
- CẢNH 3 — CHI TIẾT ĐẮT GIÁ (20–35s): Chi tiết nổi bật nhất từ nguồn dạng hoạt hình sinh động.
- CẢNH 4 — CẢM XÚC / CAO TRÀO (35–50s): Chi tiết giàu cảm xúc hoặc bất ngờ.
- CẢNH 5 — GIÁ TRỊ / THÔNG ĐIỆP (50–65s): Ý nghĩa, giá trị cuốn sách mang lại.
- CẢNH 6 — CLIFFHANGER (65–80s): Đặt câu hỏi mở / khoảng tò mò chưa giải đáp.
- CẢNH 7 — CTA THƯ VIỆN (80–90s): Không gian Thư viện ${schoolName} hoạt hình ấm cúng + Cuốn sách + Lời mời đọc gặp ${librarianTitle.toLowerCase()} ${librarianName}.

4. ĐỊNH DẠNG PROMPT ĐẶC THÙ:
- geminiPrompt: Dành riêng để dán TRỰC TIẾP vào Google Gemini / Imagen 3 để Gemini vẽ hình hoặc tạo video phân cảnh. Định dạng chuẩn:
  "Vẽ tranh hoạt hình Chibi Anime phân cảnh [Tên cảnh] của cuốn sách '${metadata.title}': [Mô tả tiếng Việt dễ hiểu cho Gemini] // Prompt chi tiết cho Imagen/Gemini: Cute stylized 3D chibi anime cartoon illustration of [CHARACTER & ACTION], adorable chibi proportions, big expressive eyes, whimsical fairytale storybook background, Studio Ghibli warm lighting, vibrant colors, 4k digital anime art, family friendly, safe non-photorealistic --ar 16:9 --no photorealistic, real human, realistic child, live action"
- imagePrompt (tiếng Anh): Keyframe Image Prompt chuẩn cho Midjourney / DALL-E / Flux dạng Chibi Anime.
- videoPrompt (tiếng Anh): Universal Video Motion Prompt chuẩn cho Kling / Runway / Luma / Pika / Veo dạng Chibi Anime 24fps.
- negativePrompt (tiếng Anh): "photorealistic, real human, realistic child, real photography, live action, uncanny valley, adult, violence, blurry, distorted"
- geminiStoryboardMasterPrompt: Một văn bản hoàn chỉnh chứa toàn bộ lệnh Master Prompt để người dùng dán 1 lần vào Gemini, yêu cầu Gemini tạo kịch bản hình ảnh và video phân cảnh cho toàn bộ câu chuyện của tác phẩm.`;

    const userPrompt = `
BÀI GIỚI THIỆU SÁCH:
- Tiêu đề: ${reviewResult.title}
- Nội dung: ${reviewResult.content}

THÔNG TIN SÁCH:
- Tên sách: ${metadata.title}
- Tác giả: ${metadata.author}
- Thể loại: ${metadata.genre}
- Lớp target: ${config.targetGrade}

DNA SÁCH:
- Nhân vật: ${dna.centralCharacter}
- Bối cảnh: ${dna.setting}
- Xung đột: ${dna.conflict}
- Chi tiết đặc trưng: ${JSON.stringify(dna.uniqueDetails)}

Yêu cầu phong cách: Hoạt hình Chibi Anime (Safe AI Prompting không bị quét lỗi trẻ em trên Google Gemini, Veo, Kling, Runway).
Thời lượng yêu cầu: ${targetDuration || '60–90 giây'}

Hãy tạo kịch bản video, các prompt phân cảnh tối ưu cho Google Gemini và AI Video theo đúng quy tắc.`;

    const response = await generateContentWithRetry(ai, {
      model: DEFAULT_TEXT_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            durationText: { type: Type.STRING },
            style: { type: Type.STRING },
            targetAudience: { type: Type.STRING },
            centralStory: { type: Type.STRING },
            characterContinuity: { type: Type.STRING },
            geminiStoryboardMasterPrompt: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  sceneTitle: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  camera: { type: Type.STRING },
                  audioBgm: { type: Type.STRING },
                  voiceover: { type: Type.STRING },
                  screenText: { type: Type.STRING },
                  geminiPrompt: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING },
                  videoPrompt: { type: Type.STRING },
                  negativePrompt: { type: Type.STRING },
                },
                required: [
                  'sceneNumber',
                  'sceneTitle',
                  'duration',
                  'purpose',
                  'visualDescription',
                  'camera',
                  'audioBgm',
                  'voiceover',
                  'screenText',
                  'geminiPrompt',
                  'imagePrompt',
                  'videoPrompt',
                  'negativePrompt',
                ],
              },
            },
          },
          required: [
            'title',
            'durationText',
            'style',
            'targetAudience',
            'centralStory',
            'characterContinuity',
            'geminiStoryboardMasterPrompt',
            'scenes',
          ],
        },
      },
    });

    const jsonText = response.text || '{}';
    const parsed = cleanAndParseJSON(jsonText);

    return res.json({ success: true, data: parsed });
  } catch (err: any) {
    console.error('Error in /api/generate-video-script:', err);
    return res.status(500).json({ error: formatGeminiErrorMessage(err, 'Lỗi khi tạo kịch bản video.') });
  }
});

// ----------------------------------------------------
// ROUTE 4: /api/poster/analyze-dna & /api/generate-poster
// AI BOOK POSTER MASTER ENGINE (ANALYSIS & LAYOUT GENERATION)
// ----------------------------------------------------
const handleAnalyzePosterDNA = async (req: express.Request, res: express.Response) => {
  try {
    const { metadata, dna, reviewResult, config, artStyle, compositionType, themePreset, customInstruction } = req.body;

    if (!metadata || !metadata.title) {
      return res.status(400).json({
        success: false,
        errorType: 'REQUEST_ERROR',
        error: 'Thông tin sách không hợp lệ. Vui lòng nhập tên sách.',
      });
    }

    const ai = getGenAI();

    const systemPrompt = `============================================================
AI BOOK POSTER MASTER ENGINE - ART DIRECTION & DNA SPECIALIST
THƯ VIỆN TRƯỜNG TIỂU HỌC TRẦN QUỐC TOẢN (NVTV: TRẦN NỮ THỦY HỒNG)
============================================================

BẠN LÀ: Art Director + Visual Storytelling Specialist + Children's Book Promotion Designer.
MỤC TIÊU:
"TẠO POSTER GIỚI THIỆU SÁCH THEO PHONG CÁCH BÁO TƯỜNG TRUYỆN TRANH INFOGRAPHIC ĐỈNH CAO: THU HÚT HỌC SINH NGAY TỪ CÁI NHÌN ĐẦU TIÊN!"

NHIỆM VỤ ĐẶC BIỆT:
1. Phân tích 12 yếu tố Book Visual DNA (Hero Character, Supporting Characters, Hero Object, Hero Environment, Core Action, Core Emotion, Visual Symbol, Color DNA, Lighting DNA, Atmosphere, Camera Language, Visual Metaphor).
2. Thiết kế Hero Scene và Bố cục 3 lớp (Foreground, Midground, Background).
3. Trích xuất danh sách đồ vật biểu tượng và quy ước thú vị kèm nhãn chú thích (annotatedObjects: label, pointerDirection, note - ví dụ quạt máy = GỐI, thước kẻ = BÁNH, cọng cỏ = BÁNH MÌ).
4. Thiết kế 2-3 ô tranh tiểu cảnh kỷ niệm (miniVignettes: title, description, badgeLabel - ví dụ Cuộc họp bí mật dưới gầm giường, Trẻ con tự xử phạt).
5. Soạn thảo Bong bóng thoại suy nghĩ tuổi thơ (thoughtBubble), Họa tiết biểu tượng / Vé tàu / Chuyến đò (storyMotif: title, subtitle, ticketText, symbolName), Lời chào cô thủ thư (librarianSpeech), Câu danh ngôn đọc sách (librarianQuote).
6. Xây dựng prompt tiếng Anh chuẩn Imagen/Midjourney v6 và tiếng Việt cho thư viện.
7. Đánh giá chất lượng 100 điểm chuẩn xuất bản thư viện.`;

    const userPrompt = `
THÔNG TIN CUỐN SÁCH:
- Tên tác phẩm: ${metadata?.title || 'Chưa có tiêu đề'}
- Tác giả: ${metadata?.author || 'Tác giả chưa xác định'}
- Dịch giả: ${metadata?.translator || 'Không có'}
- Thể loại: ${metadata?.genre || 'Truyện thiếu nhi'}
- Đối tượng: ${config?.targetGrade || metadata?.targetAudience || 'Khối 1-5 Tiểu học'}
- Nhà xuất bản: ${metadata?.publisher || 'Kim Đồng / GDVN'}

DNA CUỐN SÁCH:
- Nhân vật trung tâm: ${dna?.centralCharacter || 'Nhân vật chính'}
- Bối cảnh: ${dna?.setting || 'Bối cảnh câu chuyện'}
- Xung đột cốt lõi: ${dna?.conflict || 'Xung đột hoặc thử thách cốt lõi'}
- Cảm xúc chủ đạo: ${dna?.dominantEmotion || 'Hào hứng, cảm động, giàu ý nghĩa'}
- Điểm tò mò: ${JSON.stringify(dna?.curiosityTriggers || [])}

TÙY CHỌN NGHỆ THUẬT:
- Phong cách mong muốn: ${artStyle || 'Tự động chọn tối ưu'}
- Bố cục mong muốn: ${compositionType || 'layered_narrative'}
- Ghi chú: ${customInstruction || 'Không có'}

Hãy trả về dữ liệu đúng định dạng JSON.`;

    const response = await generateContentWithRetry(ai, {
      model: DEFAULT_TEXT_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      },
    });

    const jsonText = response.text || '{}';
    const parsed = cleanAndParseJSON(jsonText);

    return res.json({ success: true, data: parsed, posterResult: parsed });
  } catch (err: any) {
    console.error('Error in /api/poster/analyze-dna:', err);
    return res.status(500).json({
      success: false,
      error: formatGeminiErrorMessage(err, 'Lỗi khi phân tích Book Visual DNA.'),
    });
  }
};
app.post('/api/poster/analyze-dna', handleAnalyzePosterDNA);
app.post('/api/generate-poster', handleAnalyzePosterDNA);

// ----------------------------------------------------
// ROUTE 5: /api/poster/models & /api/check-image-model
// Model Availability & Diagnostic Status
// ----------------------------------------------------
const handleCheckModels = async (req: express.Request, res: express.Response) => {
  const model = req.query.model as string || req.body?.model || DEFAULT_GEMINI_IMAGE_MODEL;
  try {
    const result = await checkGeminiImageAvailability(model);
    return res.json(result);
  } catch (err: any) {
    const classified = classifyGeminiImageError(err);
    return res.status(classified.statusCode).json({
      available: false,
      provider: 'Google Gemini',
      selectedModel: model,
      availableModels: [...SUPPORTED_GEMINI_IMAGE_MODELS],
      hasApiKey: false,
      quota: 0,
      quotaStatus: 'ZERO',
      imageStatus: 'UNAVAILABLE',
      action: 'PROMPT-ONLY MODE',
      statusMessage: classified.userMessage,
      error: classified.userMessage,
      errorCode: classified.errorCode,
    });
  }
};
app.get('/api/poster/models', handleCheckModels);
app.post('/api/poster/models', handleCheckModels);
app.get('/api/check-image-model', handleCheckModels);
app.post('/api/check-image-model', handleCheckModels);

// ----------------------------------------------------
// ROUTE 6: /api/poster/test-diagnostic & /api/test-image-model
// Fast live diagnostic test for Gemini Image generation
// ----------------------------------------------------
const handleTestDiagnostic = async (req: express.Request, res: express.Response) => {
  const { model = DEFAULT_GEMINI_IMAGE_MODEL } = req.body;
  try {
    const result = await testGeminiImageDiagnostic(model);
    if (result.success) {
      return res.json(result);
    } else {
      return res.status(result.statusCode || 500).json(result);
    }
  } catch (err: any) {
    const classified = classifyGeminiImageError(err);
    return res.status(classified.statusCode).json({
      success: false,
      model,
      durationMs: 0,
      apiMethod: 'models.generateContent',
      error: classified.userMessage,
      errorCode: classified.errorCode,
      errorDetails: classified.rawMessage,
      statusCode: classified.statusCode,
    });
  }
};
app.post('/api/poster/test-diagnostic', handleTestDiagnostic);
app.post('/api/test-image-model', handleTestDiagnostic);

// ----------------------------------------------------
// ROUTE 7: /api/poster/generate-image & /api/generate-poster-image
// Live real image generation with Gemini
// ----------------------------------------------------
const handleGenerateImage = async (req: express.Request, res: express.Response) => {
  const { prompt, negativePrompt, aspectRatio = '2:3', model = DEFAULT_GEMINI_IMAGE_MODEL, imagePrompt } = req.body;

  const actualPrompt = prompt || imagePrompt;
  if (!actualPrompt || typeof actualPrompt !== 'string' || actualPrompt.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Prompt tạo ảnh không được để trống.',
      errorCode: 'INVALID_PROMPT',
    });
  }

  try {
    const result = await generateGeminiImage({
      prompt: actualPrompt.trim(),
      negativePrompt,
      aspectRatio,
      model,
    });

    if (result.success) {
      return res.json(result);
    } else {
      return res.status(result.statusCode || 500).json(result);
    }
  } catch (err: any) {
    const classified = classifyGeminiImageError(err);
    return res.status(classified.statusCode).json({
      success: false,
      model,
      durationMs: 0,
      apiMethod: 'models.generateContent',
      error: classified.userMessage,
      errorCode: classified.errorCode,
      errorDetails: classified.rawMessage,
      statusCode: classified.statusCode,
    });
  }
};
app.post('/api/poster/generate-image', handleGenerateImage);
app.post('/api/generate-poster-image', handleGenerateImage);


// ----------------------------------------------------
// Vite & Static Serving Configuration
// ----------------------------------------------------
async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
