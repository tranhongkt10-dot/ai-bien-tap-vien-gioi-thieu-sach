import { PosterColorPalette, PosterThemeId } from '../../types';

export interface ThemePresetDefinition {
  id: PosterThemeId;
  name: string;
  category: string;
  palette: PosterColorPalette;
  bestFor: string;
}

export const THEME_PRESETS: Record<PosterThemeId, ThemePresetDefinition> = {
  ocean_blue: {
    id: 'ocean_blue',
    name: 'Đại Dương Xanh Thẳm (Ocean Blue)',
    category: 'Phiêu lưu & Biển cả',
    bestFor: 'Truyện phiêu lưu sông nước, biển cả, khám phá, Ông già và biển cả...',
    palette: {
      primaryColor: '#0ea5e9', // Deep Sky Blue
      secondaryColors: ['#0284c7', '#0369a1', '#38bdf8'],
      accentColor: '#f59e0b', // Sunset Amber Orange
      lightingColor: '#fbbf24', // Golden Sunlight
      atmosphericColor: '#0c4a6e', // Deep Abyss Cyan
      bgGradient: 'from-sky-950 via-slate-950 to-blue-950',
      cardBg: 'bg-sky-950/70 border-sky-800/40',
      textColor: 'text-sky-100',
      accentTextColor: 'text-amber-300',
    },
  },
  emerald_forest: {
    id: 'emerald_forest',
    name: 'Rừng Ngọc Bích (Emerald Forest)',
    category: 'Thiên nhiên & Sinh thái',
    bestFor: 'Động vật, rừng xanh, đồng quê, Dế Mèn, bảo vệ thiên nhiên...',
    palette: {
      primaryColor: '#10b981', // Emerald
      secondaryColors: ['#059669', '#047857', '#34d399'],
      accentColor: '#eab308', // Sunlit Dewdrop Gold
      lightingColor: '#fef08a', // Forest Ray Light
      atmosphericColor: '#064e3b', // Deep Jungle Green
      bgGradient: 'from-emerald-950 via-stone-950 to-green-950',
      cardBg: 'bg-emerald-950/70 border-emerald-800/40',
      textColor: 'text-emerald-100',
      accentTextColor: 'text-emerald-300',
    },
  },
  golden_warm: {
    id: 'golden_warm',
    name: 'Ánh Nắng Vàng Ấm (Golden Warmth)',
    category: 'Gia đình & Tâm hồn',
    bestFor: 'Tình cảm gia đình, thầy cô, mái trường, hạt giống tâm hồn...',
    palette: {
      primaryColor: '#f59e0b', // Warm Amber
      secondaryColors: ['#d97706', '#b45309', '#fbbf24'],
      accentColor: '#f43f5e', // Rose Coral
      lightingColor: '#fef3c7', // Morning Sun Beam
      atmosphericColor: '#78350f', // Warm Honey Brown
      bgGradient: 'from-amber-950 via-stone-950 to-yellow-950',
      cardBg: 'bg-amber-950/70 border-amber-800/40',
      textColor: 'text-amber-100',
      accentTextColor: 'text-amber-300',
    },
  },
  crimson_classic: {
    id: 'crimson_classic',
    name: 'Đỏ Sen & Hào Khí (Crimson Classic)',
    category: 'Lịch sử & Danh nhân',
    bestFor: 'Búp Sen Xanh, lịch sử hào hùng, danh nhân văn hóa, truyện lịch sử...',
    palette: {
      primaryColor: '#e11d48', // Lotus Crimson
      secondaryColors: ['#be123c', '#9f1239', '#fb7185'],
      accentColor: '#eab308', // Imperial Gold
      lightingColor: '#fde047', // Sunrise Gold
      atmosphericColor: '#881337', // Deep Lotus Shade
      bgGradient: 'from-rose-950 via-stone-950 to-red-950',
      cardBg: 'bg-rose-950/70 border-rose-800/40',
      textColor: 'text-rose-100',
      accentTextColor: 'text-amber-300',
    },
  },
  cosmic_purple: {
    id: 'cosmic_purple',
    name: 'Vũ Trụ Huyền Ảo (Cosmic Magic)',
    category: 'Khoa học & Huyền ảo',
    bestFor: 'Khoa học viễn tưởng, không gian vũ trụ, thế giới phép thuật, truyện cổ tích thần kỳ...',
    palette: {
      primaryColor: '#a855f7', // Mystic Violet
      secondaryColors: ['#9333ea', '#7e22ce', '#c084fc'],
      accentColor: '#38bdf8', // Starlight Cyan
      lightingColor: '#e0e7ff', // Nebula Glow
      atmosphericColor: '#3b0764', // Deep Cosmos Violet
      bgGradient: 'from-purple-950 via-slate-950 to-indigo-950',
      cardBg: 'bg-purple-950/70 border-purple-800/40',
      textColor: 'text-purple-100',
      accentTextColor: 'text-purple-300',
    },
  },
  sunset_adventure: {
    id: 'sunset_adventure',
    name: 'Hoàng Hôn Khám Phá (Sunset Adventure)',
    category: 'Du ký & Hành trình',
    bestFor: 'Những chuyến phiêu lưu vượt núi qua sông, hành trình tìm kho báu...',
    palette: {
      primaryColor: '#f97316', // Sunset Orange
      secondaryColors: ['#ea580c', '#c2410c', '#fb923c'],
      accentColor: '#06b6d4', // Contrast Cyan
      lightingColor: '#ffedd5', // Dusk Glow
      atmosphericColor: '#7c2d12', // Mountain Horizon
      bgGradient: 'from-orange-950 via-stone-950 to-amber-950',
      cardBg: 'bg-orange-950/70 border-orange-800/40',
      textColor: 'text-orange-100',
      accentTextColor: 'text-amber-300',
    },
  },
  vintage_parchment: {
    id: 'vintage_parchment',
    name: 'Trang Sách Cổ Điển (Vintage Classic)',
    category: 'Truyền thống & Cổ tích',
    bestFor: 'Kho tàng cổ tích, huyền thoại dân gian, ngụ ngôn kinh điển...',
    palette: {
      primaryColor: '#b45309', // Vintage Ochre
      secondaryColors: ['#92400e', '#78350f', '#d97706'],
      accentColor: '#15803d', // Jade Green
      lightingColor: '#fef3c7', // Candlelight Warmth
      atmosphericColor: '#451a03', // Antique Wood
      bgGradient: 'from-stone-950 via-amber-950/40 to-stone-950',
      cardBg: 'bg-stone-900/80 border-amber-900/50',
      textColor: 'text-amber-50',
      accentTextColor: 'text-amber-200',
    },
  },
  cyber_future: {
    id: 'cyber_future',
    name: 'Tương Lai Công Nghệ (Cyber Horizon)',
    category: 'Công nghệ & STEAM',
    bestFor: 'Sách robot, trí tuệ nhân tạo, lập trình, phát minh sáng chế...',
    palette: {
      primaryColor: '#06b6d4', // Electric Cyan
      secondaryColors: ['#0891b2', '#0e7490', '#22d3ee'],
      accentColor: '#a855f7', // Neon Magenta
      lightingColor: '#ecfeff', // Hologram Glow
      atmosphericColor: '#164e63', // Cyber Grid
      bgGradient: 'from-cyan-950 via-slate-950 to-stone-950',
      cardBg: 'bg-cyan-950/70 border-cyan-800/40',
      textColor: 'text-cyan-100',
      accentTextColor: 'text-cyan-300',
    },
  },
  magical_pastel: {
    id: 'magical_pastel',
    name: 'Khu Vườn Cổ Tích (Magical Pastel)',
    category: 'Lớp 1-2 & Mầm non',
    bestFor: 'Truyện tranh đáng yêu, mộng mơ, lứa tuổi lớp 1-2, màu sắc tươi vui...',
    palette: {
      primaryColor: '#ec4899', // Pink Blossom
      secondaryColors: ['#db2777', '#be185d', '#f472b6'],
      accentColor: '#38bdf8', // Sky Blue
      lightingColor: '#fdf2f8', // Soft Sunlight
      atmosphericColor: '#831843', // Velvet Violet
      bgGradient: 'from-pink-950 via-stone-950 to-purple-950',
      cardBg: 'bg-pink-950/70 border-pink-800/40',
      textColor: 'text-pink-100',
      accentTextColor: 'text-pink-300',
    },
  },
};

export function autoDetectThemePreset(genre = '', targetGrade = '', summary = ''): PosterThemeId {
  const g = `${genre} ${summary}`.toLowerCase();

  if (g.includes('biển') || g.includes('đại dương') || g.includes('sông') || g.includes('thủy thủ') || g.includes('cá voi')) {
    return 'ocean_blue';
  }
  if (g.includes('lịch sử') || g.includes('búp sen xanh') || g.includes('bác hồ') || g.includes('hào khí') || g.includes('chiến tranh')) {
    return 'crimson_classic';
  }
  if (g.includes('thiên nhiên') || g.includes('dế mèn') || g.includes('côn trùng') || g.includes('rừng') || g.includes('động vật') || g.includes('môi trường')) {
    return 'emerald_forest';
  }
  if (g.includes('vũ trụ') || g.includes('phép thuật') || g.includes('phù thủy') || g.includes('huyền bí') || g.includes('thần thoại')) {
    return 'cosmic_purple';
  }
  if (g.includes('robot') || g.includes('khoa học') || g.includes('steam') || g.includes('phát minh') || g.includes('công nghệ')) {
    return 'cyber_future';
  }
  if (targetGrade.includes('Lớp 1') || targetGrade.includes('Lớp 2') || g.includes('mẫu giáo') || g.includes('đáng yêu')) {
    return 'magical_pastel';
  }
  if (g.includes('phiêu lưu') || g.includes('khám phá') || g.includes('kho báu') || g.includes('hành trình')) {
    return 'sunset_adventure';
  }
  if (g.includes('cổ tích') || g.includes('ngụ ngôn') || g.includes('truyền thuyết') || g.includes('dân gian')) {
    return 'vintage_parchment';
  }
  return 'golden_warm';
}