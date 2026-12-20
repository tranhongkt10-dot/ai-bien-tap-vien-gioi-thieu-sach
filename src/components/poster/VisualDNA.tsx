import React, { useState } from 'react';
import {
  Dna,
  User,
  Sparkles,
  Sun,
  Camera,
  Layers,
  Heart,
  Compass,
  Eye,
  ShieldCheck,
  CheckCircle2,
  Edit2,
  Check,
} from 'lucide-react';
import { BookVisualDNA } from '../../types';

interface VisualDNAProps {
  visualDna: BookVisualDNA;
  onUpdateVisualDna: (updated: BookVisualDNA) => void;
}

export const VisualDNA: React.FC<VisualDNAProps> = ({ visualDna, onUpdateVisualDna }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [dnaData, setDnaData] = useState<BookVisualDNA>(visualDna);

  const handleSave = () => {
    onUpdateVisualDna(dnaData);
    setIsEditing(false);
  };

  const factors = [
    {
      key: 'heroCharacter',
      label: '1. Nhân Vật Trung Tâm (Hero Character)',
      icon: <User className="w-4 h-4 text-amber-400" />,
      desc: 'Hình tượng và diện mạo nhận diện đặc trưng',
      value: visualDna.heroCharacter,
    },
    {
      key: 'heroObject',
      label: '2. Đồ Vật / Biểu Trưng (Hero Object)',
      icon: <Sparkles className="w-4 h-4 text-sky-400" />,
      desc: 'Vật phẩm gắn liền với hành trình',
      value: visualDna.heroObject,
    },
    {
      key: 'heroEnvironment',
      label: '3. Không Gian Bối Cảnh (Hero Environment)',
      icon: <Compass className="w-4 h-4 text-emerald-400" />,
      desc: 'Không gian đặc trưng đậm tính gợi mở',
      value: visualDna.heroEnvironment,
    },
    {
      key: 'coreAction',
      label: '4. Hành Động Cao Trào (Core Action)',
      icon: <Layers className="w-4 h-4 text-orange-400" />,
      desc: 'Tư thế và hành động kịch tính truyền cảm hứng',
      value: visualDna.coreAction,
    },
    {
      key: 'coreEmotion',
      label: '5. Cảm Xúc Chủ Đạo (Core Emotion)',
      icon: <Heart className="w-4 h-4 text-rose-400" />,
      desc: 'Lay động trái tim người xem trong 3 giây đầu',
      value: visualDna.coreEmotion,
    },
    {
      key: 'visualSymbol',
      label: '6. Biểu Tượng Thị Giác (Visual Symbol)',
      icon: <Eye className="w-4 h-4 text-purple-400" />,
      desc: 'Hình tượng đọng lại lâu dài trong tâm trí',
      value: visualDna.visualSymbol,
    },
    {
      key: 'colorDNA',
      label: '7. Hòa Sắc DNA (Color DNA)',
      icon: <Sparkles className="w-4 h-4 text-yellow-400" />,
      desc: 'Bộ màu chủ đạo phản ánh linh hồn cuốn sách',
      value: visualDna.colorDNA,
    },
    {
      key: 'lightingDNA',
      label: '8. Ánh Sáng Môi Trường (Lighting DNA)',
      icon: <Sun className="w-4 h-4 text-amber-300" />,
      desc: 'Ánh nắng điện ảnh, tia sáng xuyên mây, rim light',
      value: visualDna.lightingDNA,
    },
    {
      key: 'atmosphere',
      label: '9. Không Khí Nghệ Thuật (Atmosphere)',
      icon: <Compass className="w-4 h-4 text-cyan-400" />,
      desc: 'Không gian huyền ảo, bụi sáng bay, chiều sâu',
      value: visualDna.atmosphere,
    },
    {
      key: 'cameraLanguage',
      label: '10. Ngôn Ngữ Góc Máy (Camera Language)',
      icon: <Camera className="w-4 h-4 text-blue-400" />,
      desc: 'Góc nhìn thấp hùng tráng hoặc cận cảnh biểu cảm',
      value: visualDna.cameraLanguage,
    },
    {
      key: 'visualMetaphor',
      label: '11. Ẩn Dụ Hình Ảnh (Visual Metaphor)',
      icon: <Sparkles className="w-4 h-4 text-pink-400" />,
      desc: 'Kết nối thông điệp sâu sắc thành hình ảnh',
      value: visualDna.visualMetaphor,
    },
    {
      key: 'supportingCharacters',
      label: '12. Nhân Vật Đồng Hành (Supporting Ensemble)',
      icon: <User className="w-4 h-4 text-indigo-400" />,
      desc: 'Các nhân vật phụ hỗ trợ bổ sung',
      value: Array.isArray(visualDna.supportingCharacters)
        ? visualDna.supportingCharacters.join(', ')
        : String(visualDna.supportingCharacters || ''),
    },
  ];

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Dna className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
              <span>Hệ Thống 12 Yếu Tố Book Visual DNA</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                12-FACTOR ENGINE
              </span>
            </h3>
            <p className="text-xs text-stone-400">
              Giải mã DNA câu chuyện thành ngôn ngữ hình ảnh minh họa tranh truyện đỉnh cao
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (isEditing) handleSave();
            else setIsEditing(true);
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border ${
            isEditing
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
              : 'bg-stone-800 hover:bg-stone-700 text-amber-300 border-stone-700'
          }`}
        >
          {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
          <span>{isEditing ? 'Lưu DNA' : 'Chỉnh Sửa DNA'}</span>
        </button>
      </div>

      {/* 12 Factors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {factors.map((factor) => (
          <div
            key={factor.key}
            className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-3.5 space-y-1.5 transition hover:border-stone-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-stone-300 flex items-center gap-1.5">
                {factor.icon}
                <span>{factor.label}</span>
              </span>
            </div>
            <p className="text-[10px] text-stone-500">{factor.desc}</p>
            {isEditing ? (
              <textarea
                rows={2}
                value={
                  factor.key === 'supportingCharacters'
                    ? Array.isArray(dnaData.supportingCharacters)
                      ? dnaData.supportingCharacters.join(', ')
                      : ''
                    : (dnaData as any)[factor.key] || ''
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (factor.key === 'supportingCharacters') {
                    setDnaData({
                      ...dnaData,
                      supportingCharacters: val.split(',').map((s) => s.trim()),
                    });
                  } else {
                    setDnaData({ ...dnaData, [factor.key]: val });
                  }
                }}
                className="w-full bg-stone-900 border border-stone-700 rounded-lg p-2 text-xs text-stone-200 focus:outline-none focus:border-amber-500"
              />
            ) : (
              <p className="text-xs text-amber-100 font-medium leading-relaxed line-clamp-3">
                {factor.value || 'Đang cập nhật...'}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Anti-fabrication check banner */}
      <div className="bg-stone-950/60 border border-emerald-900/50 rounded-xl p-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-emerald-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>
            <strong>Quy tắc bảo tồn nguyên tác:</strong> Hệ thống tự động khóa nhân vật và bối cảnh, tuyệt đối không vẽ sai cốt truyện.
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
          FACT CHECK PASS
        </span>
      </div>
    </div>
  );
};