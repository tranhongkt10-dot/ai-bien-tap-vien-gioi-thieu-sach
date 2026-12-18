import { PosterArtStyle } from '../../types';

export interface ArtStyleDefinition {
  id: PosterArtStyle;
  name: string;
  vietnameseTitle: string;
  tagline: string;
  description: string;
  promptSignature: string;
  recommendedFor: string;
  previewColor: string;
}

export const ART_STYLE_DEFINITIONS: Record<PosterArtStyle, ArtStyleDefinition> = {
  storybook_infographic: {
    id: 'storybook_infographic',
    name: 'Infographic Storybook Poster (Chuẩn Báo Tường Thư Viện)',
    vietnameseTitle: 'Báo Tường Thư Viện Thiếu Nhi (Khuyên Dùng Nhất ⭐)',
    tagline: 'Bố cục đa tầng phong cách truyện tranh infographic: Bìa sách 3D + Nhân vật trung tâm + Chú thích mũi tên + Tiểu cảnh kỷ niệm + Góc Thủ thư Trường',
    description: 'Phong cách độc bản tuyệt đẹp kết hợp giữa tranh vẽ truyện tranh thiếu nhi ấm áp và đồ họa thông tin (infographic). Có bong bóng thoại, mũi tên chỉ dẫn chi tiết truyện, ô tranh kỷ niệm và khung tương tác thư viện.',
    promptSignature: "multi-panel children's book promotional poster infographic, warm nostalgic watercolor and digital storybook art style, soft cream background, top-left 3D book cover, center cheerful children lying on lush grassy meadow, hand-drawn doodle arrows pointing to whimsical story objects with labels, comic thought bubble, bottom school library corner with friendly female librarian wearing glasses and yellow cardigan showing book to happy elementary students in school uniforms, charming storytelling layout",
    recommendedFor: 'TẤT CẢ các tác phẩm văn học thiếu nhi, truyện đồng thoại, tuổi học trò, hạt giống tâm hồn',
    previewColor: '#f59e0b',
  },
  cinematic_children_illustration: {
    id: 'cinematic_children_illustration',
    name: "Cinematic Children's Storybook Illustration",
    vietnameseTitle: 'Minh Họa Thiếu Nhi Điện Ảnh (Khuyên dùng)',
    tagline: 'Ánh sáng vàng ấm, khối nổi 3D kết hợp cọ vẽ mềm mại chuẩn tranh truyện quốc tế',
    description: 'Phong cách kinh điển đoạt giải minh họa: nhân vật có hồn, ánh sáng rực rỡ, đường nét trau chuốt, giàu chiều sâu và sức biểu cảm.',
    promptSignature: "award-winning cinematic children's book illustration, Pixar-inspired warmth, rich volumetric lighting, gentle brush textures, expressive character acting, magical atmosphere",
    recommendedFor: 'Hầu hết các cuốn sách thiếu nhi, phiêu lưu, đồng thoại, tuổi học trò',
    previewColor: '#f59e0b',
  },
  premium_storybook_illustration: {
    id: 'premium_storybook_illustration',
    name: 'Premium Storybook Illustration',
    vietnameseTitle: 'Tranh Minh Họa Sách Cao Cấp',
    tagline: 'Phong cách tranh bìa các bộ sách văn học thiếu nhi kinh điển châu Âu & Á Đông',
    description: 'Hòa sắc êm dịu, chi tiết tinh xảo, chất giấy mộc mỹ thuật, gợi cảm giác trân quý từng trang sách.',
    promptSignature: 'premium storybook illustration, intricate hand-painted aesthetic, rich gouache and colored pencil textures, golden ratio balance, timeless fairy tale charm',
    recommendedFor: 'Truyện cổ tích thế giới, văn học kinh điển, hạt giống tâm hồn',
    previewColor: '#0ea5e9',
  },
  painterly_storybook: {
    id: 'painterly_storybook',
    name: 'Painterly Storybook Art',
    vietnameseTitle: 'Hội Họa Sơn Dầu Cọ Mềm',
    tagline: 'Vết cọ sơn dầu khoáng đạt, giàu chất thơ và xúc cảm hoài niệm',
    description: 'Từng vệt cọ lấp lánh sắc màu, hòa quyện ánh sáng tự nhiên tạo nên bức tranh đầy tính nghệ thuật hàn lâm.',
    promptSignature: 'painterly storybook art, visible expressive oil impasto brushstrokes, Claude Monet inspired impressionist light, emotional poetic mood',
    recommendedFor: 'Tác phẩm văn học nhiều xúc cảm, tình cảm gia đình, quê hương',
    previewColor: '#10b981',
  },
  watercolor_digital_painting: {
    id: 'watercolor_digital_painting',
    name: 'Watercolor + Digital Painting',
    vietnameseTitle: 'Màu Nước Kỹ Thuật Số Trong Trẻo',
    tagline: 'Vệt màu nước loang tự nhiên kết hợp chi tiết sắc nét hiện đại',
    description: 'Độ trong suốt nhẹ nhàng của màu nước, những giọt sắc tố lan tỏa trên nền giấy hạt nhám cao cấp.',
    promptSignature: 'delicate watercolor and digital painting hybrid, translucent wet-on-wet watercolor washes, crisp ink line accents, soft botanical vignettes, airy bright atmosphere',
    recommendedFor: 'Sách thơ ca, truyện ngắn trữ tình, khám phá thiên nhiên, lứa tuổi lớp 1-3',
    previewColor: '#ec4899',
  },
  three_d_storytelling: {
    id: 'three_d_storytelling',
    name: '3D Storytelling Illustration',
    vietnameseTitle: 'Hoạt Hình 3D Sống Động',
    tagline: 'Đồ họa 3D mềm mại, nhân vật đáng yêu, ánh sáng chân thực như phim hoạt hình chiếu rạp',
    description: 'Khối nổi mượt mà, chất liệu đất sét hoặc hoạt hình 3D cao cấp (stylized 3D render) thu hút ngay ánh nhìn của học sinh.',
    promptSignature: 'stylized 3D storytelling render, soft claymation and Disney-Pixar animation style, subsurface scattering skin, vibrant studio lighting, joyful playful aesthetic',
    recommendedFor: 'Học sinh lớp 1, 2, 3, sách khoa học vui, truyện đồng thoại',
    previewColor: '#8b5cf6',
  },
  adventure_illustration: {
    id: 'adventure_illustration',
    name: 'Adventure Exploration Art',
    vietnameseTitle: 'Phiêu Lưu Kỳ Thú & Thám Hiểm',
    tagline: 'Đậm chất phiêu lưu vượt sóng gió, bản đồ cổ, hang động huyền bí',
    description: 'Tương phản mạnh mẽ giữa ánh sáng ngọn đuốc/mặt trời và bóng tối bí ẩn, thôi thúc khát khao khám phá.',
    promptSignature: 'high-octane adventure exploration illustration, dramatic high-contrast lighting, sprawling uncharted landscapes, wind-swept motion, intense curiosity aura',
    recommendedFor: 'Đảo Giấu Vàng, Hai vạn dặm dưới biển, Tứ quái TKKG, truyện trinh thám',
    previewColor: '#f97316',
  },
  historical_illustration: {
    id: 'historical_illustration',
    name: 'Historical Narrative Illustration',
    vietnameseTitle: 'Tranh Sử Ký Hào Hùng',
    tagline: 'Trang phục chuẩn xác, kiến trúc cổ xưa, không khí hào sảng',
    description: 'Tôn vinh lịch sử dân tộc với màu sắc ấm trầm, hoa văn truyền thống, ánh hào quang của những trang sử vẻ vang.',
    promptSignature: 'epic historical narrative illustration, accurate period architecture and traditional attire, majestic golden sunlight, heroic dignity, cinematic historical canvas',
    recommendedFor: 'Truyện lịch sử, danh nhân, cuộc khởi nghĩa, bài học dựng nước và giữ nước',
    previewColor: '#e11d48',
  },
  vietnamese_cultural_illustration: {
    id: 'vietnamese_cultural_illustration',
    name: 'Vietnamese Cultural Heritage Art',
    vietnameseTitle: 'Mỹ Thuật Văn Hóa Dân Gian Việt Nam',
    tagline: 'Họa tiết hoa sen, nón lá, đồng lúa chín, chất liệu mộc mạc ấm áp',
    description: 'Lấy cảm hứng từ tranh dân gian Đông Hồ, Hàng Trống kết hợp hội họa hiện đại Việt Nam, đậm đà bản sắc dân tộc.',
    promptSignature: 'Vietnamese cultural storybook illustration, Dong Ho folk art nuance blended with modern digital polish, lotus motifs, serene bamboo groves, vibrant silk colors',
    recommendedFor: 'Búp Sen Xanh, Cổ tích Việt Nam, danh nhân Nguyễn Tất Thành, văn hóa dân gian',
    previewColor: '#be123c',
  },
  environmental_illustration: {
    id: 'environmental_illustration',
    name: 'Environmental Eco-Wonder',
    vietnameseTitle: 'Thế Giới Thiên Nhiên Kỳ Thú',
    tagline: 'Khu rừng nguyên sinh bừng sáng, muông thú chan hòa, đại dương rực rỡ',
    description: 'Tập trung vào vẻ đẹp kỳ diệu của mẹ thiên nhiên, những tán cây khổng lồ phát sáng và các loài sinh vật sinh động.',
    promptSignature: 'enchanting eco-wonder environmental art, bioluminescent flora, cascading waterfalls, sun-dappled rainforest canopy, harmonious wildlife interaction',
    recommendedFor: 'Dế Mèn Phiêu Lưu Ký, Đất rừng phương Nam, sách về động vật & môi trường',
    previewColor: '#059669',
  },
  fantasy_storybook: {
    id: 'fantasy_storybook',
    name: 'Fantasy Magic Storybook',
    vietnameseTitle: 'Thế Giới Phép Thuật & Kỳ Ảo',
    tagline: 'Bụi sao lấp lánh, lâu đài trên mây, sinh vật huyền thoại',
    description: 'Không gian mở ra những chân trời vô tận của trí tưởng tượng với sắc tím huyền ảo, ánh sáng dạ quang và phép màu.',
    promptSignature: 'enchanted fantasy storybook art, sparkling stardust particles, floating islands, luminous mystical creatures, ethereal twilight purple and cyan glows',
    recommendedFor: 'Truyện phù thủy, thế giới phép thuật, kỳ lân, rồng thần, xứ sở thần tiên',
    previewColor: '#a855f7',
  },
  magical_realism: {
    id: 'magical_realism',
    name: 'Magical Realism Illustration',
    vietnameseTitle: 'Hiện Thực Huyền Ảo',
    tagline: 'Cuộc sống đời thường đan cài những khoảnh khắc nhiệm màu',
    description: 'Căn phòng nhỏ bỗng hóa thành bầu trời sao, trang sách mở ra cánh chim bay lượn giữa thực và mộng.',
    promptSignature: 'magical realism narrative art, everyday childhood reality seamlessly opening into wondrous surreal imagination, warm glowing interior, poetic whimsical scale',
    recommendedFor: 'Hoàng tử bé, Cây cam ngọt của tôi, truyện thiếu nhi giàu triết lý',
    previewColor: '#06b6d4',
  },
  editorial_illustration: {
    id: 'editorial_illustration',
    name: 'Editorial Magazine Cover Art',
    vietnameseTitle: 'Minh Họa Báo Chí & Tạp Chí Nghệ Thuật',
    tagline: 'Tạo hình sắc sảo, ẩn dụ thị giác độc đáo, bố cục tinh tế',
    description: 'Những ẩn dụ thông minh kết nối nhiều chi tiết trong cuốn sách thành một thông điệp cô đọng đầy ấn tượng.',
    promptSignature: 'modern editorial book poster art, clever visual metaphor, bold graphic shapes balanced with rich textures, sophisticated narrative hierarchy',
    recommendedFor: 'Sách kỹ năng, sách truyền cảm hứng, sách đố vui tư duy',
    previewColor: '#6366f1',
  },
  educational_illustration: {
    id: 'educational_illustration',
    name: 'Educational Infographic Art',
    vietnameseTitle: 'Minh Họa Tri Thức Trực Quan',
    tagline: 'Dễ hiểu, rõ ràng, hình tượng hóa kiến thức một cách cuốn hút',
    description: 'Biến những kiến thức khoa học, địa lý, lịch sử khô khan thành hành trình khám phá trực quan đầy hào hứng.',
    promptSignature: 'vibrant educational story illustration, visual clarity, cross-section diagrams rendered as whimsical wonderland, engaging discovery icons, welcoming atmosphere',
    recommendedFor: 'Mười vạn câu hỏi vì sao, Bách khoa toàn thư trẻ em, STEAM',
    previewColor: '#14b8a6',
  },
  character_driven_illustration: {
    id: 'character_driven_illustration',
    name: 'Character-Driven Emotional Art',
    vietnameseTitle: 'Khắc Họa Nhân Vật Chân Thật',
    tagline: 'Nhân vật là linh hồn cuốn sách, ánh mắt và cử chỉ lay động trái tim',
    description: 'Đặt cận cảnh nhân vật chính với ánh mắt lấp lánh niềm tin, nụ cười hồn nhiên hoặc sự quyết tâm phi thường.',
    promptSignature: 'emotive character-driven story art, magnetic facial expression, soul-stirring eye contact, dynamic heroic posture, heartwarming relatable charisma',
    recommendedFor: 'Tác phẩm xoay quanh một nhân vật biểu tượng (Vừ A Dính, Kim Đồng, Dế Mèn, Santiago...)',
    previewColor: '#d97706',
  },
};

export function autoDetectArtStyle(genre = '', bookTitle = '', targetGrade = ''): PosterArtStyle {
  const t = `${genre} ${bookTitle}`.toLowerCase();

  if (t.includes('búp sen xanh') || t.includes('bác hồ') || t.includes('việt nam') || t.includes('dân gian') || t.includes('cổ tích việt')) {
    return 'vietnamese_cultural_illustration';
  }
  if (t.includes('ông già và biển cả') || t.includes('biển') || t.includes('santiago') || t.includes('hải âu') || t.includes('đảo giấu vàng')) {
    return 'cinematic_children_illustration';
  }
  if (t.includes('lịch sử') || t.includes('danh nhân') || t.includes('chiến công') || t.includes('anh hùng')) {
    return 'historical_illustration';
  }
  if (t.includes('dế mèn') || t.includes('thiên nhiên') || t.includes('rừng') || t.includes('động vật') || t.includes('môi trường')) {
    return 'environmental_illustration';
  }
  if (t.includes('phép thuật') || t.includes('phù thủy') || t.includes('vũ trụ') || t.includes('cổ tích thế giới')) {
    return 'fantasy_storybook';
  }
  if (t.includes('khoa học') || t.includes('tri thức') || t.includes('steam') || t.includes('vì sao')) {
    return 'educational_illustration';
  }
  if (targetGrade.includes('Lớp 1') || targetGrade.includes('Lớp 2')) {
    return 'three_d_storytelling';
  }
  return 'storybook_infographic';
}