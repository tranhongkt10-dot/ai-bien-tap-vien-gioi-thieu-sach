import React, { useState, useEffect } from 'react';
import { BookOpen, Sparkles, Library, CheckCircle2, RefreshCw } from 'lucide-react';
import { getSavedLibrarySettings, subscribeLibrarySettings } from '../utils/librarySettings';
import { SchoolLibrarySettings } from '../types';

interface HeaderProps {
  currentStep: number;
  onStepClick: (step: number) => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentStep, onStepClick, onReset }) => {
  const [librarySettings, setLibrarySettings] = useState<SchoolLibrarySettings>(getSavedLibrarySettings());

  useEffect(() => {
    const unsub = subscribeLibrarySettings((settings) => {
      setLibrarySettings(settings);
    });
    return unsub;
  }, []);

  const steps = [
    { num: 1, label: 'Tải PDF / Chọn Sách' },
    { num: 2, label: 'Bảng Xác Nhận' },
    { num: 3, label: 'DNA & Cấu Hình' },
    { num: 4, label: 'Bài Viết Hoàn Chỉnh' },
  ];

  return (
    <header className="bg-stone-900 text-stone-100 border-b border-amber-900/40 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={onReset}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white shadow-md shadow-amber-950/50">
              <Library className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-amber-100 tracking-wide font-serif">
                  AI BIÊN TẬP VIÊN GIỚI THIỆU SÁCH
                </h1>
                <span className="bg-amber-500/20 text-amber-300 text-xs px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1 font-sans">
                  <Sparkles className="w-3 h-3" /> PROMPT MASTER
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Thư viện {librarySettings.schoolName} • {librarySettings.librarianTitle || 'NVTV'}: {librarySettings.librarianName.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Stepper Navigation */}
          <div className="flex items-center space-x-1 sm:space-x-2 bg-stone-800/80 p-1.5 rounded-xl border border-stone-700/60 overflow-x-auto">
            {steps.map((step) => {
              const isPassed = currentStep > step.num;
              const isCurrent = currentStep === step.num;

              return (
                <button
                  key={step.num}
                  onClick={() => {
                    if (isPassed) onStepClick(step.num);
                  }}
                  disabled={!isPassed && !isCurrent}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    isCurrent
                      ? 'bg-amber-600 text-white shadow-sm font-semibold'
                      : isPassed
                      ? 'bg-stone-700/70 text-amber-200 hover:bg-stone-700 cursor-pointer'
                      : 'text-stone-500 cursor-not-allowed opacity-60'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isCurrent
                        ? 'bg-amber-100 text-amber-900'
                        : isPassed
                        ? 'bg-amber-500 text-stone-950'
                        : 'bg-stone-600 text-stone-300'
                    }`}
                  >
                    {isPassed ? <CheckCircle2 className="w-3 h-3" /> : step.num}
                  </span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>

          {/* Reset Action */}
          <div className="hidden lg:flex items-center space-x-2">
            <button
              onClick={onReset}
              className="text-xs text-stone-300 hover:text-amber-300 flex items-center gap-1 bg-stone-800 hover:bg-stone-700 px-3 py-1.5 rounded-lg border border-stone-700 transition"
              title="Tạo bài mới"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Biên tập sách khác</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
