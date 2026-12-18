import { PosterCompositionType } from '../../types';

export interface CompositionDefinition {
  id: PosterCompositionType;
  name: string;
  vietnameseTitle: string;
  description: string;
  visualFocalStructure: string;
  promptDescription: string;
  suitableGenres: string[];
}

export const COMPOSITION_DEFINITIONS: Record<PosterCompositionType, CompositionDefinition> = {
  centered_composition: {
    id: 'centered_composition',
    name: 'Bố Cục Trọng Tâm Quyền Lực (Centered Hero)',
    vietnameseTitle: 'Trọng Tâm Nổi Bật',
    description: 'Nhân vật chính và hành động anh hùng đặt ngay trung tâm, xung quanh là trường năng lượng và bối cảnh tỏa rộng.',
    visualFocalStructure: 'Hero scene in vertical center, glowing foreground elements framing the bottom, majestic environment expanding outward.',
    promptDescription: 'symmetrical centered hero composition, powerful central focal point, dramatic rim light radiating from behind the main subject, perfectly balanced perspective',
    suitableGenres: ['Danh nhân', 'Lịch sử', 'Anh hùng', 'Biểu tượng'],
  },
  dynamic_diagonal: {
    id: 'dynamic_diagonal',
    name: 'Đường Chéo Động Lực (Dynamic Diagonal Action)',
    vietnameseTitle: 'Đường Chéo Hành Động',
    description: 'Bố cục chuyển động theo trục chéo mạnh mẽ, tạo cảm giác phiêu lưu vượt sóng gió, bão táp hoặc cuộc rượt đuổi kịch tính.',
    visualFocalStructure: 'Diagonal dynamic motion from bottom-left to top-right, surging waves/wind, high energy posture.',
    promptDescription: 'dynamic diagonal composition, dramatic forward momentum, angular visual flow, intense cinematic kinetic energy',
    suitableGenres: ['Phiêu lưu', 'Hành động', 'Biển cả', 'Vượt thử thách'],
  },
  rule_of_thirds: {
    id: 'rule_of_thirds',
    name: 'Tỷ Lệ Vàng 1/3 Cổ Điển (Rule of Thirds)',
    vietnameseTitle: 'Quy Tắc 1/3 Nghệ Thuật',
    description: 'Nhân vật đặt tại giao điểm 1/3, chừa 2/3 không gian cho đại cảnh môi trường hùng vĩ và bầu trời kể chuyện.',
    visualFocalStructure: 'Hero placed at left or right third intersection, expansive panoramic environment filling the remaining frame.',
    promptDescription: 'rule of thirds cinematic composition, off-center subject placement, breathtaking environmental storytelling, deep depth of field',
    suitableGenres: ['Thiên nhiên', 'Khám phá', 'Tâm hồn', 'Đồng quê'],
  },
  cinematic_wide_to_vertical: {
    id: 'cinematic_wide_to_vertical',
    name: 'Góc Điện Ảnh Đa Tầng (Cinematic Vertical Vista)',
    vietnameseTitle: 'Góc Điện Ảnh Chiều Sâu',
    description: 'Tận dụng tối đa khung dọc để chia thành 3 tầng: Vực sâu/mặt đất (dưới), Hành động chính (giữa), Bầu trời/Vũ trụ bao la (trên).',
    visualFocalStructure: 'Three-tiered vertical panoramic stacking from microscopic ground details up to celestial heavens.',
    promptDescription: 'epic cinematic vertical vista, multi-layered vertical perspective, towering grand scale, dramatic atmospheric aerial perspective',
    suitableGenres: ['Khoa học viễn tưởng', 'Thần thoại', 'Vũ trụ', 'Sử thi'],
  },
  character_focus: {
    id: 'character_focus',
    name: 'Chân Dung Kể Chuyện (Character-Driven Narrative)',
    vietnameseTitle: 'Chân Dung Giàu Cảm Xúc',
    description: 'Tập trung vào biểu cảm khuôn mặt, ánh mắt tràn đầy quyết tâm hoặc sự tò mò của nhân vật thiếu nhi, đan xen thế giới quanh tóc/áo.',
    visualFocalStructure: 'Close-to-medium emotive character focal point, narrative elements swirling subtly in the background lighting.',
    promptDescription: 'character-driven narrative focal composition, expressive eyes, heartwarming authentic emotion, delicate atmospheric storytelling aura',
    suitableGenres: ['Thiếu nhi', 'Gia đình', 'Tuổi thơ', 'Tình bạn'],
  },
  environmental_storytelling: {
    id: 'environmental_storytelling',
    name: 'Môi Trường Kỳ Diệu (Environmental Wonder)',
    vietnameseTitle: 'Thế Giới Kỳ Ảo',
    description: 'Bối cảnh là nhân vật chính thứ hai: Rừng nguyên sinh phát sáng, thành phố tương lai, hay đại dương huyền bí ôm trọn nhân vật nhỏ bé.',
    visualFocalStructure: 'Vast immersive environmental wonderland with the characters exploring inside.',
    promptDescription: 'immersive environmental storytelling composition, lush richly-detailed world, micro-details, sense of scale and wonder',
    suitableGenres: ['Cổ tích', 'Thiên nhiên', 'Sinh thái', 'Huyền ảo'],
  },
  collage_storytelling: {
    id: 'collage_storytelling',
    name: 'Ghép Cảnh Đa Chiều (Layered Multi-Scene Collage)',
    vietnameseTitle: 'Đa Tuyến Kể Chuyện',
    description: 'Kết hợp cảnh hành động chính với 2-3 phân cảnh nhỏ lồng ghép mềm mại xung quanh (như poster Búp Sen Xanh / Ông Già và Biển Cả).',
    visualFocalStructure: 'Hero scene anchored in midground, 2-3 vignette story moments seamlessly blended into clouds, mist and foreground waves.',
    promptDescription: 'harmonious narrative collage composition, layered story vignettes, seamless artistic transitions, rich visual density',
    suitableGenres: ['Kinh điển', 'Truyện dài', 'Tiểu thuyết lịch sử', 'Hồi ký'],
  },
  layered_narrative: {
    id: 'layered_narrative',
    name: 'Bố Cục 3 Lớp Sâu Thẳm (3-Layer Depth Illusion)',
    vietnameseTitle: '3 Lớp Chiều Sâu Tuyệt Đối',
    description: 'Bắt buộc tiền cảnh (lá cây/vỏ ốc/sách mở cận cảnh), trung cảnh (nhân vật hành động), hậu cảnh (bình minh/núi non xa xăm).',
    visualFocalStructure: 'Extreme close foreground framing, sharp vibrant midground hero, soft hazy scenic background.',
    promptDescription: 'distinct 3-layer depth composition, macro foreground framing, sharp central hero action midground, vast atmospheric background',
    suitableGenres: ['Tất cả thể loại', 'Khuyên dùng cho Poster Sách Tiểu học'],
  },
  poster_illustration_composition: {
    id: 'poster_illustration_composition',
    name: 'Minh Họa Bìa Tinh Hoa (Master Poster Artwork)',
    vietnameseTitle: 'Minh Họa Nghệ Thuật Đỉnh Cao',
    description: 'Bố cục cân bằng hoàn hảo chừa khoảng thoáng trang nhã ở phần trên và chân trang cho nghệ thuật chữ Typography thư viện.',
    visualFocalStructure: 'Balanced central illustration with generous breathing room at top and bottom for elegant typography integration.',
    promptDescription: 'master poster illustration composition, purposeful visual negative space for library typography, flawless art balance',
    suitableGenres: ['Sách thư viện', 'Sách giáo khoa', 'Ấn phẩm truyền thông'],
  },
};