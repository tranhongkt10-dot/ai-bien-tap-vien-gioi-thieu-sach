import React, { useState } from 'react';
import { Eye, Layers, Sparkles, User, Compass, Sun, Heart, Edit2, Check, CloudRain } from 'lucide-react';
import { PosterHeroScene, PosterDepthLayers } from '../../types';

interface HeroSceneProps {
  heroScene: PosterHeroScene;
  depthLayers: PosterDepthLayers;
  onUpdateHeroScene: (updated: PosterHeroScene) => void;
  onUpdateDepthLayers: (updated: PosterDepthLayers) => void;
}

export const HeroScene: React.FC<HeroSceneProps> = ({
  heroScene,
  depthLayers,
  onUpdateHeroScene,
  onUpdateDepthLayers,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [sceneData, setSceneData] = useState<PosterHeroScene>(heroScene);
  const [depthData, setDepthData] = useState<PosterDepthLayers>(depthLayers);

  const handleSave = () => {
    onUpdateHeroScene(sceneData);
    onUpdateDepthLayers(depthData);
    setIsEditing(false);
  };

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
              <span>Cảnh Điểm Nhấn (Hero Scene) & Chiều Sâu 3 Lớp (Depth Engine)</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                3-LAYER DEPTH
              </span>
            </h3>
            <p className="text-xs text-stone-400">
              Phân bổ nhân vật, tiền cảnh, trung cảnh và hậu cảnh tạo không gian điện ảnh sống động
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (isEditing) handleSave();
            else setIsEditing(true);
          }}
          className={\`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border \${
            isEditing
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
              : 'bg-stone-800 hover:bg-stone-700 text-amber-300 border-stone-700'
          }\`}
        >
          {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
          <span>{isEditing ? 'Lưu Thiết Kế Cảnh' : 'Chỉnh Sửa Chi Tiết Cảnh'}</span>
        </button>
      </div>

      {/* SECTION 1: HERO SCENE SUMMARY */}
      <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Cảnh Chính Của Poster (Hero Scene Narrative)
          </span>
          <span className="text-[11px] text-stone-400 font-mono">Visual Hook 3s</span>
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <textarea
              rows={2}
              value={sceneData.description}
              onChange={(e) => setSceneData({ ...sceneData, description: e.target.value })}
              className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
              placeholder="Mô tả cảnh chính..."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={sceneData.visualFocalPoint}
                onChange={(e) => setSceneData({ ...sceneData, visualFocalPoint: e.target.value })}
                placeholder="Điểm tụ thị giác..."
                className="bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
              />
              <input
                type="text"
                value={sceneData.emotionalImpression}
                onChange={(e) => setSceneData({ ...sceneData, emotionalImpression: e.target.value })}
                placeholder="Ấn tượng cảm xúc..."
                className="bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-stone-200 leading-relaxed font-serif text-[13px] bg-stone-900/50 p-3 rounded-lg border border-stone-800">
              "{heroScene.description || 'Chưa thiết lập mô tả cảnh chính.'}"
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-900 text-amber-200 text-[11px] border border-stone-800">
                <Sun className="w-3 h-3 text-amber-400" /> Điểm tụ: {heroScene.visualFocalPoint || 'Trung tâm'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-900 text-rose-200 text-[11px] border border-stone-800">
                <Heart className="w-3 h-3 text-rose-400" /> Cảm xúc: {heroScene.emotionalImpression || 'Kỳ diệu'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: 3-LAYER DEPTH CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Layer 1: Foreground */}
        <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between pb-1 border-b border-stone-800/60">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-400" /> 1. Tiền Cảnh (Foreground)
            </span>
            <span className="text-[10px] font-mono text-stone-500">LAYER 1</span>
          </div>
          <p className="text-[10px] text-stone-400">Nhân vật, hoa cỏ, mạn thuyền, sách mở cận cảnh</p>
          {isEditing ? (
            <textarea
              rows={3}
              value={depthData.foreground}
              onChange={(e) => setDepthData({ ...depthData, foreground: e.target.value })}
              className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200"
            />
          ) : (
            <p className="text-xs text-stone-200 leading-relaxed">{depthLayers.foreground || 'Đang thiết lập...'}</p>
          )}
        </div>

        {/* Layer 2: Midground */}
        <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between pb-1 border-b border-stone-800/60">
            <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-sky-400" /> 2. Trung Cảnh (Midground)
            </span>
            <span className="text-[10px] font-mono text-stone-500">LAYER 2</span>
          </div>
          <p className="text-[10px] text-stone-400">Không gian tương tác, hành động diễn ra câu chuyện</p>
          {isEditing ? (
            <textarea
              rows={3}
              value={depthData.midground}
              onChange={(e) => setDepthData({ ...depthData, midground: e.target.value })}
              className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200"
            />
          ) : (
            <p className="text-xs text-stone-200 leading-relaxed">{depthLayers.midground || 'Đang thiết lập...'}</p>
          )}
        </div>

        {/* Layer 3: Background */}
        <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between pb-1 border-b border-stone-800/60">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-emerald-400" /> 3. Hậu Cảnh (Background)
            </span>
            <span className="text-[10px] font-mono text-stone-500">LAYER 3</span>
          </div>
          <p className="text-[10px] text-stone-400">Bầu trời, chân trời xa, núi non, thành phố cổ</p>
          {isEditing ? (
            <textarea
              rows={3}
              value={depthData.background}
              onChange={(e) => setDepthData({ ...depthData, background: e.target.value })}
              className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200"
            />
          ) : (
            <p className="text-xs text-stone-200 leading-relaxed">{depthLayers.background || 'Đang thiết lập...'}</p>
          )}
        </div>
      </div>

      {/* Atmospheric Layer */}
      <div className="bg-stone-950/60 border border-stone-800/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-amber-200">
          <CloudRain className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>
            <strong>Lớp Không Khí Nghệ Thuật (Atmosphere):</strong>{' '}
            {depthLayers.atmosphericLayer || 'Ánh sáng vàng ấm điện ảnh, bụi sao lấp lánh, sương mờ dịu mắt'}
          </span>
        </div>
      </div>
    </div>
  );
};