import React, { useState, useEffect } from 'react';
import { School, User, Check, RotateCcw, Save, Sparkles, Building, Bookmark, Info, ChevronDown, ChevronUp } from 'lucide-react';
import {
  SchoolLibrarySettings,
  DEFAULT_LIBRARY_SETTINGS,
  PRESET_SCHOOLS,
  PRESET_LIBRARIANS,
  LIBRARIAN_AFFILIATIONS,
  SCHOOL_PRESET_DETAILS,
} from '../types';
import { getSavedLibrarySettings, saveLibrarySettings, resetLibrarySettings } from '../utils/librarySettings';

interface SchoolSettingsCardProps {
  onSettingsChange?: (settings: SchoolLibrarySettings) => void;
  onUpdateSettings?: (settings: SchoolLibrarySettings) => void;
  initialSettings?: SchoolLibrarySettings;
  compact?: boolean;
  defaultExpanded?: boolean;
}

export const SchoolSettingsCard: React.FC<SchoolSettingsCardProps> = ({
  onSettingsChange,
  onUpdateSettings,
  initialSettings,
  compact = false,
  defaultExpanded = false,
}) => {
  const [settings, setSettings] = useState<SchoolLibrarySettings>(initialSettings || getSavedLibrarySettings());
  const [isEditing, setIsEditing] = useState(defaultExpanded);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    } else {
      const current = getSavedLibrarySettings();
      setSettings(current);
    }
  }, [initialSettings]);

  const notifyChange = (updated: SchoolLibrarySettings) => {
    if (onSettingsChange) onSettingsChange(updated);
    if (onUpdateSettings) onUpdateSettings(updated);
  };

  const handleFieldChange = (field: keyof SchoolLibrarySettings, value: string) => {
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    // Automatically persist to localStorage so any change takes immediate effect
    saveLibrarySettings(updated);
    notifyChange(updated);
  };

  const handleSelectSchool = (school: string) => {
    const details = SCHOOL_PRESET_DETAILS[school];
    const isCurrentLibrarianInSchool = details?.allLibrarians.includes(settings.librarianName);
    const targetLibrarian = isCurrentLibrarianInSchool ? settings.librarianName : (details?.defaultLibrarian || settings.librarianName);

    const updated: SchoolLibrarySettings = {
      ...settings,
      schoolName: school,
      librarianName: targetLibrarian,
    };
    setSettings(updated);
    saveLibrarySettings(updated);
    notifyChange(updated);
  };

  const handleSelectLibrarian = (libName: string) => {
    const affiliation = LIBRARIAN_AFFILIATIONS[libName];
    const targetSchool = affiliation?.school || settings.schoolName;

    const updated: SchoolLibrarySettings = {
      ...settings,
      librarianName: libName,
      schoolName: targetSchool,
    };
    setSettings(updated);
    saveLibrarySettings(updated);
    notifyChange(updated);
  };

  const handleSaveExplicit = () => {
    const saved = saveLibrarySettings(settings);
    setSettings(saved);
    notifyChange(saved);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetDefault = () => {
    const def = resetLibrarySettings();
    setSettings(def);
    notifyChange(def);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const titleOptions = [
    'NVTV',
    'Cán bộ Thư viện',
    'Cô Thủ thư',
    'Thầy Thủ thư',
    'Phụ trách Thư viện',
    'Giáo viên - NVTV',
  ];

  return (
    <div className="bg-gradient-to-r from-amber-950/40 via-stone-900 to-amber-950/30 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4 print:hidden transition-all">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/30 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center">
            <Building className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold text-amber-100 font-sans flex items-center gap-1.5">
                🏫 Thông Tin Xuất Bản: {settings.schoolName}
              </h3>
              <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
                {settings.librarianTitle || 'NVTV'}: {settings.librarianName}
              </span>
            </div>
            <p className="text-[11px] text-stone-400">
              Chọn nhanh đơn vị trường học & cán bộ phụ trách hoặc tùy chỉnh theo nhu cầu của bạn.
            </p>
          </div>
        </div>

        {/* Toggle Edit Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border cursor-pointer ${
              isEditing
                ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                : 'bg-stone-800 hover:bg-stone-700 text-amber-200 border-stone-700'
            }`}
          >
            <span>{isEditing ? 'Thu gọn' : '✏️ Chọn / Đổi Trường & NVTV'}</span>
            {isEditing ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Editing Form */}
      {isEditing && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          {/* Quick preset selector buttons */}
          <div className="space-y-3 bg-stone-950/70 p-3.5 rounded-xl border border-stone-800">
            {/* Quick School Selection */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                <School className="w-3.5 h-3.5 text-amber-400" /> Chọn nhanh Trường học:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_SCHOOLS.map((school) => {
                  const isSelected = settings.schoolName === school;
                  const details = SCHOOL_PRESET_DETAILS[school];
                  return (
                    <button
                      key={school}
                      type="button"
                      onClick={() => handleSelectSchool(school)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 border ${
                        isSelected
                          ? 'bg-amber-600 text-white border-amber-500 shadow-sm ring-1 ring-amber-400'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800 hover:text-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-amber-200" />}
                      <span className="font-semibold">{school}</span>
                      {details && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-normal ${
                          isSelected ? 'bg-amber-800/80 text-amber-100' : 'bg-stone-800 text-stone-400'
                        }`}>
                          {details.shortBadge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Librarian Selection */}
            <div className="space-y-1.5 pt-2 border-t border-stone-800/80">
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-amber-400" /> Chọn nhanh Cán bộ / NVTV:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_LIBRARIANS.map((libName) => {
                  const isSelected = settings.librarianName === libName;
                  const affil = LIBRARIAN_AFFILIATIONS[libName];
                  return (
                    <button
                      key={libName}
                      type="button"
                      onClick={() => handleSelectLibrarian(libName)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 border ${
                        isSelected
                          ? 'bg-amber-600 text-white border-amber-500 shadow-sm ring-1 ring-amber-400'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800 hover:text-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-amber-200" />}
                      <span className="font-semibold">{libName}</span>
                      {affil && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-normal ${
                          isSelected ? 'bg-amber-800/80 text-amber-100' : 'bg-stone-800 text-stone-400'
                        }`}>
                          {affil.shortSchool}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {/* School Name input */}
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <label className="text-amber-300 font-bold flex items-center gap-1.5 text-[11px]">
                <School className="w-3.5 h-3.5 text-amber-400" /> TÊN TRƯỜNG HỌC:
              </label>
              <div className="space-y-1">
                <input
                  type="text"
                  value={settings.schoolName}
                  onChange={(e) => handleFieldChange('schoolName', e.target.value)}
                  placeholder="VD: Trường Tiểu học Tô Hiệu..."
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/60 font-medium"
                />
              </div>
              <p className="text-[10px] text-stone-500">
                Sẽ hiển thị trên đầu bản in, file Word và tiêu đề Poster báo tường.
              </p>
            </div>

            {/* Librarian Name input */}
            <div className="space-y-1.5">
              <label className="text-amber-300 font-bold flex items-center gap-1.5 text-[11px]">
                <User className="w-3.5 h-3.5 text-amber-400" /> HỌ VÀ TÊN CÁN BỘ / NVTV:
              </label>
              <div className="space-y-1">
                <input
                  type="text"
                  value={settings.librarianName}
                  onChange={(e) => handleFieldChange('librarianName', e.target.value)}
                  placeholder="VD: Trần Nữ Thủy Hồng..."
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/60 font-medium"
                />
              </div>
              <p className="text-[10px] text-stone-500">
                Tên thủ thư ký tên cuối bài, trên file Word và ở Góc Thủ Thư thân thiện.
              </p>
            </div>

            {/* Title / Role */}
            <div className="space-y-1.5">
              <label className="text-amber-300 font-bold flex items-center gap-1.5 text-[11px]">
                <Bookmark className="w-3.5 h-3.5 text-amber-400" /> CHỨC DANH / TIỀN TỐ XƯNG HÔ:
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={settings.librarianTitle || 'NVTV'}
                  onChange={(e) => handleFieldChange('librarianTitle', e.target.value)}
                  placeholder="NVTV / Cô thủ thư..."
                  className="flex-1 bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/60 font-medium"
                />
                <select
                  value={settings.librarianTitle || 'NVTV'}
                  onChange={(e) => handleFieldChange('librarianTitle', e.target.value)}
                  className="bg-stone-800 border border-stone-700 rounded-xl px-2 text-[11px] text-stone-200 focus:outline-none cursor-pointer"
                >
                  {titleOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[10px] text-stone-500">
                Tiền tố hiển thị trước tên (VD: <em>NVTV</em> hoặc <em>Cô Thủ thư</em>).
              </p>
            </div>
          </div>

          {/* Welcome Message Optional */}
          <div className="space-y-1.5">
            <label className="text-stone-300 font-bold flex items-center gap-1.5 text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> LỜI MỜI ĐẾN THƯ VIỆN (KẾT BÀI / FOOTER):
            </label>
            <input
              type="text"
              value={settings.welcomeMessage || ''}
              onChange={(e) => handleFieldChange('welcomeMessage', e.target.value)}
              placeholder="VD: trân trọng đón chào quý thầy cô và các em học sinh."
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
            />
          </div>

          {/* Action Row & Live Preview pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-800">
            <div className="flex items-center gap-2 text-xs text-stone-400">
              <span className="text-[11px] text-amber-400 font-medium">✨ Xem trước tiêu đề in ấn:</span>
              <code className="bg-stone-950 px-2.5 py-1 rounded-lg text-[11px] text-amber-200 border border-stone-800 font-mono">
                THƯ VIỆN {settings.schoolName.toUpperCase()} • {(settings.librarianTitle || 'NVTV').toUpperCase()}: {settings.librarianName.toUpperCase()}
              </code>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetDefault}
                className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs flex items-center gap-1.5 border border-stone-700 transition cursor-pointer"
                title="Khôi phục cấu hình mặc định"
              >
                <RotateCcw className="w-3.5 h-3.5 text-stone-400" />
                <span>Mẫu gốc</span>
              </button>

              <button
                type="button"
                onClick={handleSaveExplicit}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-emerald-500/50 shadow-md transition cursor-pointer"
              >
                {saveSuccess ? <Check className="w-3.5 h-3.5 text-white" /> : <Save className="w-3.5 h-3.5" />}
                <span>{saveSuccess ? 'Đã Lưu Vào Bộ Nhớ!' : 'Lưu Dùng Lâu Dài'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
