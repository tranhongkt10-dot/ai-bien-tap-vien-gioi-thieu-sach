import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Edit3, ArrowRight, BookOpen, User, Building, Tag, Target, Sparkles, RefreshCcw } from 'lucide-react';
import { BookMetadata, BookDNA } from '../types';

interface Step2Props {
  metadata: BookMetadata;
  dna: BookDNA;
  onConfirm: (updatedMetadata: BookMetadata) => void;
  onBackToSource: () => void;
}

export const Step2VerificationTable: React.FC<Step2Props> = ({
  metadata,
  dna,
  onConfirm,
  onBackToSource,
}) => {
  const [editedMetadata, setEditedMetadata] = useState<BookMetadata>({ ...metadata });
  const [isEditing, setIsEditing] = useState(false);
  const [highlightInput, setHighlightInput] = useState(metadata.highlights.join('\n'));

  const handleSaveEdit = () => {
    const updatedHighlights = highlightInput
      .split('\n')
      .map((h) => h.trim())
      .filter((h) => h.length > 0);

    setEditedMetadata({
      ...editedMetadata,
      highlights: updatedHighlights,
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-stone-900 border border-amber-800/40 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-800/50">
            <CheckCircle2 className="w-3.5 h-3.5" /> BƯỚC 1 - NHẬN DIỆN & KIỂM CHỨNG DỮ LIỆU
          </div>
          <h2 className="text-xl font-bold font-serif text-amber-100">
            Bảng Xác Nhận Thông Tin Sách Trước Khi Biên Tập
          </h2>
          <p className="text-xs text-stone-300">
            Nguyên tắc tối cao: "Thà không viết còn hơn viết sai. Thà hỏi lại còn hơn tự đoán."
          </p>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="self-start sm:self-center bg-stone-800 hover:bg-stone-700 text-amber-200 text-xs px-4 py-2 rounded-xl border border-stone-700 transition flex items-center gap-2 font-medium"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{isEditing ? 'Hủy Sửa' : 'Sửa Thông Tin'}</span>
        </button>
      </div>

      {/* OCR Warnings if present */}
      {editedMetadata.ocrWarnings && editedMetadata.ocrWarnings.length > 0 && (
        <div className="bg-amber-950/40 border border-amber-600/50 rounded-2xl p-4 text-xs text-amber-200 space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Cảnh Báo Nhận Diện OCR Từ File PDF:
          </div>
          <ul className="list-disc list-inside space-y-1 text-stone-300">
            {editedMetadata.ocrWarnings.map((warning, idx) => (
              <li key={idx}>{warning}</li>
            ))}
          </ul>
          <p className="text-[11px] text-amber-300/80 italic mt-1">
            Vui lòng kiểm tra kỹ tên sách, tác giả và dịch giả trước khi nhấn xác nhận.
          </p>
        </div>
      )}

      {/* Verification Card / Table */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-6">
        {!isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-amber-500" /> TÊN SÁCH:
                </span>
                <p className="text-lg font-bold font-serif text-stone-100">{editedMetadata.title}</p>
              </div>

              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-4 h-4 text-amber-500" /> TÁC GIẢ:
                </span>
                <p className="text-base font-semibold text-stone-200">{editedMetadata.author}</p>
              </div>

              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-4 h-4 text-stone-400" /> DỊCH GIẢ / BIÊN TẬP:
                </span>
                <p className="text-sm text-stone-300">{editedMetadata.translator || 'Không có (Tác phẩm Việt Nam)'}</p>
              </div>

              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-amber-500" /> NHÀ XUẤT BẢN:
                </span>
                <p className="text-sm text-stone-300">
                  {editedMetadata.publisher || 'NXB Kim Đồng'} ({editedMetadata.publishYear || '2022'})
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-amber-500" /> THỂ LOẠI:
                </span>
                <p className="text-sm font-semibold text-stone-200">{editedMetadata.genre}</p>
              </div>

              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-amber-500" /> ĐỐI TƯỢNG PHÙ HỢP:
                </span>
                <p className="text-sm text-stone-200">{editedMetadata.targetAudience}</p>
              </div>

              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 space-y-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> 3–5 CHI TIẾT NỔI BẬT:
                </span>
                <ul className="space-y-1.5 text-xs text-stone-300">
                  {editedMetadata.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-500 font-bold">•</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          /* Editable Mode */
          <div className="space-y-4">
            <h3 className="font-bold text-amber-200 text-sm border-b border-stone-800 pb-2">
              Chỉnh Sửa Thông Tin Sách Cho Đúng Thực Tế:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-stone-400 mb-1">Tên Sách:</label>
                <input
                  type="text"
                  value={editedMetadata.title}
                  onChange={(e) => setEditedMetadata({ ...editedMetadata, title: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-lg p-2.5 text-sm text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs text-stone-400 mb-1">Tác Giả:</label>
                <input
                  type="text"
                  value={editedMetadata.author}
                  onChange={(e) => setEditedMetadata({ ...editedMetadata, author: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-lg p-2.5 text-sm text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs text-stone-400 mb-1">Dịch Giả / Biên Tập:</label>
                <input
                  type="text"
                  value={editedMetadata.translator || ''}
                  onChange={(e) => setEditedMetadata({ ...editedMetadata, translator: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-lg p-2.5 text-sm text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs text-stone-400 mb-1">Nhà Xuất Bản:</label>
                <input
                  type="text"
                  value={editedMetadata.publisher || ''}
                  onChange={(e) => setEditedMetadata({ ...editedMetadata, publisher: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-lg p-2.5 text-sm text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs text-stone-400 mb-1">Thể Loại:</label>
                <input
                  type="text"
                  value={editedMetadata.genre}
                  onChange={(e) => setEditedMetadata({ ...editedMetadata, genre: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-lg p-2.5 text-sm text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs text-stone-400 mb-1">Đối Tượng Phù Hợp:</label>
                <input
                  type="text"
                  value={editedMetadata.targetAudience}
                  onChange={(e) => setEditedMetadata({ ...editedMetadata, targetAudience: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-lg p-2.5 text-sm text-stone-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-stone-400 mb-1">3–5 Chi Tiết Nổi Bật (Mỗi dòng một chi tiết):</label>
              <textarea
                rows={4}
                value={highlightInput}
                onChange={(e) => setHighlightInput(e.target.value)}
                className="w-full bg-stone-950 border border-stone-700 rounded-lg p-2.5 text-sm text-stone-100 font-sans"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-stone-800 text-stone-300 rounded-xl text-xs"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs"
              >
                Lưu Thay Đổi
              </button>
            </div>
          </div>
        )}

        {/* Question & Actions */}
        <div className="border-t border-stone-800 pt-6 space-y-4">
          <div className="text-center space-y-1">
            <h3 className="text-base font-bold text-amber-200">
              Thông tin trên đã chính xác với cuốn sách chưa?
            </h3>
            <p className="text-xs text-stone-400">
              Chỉ khi thông tin hoàn toàn chính xác, AI mới bắt đầu phân tích "DNA" và biên tập văn bài.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={onBackToSource}
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-stone-700 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <RefreshCcw className="w-4 h-4" />
              <span>[↻ KIỂM TRA LẠI / CHỌN SÁCH KHÁC]</span>
            </button>

            <button
              onClick={() => onConfirm(editedMetadata)}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-sm font-bold shadow-lg shadow-amber-950/50 flex items-center justify-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-200" />
              <span>[✓ XÁC NHẬN – TIẾP TỤC CẤU HÌNH]</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
