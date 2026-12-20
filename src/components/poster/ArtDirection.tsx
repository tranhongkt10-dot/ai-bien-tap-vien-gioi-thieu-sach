import React from 'react';
import { Palette, Compass, Sliders, Sparkles, Check, LayoutGrid, Image as ImageIcon } from 'lucide-react';
import {
  PosterArtStyle,
  PosterCompositionType,
  PosterThemeId,
  PosterAspectRatio,
} from '../../types';
import { ART_STYLE_DEFINITIONS } from '../../utils/poster/artDirectionEngine';
import { COMPOSITION_DEFINITIONS } from '../../utils/poster/compositionEngine';
import { THEME_PRESETS } from '../../utils/poster/colorEngine';

interface ArtDirectionProps {
  selectedStyle: PosterArtStyle;
  onSelectStyle: (style: PosterArtStyle) => void;
  selectedComposition: PosterCompositionType;
  onSelectComposition: (comp: PosterCompositionType) => void;
  selectedTheme: PosterThemeId;
  onSelectTheme: (theme: PosterThemeId) => void;
  aspectRatio: PosterAspectRatio;
  onSelectAspectRatio: (ratio: PosterAspectRatio) => void;
  customNotes: string;
  onCustomNotesChange: (notes: string) => void;
}

export const ArtDirection: React.FC<ArtDirectionProps> = ({
  selectedStyle,
  onSelectStyle,
  selectedComposition,
  onSelectComposition,
  selectedTheme,
  onSelectTheme,
  aspectRatio,
  onSelectAspectRatio,
  customNotes,
  onCustomNotesChange,
}) => {
  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
              <span>Định Hướng Nghệ Thuật, Bố Cục & Bảng Màu (Art Direction)</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                14 STYLES • 9 COMPOSITIONS
              </span>
            </h3>
            <p className="text-xs text-stone-400">
              Tùy biến phong cách minh họa tranh truyện, góc phối cảnh và hòa sắc điện ảnh
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 1: 14 ART STYLES */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>1. Phong Cách Minh Họa (Art Style - 14 Phong Cách)</span>
          </label>
          <span className="text-[11px] text-amber-300 font-mono">
            {ART_STYLE_DEFINITIONS[selectedStyle]?.name}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
          {Object.values(ART_STYLE_DEFINITIONS).map((style) => {
            const isSelected = selectedStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onSelectStyle(style.id)}
                className={`text-left p-3 rounded-xl border transition flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-950/70 border-amber-500 shadow-md ring-1 ring-amber-500/40'
                    : 'bg-stone-950/60 border-stone-800/80 hover:bg-stone-900 hover:border-stone-700'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-bold font-serif"
                      style={{ color: isSelected ? '#fef3c7' : style.previewColor }}
                    >
                      {style.vietnameseTitle}
                    </span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center text-[10px] font-bold">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-stone-400 line-clamp-2 leading-relaxed">
                    {style.tagline}
                  </p>
                </div>
                <div className="mt-2 pt-1.5 border-t border-stone-800/50 flex items-center justify-between text-[9px] text-stone-500">
                  <span className="truncate">{style.recommendedFor.slice(0, 30)}...</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: 9 COMPOSITION TYPES */}
      <div className="space-y-2.5 pt-3 border-t border-stone-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span>2. Cấu Trúc Bố Cục Thị Giác (Composition Archetypes - 9 Bố Cục)</span>
          </label>
          <span className="text-[11px] text-sky-300 font-mono">
            {COMPOSITION_DEFINITIONS[selectedComposition]?.name}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {Object.values(COMPOSITION_DEFINITIONS).map((comp) => {
            const isSelected = selectedComposition === comp.id;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => onSelectComposition(comp.id)}
                className={`text-left p-3 rounded-xl border transition ${
                  isSelected
                    ? 'bg-sky-950/70 border-sky-500 shadow-md ring-1 ring-sky-500/40'
                    : 'bg-stone-950/60 border-stone-800/80 hover:bg-stone-900 hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-stone-100">
                    {comp.vietnameseTitle}
                  </span>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-sky-500 text-stone-950 flex items-center justify-center text-[10px] font-bold">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-stone-400 line-clamp-2 leading-relaxed">
                  {comp.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: 9 COLOR PALETTE THEMES & ASPECT RATIO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-3 border-t border-stone-800">
        {/* Color Presets */}
        <div className="lg:col-span-2 space-y-2">
          <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-amber-400" />
            <span>3. Bảng Màu Hòa Sắc (5-Color Palette Presets)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.values(THEME_PRESETS).map((theme) => {
              const isSelected = selectedTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onSelectTheme(theme.id)}
                  className={`p-2 rounded-xl border text-left transition flex items-center gap-2 ${
                    isSelected
                      ? 'bg-stone-800 border-amber-400 ring-1 ring-amber-400/40'
                      : 'bg-stone-950/60 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0 shadow-inner"
                    style={{ backgroundColor: theme.palette.primaryColor }}
                  />
                  <div className="truncate">
                    <p className="text-[11px] font-semibold text-stone-200 truncate">
                      {theme.name.split(' (')[0]}
                    </p>
                    <span className="text-[9px] text-stone-400 block truncate">{theme.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Aspect Ratio & Custom Notes */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>4. Tỷ Lệ Khung Hình Poster</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {(['2:3', '3:4', '1:1', '16:9'] as PosterAspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onSelectAspectRatio(ratio)}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition ${
                    aspectRatio === ratio
                      ? 'bg-emerald-700 text-white border-emerald-400 shadow-sm'
                      : 'bg-stone-950/80 text-stone-400 border-stone-800 hover:text-stone-200'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>5. Ghi Chú Đạo Diễn Nghệ Thuật (Tùy Chọn)</span>
            </label>
            <input
              type="text"
              value={customNotes}
              onChange={(e) => onCustomNotesChange(e.target.value)}
              placeholder="VD: Nhấn mạnh ánh sáng bình minh rực rỡ, thêm cánh chim hải âu..."
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
