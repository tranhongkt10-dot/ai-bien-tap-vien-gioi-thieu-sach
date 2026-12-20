import React, { useState } from 'react';
import { BookOpen, User, Tag, Award, Edit3, Lock, Check, ShieldAlert, FileText, Sparkles } from 'lucide-react';
import { BookMetadata, BookDNA } from '../../types';

interface PosterInputProps {
  metadata: BookMetadata;
  dna: BookDNA;
  onUpdateMetadata: (updated: BookMetadata) => void;
  onUpdateDna: (updated: BookDNA) => void;
}

export const PosterInput: React.FC<PosterInputProps> = ({
  metadata,
  dna,
  onUpdateMetadata,
  onUpdateDna,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: metadata.title || '',
    author: metadata.author || '',
    genre: metadata.genre || '',
    targetAudience: metadata.targetAudience || 'Khối 1-5 Tiểu học',
    publisher: metadata.publisher || '',
    setting: dna.setting || '',
    centralCharacter: dna.centralCharacter || '',
    evokingMoment: dna.evokingMoment || '',
    highlightsText: (metadata.highlights || []).join('\n'),
  });

  const handleSave = () => {
    onUpdateMetadata({
      ...metadata,
      title: formData.title,
      author: formData.author,
      genre: formData.genre,
      targetAudience: formData.targetAudience,
      publisher: formData.publisher,
      highlights: formData.highlightsText.split('\n').filter((h) => h.trim().length > 0),
    });

    onUpdateDna({
      ...dna,
      setting: formData.setting,
      centralCharacter: formData.centralCharacter,
      evokingMoment: formData.evokingMoment,
    });

    setIsEditing(false);
  };

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
              <span>Thông Tin Tác Phẩm & Khóa Dữ Liệu Nguyên Tác (Fact Lock)</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" /> FACT LOCKED
              </span>
            </h3>
            <p className="text-xs text-stone-400">
              Đồng bộ dữ liệu chính xác từ bài biên tập sách • Bảo đảm không bịa đặt cốt truyện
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
          {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
          <span>{isEditing ? 'Lưu Thông Tin' : 'Chỉnh Sửa Chi Tiết'}</span>
        </button>
      </div>

      {/* Content View / Edit Grid */}
      {isEditing ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-400">Tên tác phẩm / Sách</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-400">Tác giả</label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-400">Thể loại</label>
            <input
              type="text"
              value={formData.genre}
              onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-400">Nhân vật trung tâm</label>
            <input
              type="text"
              value={formData.centralCharacter}
              onChange={(e) => setFormData({ ...formData, centralCharacter: e.target.value })}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-400">Bối cảnh chính</label>
            <input
              type="text"
              value={formData.setting}
              onChange={(e) => setFormData({ ...formData, setting: e.target.value })}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-400">Đối tượng độc giả</label>
            <input
              type="text"
              value={formData.targetAudience}
              onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 space-y-1">
            <label className="text-[11px] font-bold text-stone-400">Điểm nổi bật / Thông điệp (Mỗi dòng 1 ý)</label>
            <textarea
              rows={2}
              value={formData.highlightsText}
              onChange={(e) => setFormData({ ...formData, highlightsText: e.target.value })}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-stone-950/60 p-3 rounded-xl border border-stone-800/80 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-amber-400" /> Tác Phẩm
            </span>
            <p className="font-bold text-stone-100 font-serif text-sm">{metadata.title}</p>
            <p className="text-stone-400">Tác giả: {metadata.author}</p>
          </div>

          <div className="bg-stone-950/60 p-3 rounded-xl border border-stone-800/80 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
              <User className="w-3 h-3 text-amber-400" /> Nhân Vật Trung Tâm
            </span>
            <p className="font-semibold text-amber-200">{dna.centralCharacter || 'Nhân vật chính'}</p>
            <p className="text-stone-400 truncate">{dna.supportingCharacters?.join(', ') || 'Nhân vật phụ'}</p>
          </div>

          <div className="bg-stone-950/60 p-3 rounded-xl border border-stone-800/80 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
              <Tag className="w-3 h-3 text-amber-400" /> Bối Cảnh & Thể Loại
            </span>
            <p className="font-semibold text-stone-200">{metadata.genre || 'Truyện thiếu nhi'}</p>
            <p className="text-stone-400 truncate">{dna.setting || 'Không gian truyện'}</p>
          </div>

          <div className="bg-stone-950/60 p-3 rounded-xl border border-stone-800/80 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
              <Award className="w-3 h-3 text-amber-400" /> Đối Tượng & NXB
            </span>
            <p className="font-semibold text-stone-200">{metadata.targetAudience || 'Khối Tiểu học'}</p>
            <p className="text-stone-400 truncate">{metadata.publisher || 'NXB Kim Đồng / GDVN'}</p>
          </div>
        </div>
      )}
    </div>
  );
};