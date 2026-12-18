import React, { useState, useEffect } from 'react';
import { X, Building, School, User, Bookmark, Sparkles, Check, RotateCcw, Save } from 'lucide-react';
import {
  SchoolLibrarySettings,
  DEFAULT_LIBRARY_SETTINGS,
  PRESET_SCHOOLS,
  PRESET_LIBRARIANS,
  LIBRARIAN_AFFILIATIONS,
  SCHOOL_PRESET_DETAILS,
} from '../types';
import { getSavedLibrarySettings, saveLibrarySettings, resetLibrarySettings } from '../utils/librarySettings';

interface SchoolSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (settings: SchoolLibrarySettings) => void;
}

export const SchoolSettingsModal: React.FC<SchoolSettingsModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const [settings, setSettings] = useState<SchoolLibrarySettings>(getSavedLibrarySettings());
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSettings(getSavedLibrarySettings());
      setSaveSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFieldChange = (field: keyof SchoolLibrarySettings, value: string) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectSchool = (school: string) => {
    const details = SCHOOL_PRESET_DETAILS[school];
    const isCurrentLibrarianInSchool = details?.allLibrarians.includes(settings.librarianName);
    const targetLibrarian = isCurrentLibrarianInSchool ? settings.librarianName : (details?.defaultLibrarian || settings.librarianName);

    setSettings((prev) => ({
      ...prev,
      schoolName: school,
      librarianName: targetLibrarian,
    }));
  };

  const handleSelectLibrarian = (libName: string) => {
    const affiliation = LIBRARIAN_AFFILIATIONS[libName];
    const targetSchool = affiliation?.school || settings.schoolName;

    setSettings((prev) => ({
      ...prev,
      librarianName: libName,
      schoolName: targetSchool,
    }));
  };

  const handleSave = () => {
    const saved = saveLibrarySettings(settings);
    setSettings(saved);
    if (onSaved) onSaved(saved);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1000);
  };

  const handleReset = () => {
    const def = resetLibrarySettings();
    setSettings(def);
    if (onSaved) onSaved(def);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-stone-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 relative text-stone-100 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-stone-800 text-stone-400 hover:text-white flex items-center justify-center transition border border-stone-700 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-stone-800 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold font-serif text-amber-100">
              Cài Đặt Đơn Vị & Cán Bộ Thư Viện
            </h2>
            <p className="text-xs text-stone-400">
              Chọn nhanh trường học và nhân viên thư viện để xuất bản Word, PDF và Poster.
            </p>
          </div>
        </div>

        {/* Quick Presets Selection */}
        <div className="space-y-3 bg-stone-950 p-3.5 rounded-2xl border border-stone-800">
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

          <div className="space-y-1.5 pt-2 border-t border-stone-800">
            <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-amber-400" /> Chọn nhanh NVTV:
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

        {/* Form Fields */}
        <div className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-amber-300 font-bold flex items-center gap-1.5 text-[11px]">
              <School className="w-4 h-4 text-amber-400" /> 1. TÊN TRƯỜNG HỌC:
            </label>
            <input
              type="text"
              value={settings.schoolName}
              onChange={(e) => handleFieldChange('schoolName', e.target.value)}
              placeholder="VD: Trường Tiểu học Tô Hiệu..."
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/60 font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-amber-300 font-bold flex items-center gap-1.5 text-[11px]">
              <User className="w-4 h-4 text-amber-400" /> 2. HỌ VÀ TÊN CÁN BỘ / NVTV:
            </label>
            <input
              type="text"
              value={settings.librarianName}
              onChange={(e) => handleFieldChange('librarianName', e.target.value)}
              placeholder="VD: Trần Nữ Thủy Hồng..."
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/60 font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-amber-300 font-bold flex items-center gap-1.5 text-[11px]">
              <Bookmark className="w-4 h-4 text-amber-400" /> 3. CHỨC DANH / DANH XƯNG:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.librarianTitle || 'NVTV'}
                onChange={(e) => handleFieldChange('librarianTitle', e.target.value)}
                className="flex-1 bg-stone-950 border border-stone-700 rounded-xl px-4 py-2.5 text-xs text-stone-100"
              />
              <select
                value={settings.librarianTitle || 'NVTV'}
                onChange={(e) => handleFieldChange('librarianTitle', e.target.value)}
                className="bg-stone-800 border border-stone-700 rounded-xl px-3 text-xs text-stone-200 cursor-pointer"
              >
                {titleOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-stone-300 font-bold flex items-center gap-1.5 text-[11px]">
              <Sparkles className="w-4 h-4 text-amber-400" /> 4. LỜI MỜI / LỜI CHÀO CUỐI BÀI (TÙY CHỌN):
            </label>
            <input
              type="text"
              value={settings.welcomeMessage || ''}
              onChange={(e) => handleFieldChange('welcomeMessage', e.target.value)}
              placeholder="VD: trân trọng đón chào các em học sinh đến thư viện."
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
            />
          </div>

          {/* Live Preview */}
          <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
            <p className="text-[11px] text-amber-400 font-bold">✨ Xem trước khi xuất file:</p>
            <p className="text-xs text-stone-300 font-serif">
              THƯ VIỆN <strong>{settings.schoolName.toUpperCase()}</strong> • {(settings.librarianTitle || 'NVTV').toUpperCase()}: <strong>{settings.librarianName.toUpperCase()}</strong>
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between border-t border-stone-800 pt-4">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs flex items-center gap-1.5 transition border border-stone-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-stone-400" />
            <span>Mẫu gốc</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition border border-emerald-500/40 cursor-pointer"
            >
              {saveSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{saveSuccess ? 'Đã Lưu!' : 'Lưu Cài Đặt'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
