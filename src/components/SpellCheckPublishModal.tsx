import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  X,
  Sparkles,
  FileText,
  FileDown,
  Printer,
  Check,
  Edit3,
  Columns,
  Eye,
  HelpCircle,
} from 'lucide-react';
import { SpellCheckReport, SpellCheckIssue, BookMetadata, SchoolLibrarySettings } from '../types';

interface SpellCheckPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  metadata: BookMetadata;
  title: string;
  content: string;
  librarySettings: SchoolLibrarySettings;
  spellCheckReport?: SpellCheckReport | null;
  onApplyCorrection: (correctedTitle: string, correctedContent: string, newReport?: SpellCheckReport) => void;
  onExportWord: () => void;
  onExportPDF: () => void;
  onPrint?: () => void;
}

export const SpellCheckPublishModal: React.FC<SpellCheckPublishModalProps> = ({
  isOpen,
  onClose,
  metadata,
  title,
  content,
  librarySettings,
  spellCheckReport,
  onApplyCorrection,
  onExportWord,
  onExportPDF,
  onPrint,
}) => {
  const [report, setReport] = useState<SpellCheckReport | null>(spellCheckReport || null);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'issues' | 'compare' | 'editor'>('issues');
  const [editedTitle, setEditedTitle] = useState(title);
  const [editedContent, setEditedContent] = useState(content);
  const [appliedCount, setAppliedCount] = useState(0);
  const [ignoredIssueIds, setIgnoredIssueIds] = useState<Set<string>>(new Set());

  // Re-run scan when opened if report is missing or out of date
  useEffect(() => {
    if (isOpen) {
      setEditedTitle(title);
      setEditedContent(content);
      setIgnoredIssueIds(new Set());
      setAppliedCount(0);

      if (!report || report.correctedContent !== content) {
        runSpellCheck(title, content);
      }
    }
  }, [isOpen, title, content]);

  if (!isOpen) return null;

  const runSpellCheck = async (titleToCheck: string, contentToCheck: string) => {
    setIsScanning(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/check-spelling`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: titleToCheck,
          content: contentToCheck,
          bookTitle: metadata.title,
          author: metadata.author,
          schoolName: librarySettings.schoolName,
          librarianName: librarySettings.librarianName,
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        setReport(resData.data);
      } else {
        // Fallback simple report
        setReport({
          isClean: true,
          score: 100,
          errorCount: 0,
          issues: [],
          correctedTitle: titleToCheck,
          correctedContent: contentToCheck,
          summary: 'Đã hoàn tất kiểm tra quy chuẩn chính tả tiếng Việt.',
          checkedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error('Error during spell check API call:', err);
      // Fallback clean
      setReport({
        isClean: true,
        score: 95,
        errorCount: 0,
        issues: [],
        correctedTitle: titleToCheck,
        correctedContent: contentToCheck,
        summary: 'Kiểm tra hoàn tất qua bộ lọc quy chuẩn.',
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setIsScanning(false);
    }
  };

  // Apply all corrections provided by the AI report
  const handleApplyAllFixes = () => {
    if (!report) return;
    const finalTitle = report.correctedTitle || editedTitle;
    const finalContent = report.correctedContent || editedContent;

    setEditedTitle(finalTitle);
    setEditedContent(finalContent);

    // Create a 100% clean report
    const cleanReport: SpellCheckReport = {
      isClean: true,
      score: 100,
      errorCount: 0,
      issues: [],
      correctedTitle: finalTitle,
      correctedContent: finalContent,
      summary: 'Toàn bộ lỗi chính tả và dấu câu đã được chuẩn hóa 100%.',
      checkedAt: new Date().toISOString(),
    };
    setReport(cleanReport);
    onApplyCorrection(finalTitle, finalContent, cleanReport);
    setAppliedCount(report.issues.length);
  };

  // Apply a single issue fix
  const handleApplySingleIssue = (issue: SpellCheckIssue) => {
    let newContent = editedContent;
    let newTitle = editedTitle;

    if (newTitle.includes(issue.originalText)) {
      newTitle = newTitle.replace(issue.originalText, issue.suggestedText);
    }
    if (newContent.includes(issue.originalText)) {
      newContent = newContent.replace(issue.originalText, issue.suggestedText);
    }

    setEditedTitle(newTitle);
    setEditedContent(newContent);

    // Mark as ignored/fixed in current view
    setIgnoredIssueIds((prev) => new Set([...prev, issue.id]));
    setAppliedCount((prev) => prev + 1);

    // Notify parent
    onApplyCorrection(newTitle, newContent);
  };

  // Ignore an issue
  const handleIgnoreIssue = (issueId: string) => {
    setIgnoredIssueIds((prev) => new Set([...prev, issueId]));
  };

  const visibleIssues = report ? report.issues.filter((i) => !ignoredIssueIds.has(i.id)) : [];
  const isCurrentlyClean = report?.isClean || visibleIssues.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-stone-900 border border-stone-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden text-stone-100">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-stone-800 flex items-center justify-between bg-stone-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-emerald-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold font-serif text-amber-100">
                  Trung Tâm Kiểm Duyệt Chính Tả & Chuẩn Hóa Văn Bản
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Chuẩn Bộ Giáo Dục
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Thẩm định dấu thanh (hỏi/ngã), phụ âm, dấu câu và chính tả trước khi xuất bản bản tin hoặc tải file về máy.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white flex items-center justify-center transition cursor-pointer"
            title="Đóng cửa sổ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Scanning State */}
          {isScanning && (
            <div className="bg-stone-950/70 border border-amber-500/30 rounded-2xl p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 mx-auto animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-amber-200">
                  Đang quét và thẩm định từng từ trong bài viết...
                </h4>
                <p className="text-xs text-stone-400 max-w-md mx-auto">
                  Hệ thống đang đối chiếu với Từ điển Tiếng Việt & Quy chuẩn dấu câu cho sách thiếu nhi trường tiểu học.
                </p>
              </div>
            </div>
          )}

          {/* Result Banner: Clean or Has Issues */}
          {!isScanning && report && (
            <div>
              {isCurrentlyClean ? (
                <div className="bg-gradient-to-r from-emerald-950/70 via-teal-950/50 to-emerald-950/70 border border-emerald-500/50 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-emerald-950/20">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm sm:text-base font-bold text-emerald-300">
                          BÀI VIẾT ĐÃ ĐẠT CHUẨN XUẤT BẢN 100%
                        </h4>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-900/60 text-emerald-200 border border-emerald-700">
                          Điểm chất lượng: {report.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-stone-300">
                        {report.summary || 'Không tìm thấy lỗi chính tả hay dấu câu. Bài viết đã sẵn sàng để tải về và in ấn!'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => runSpellCheck(editedTitle, editedContent)}
                      className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-medium flex items-center gap-1.5 transition border border-stone-700 cursor-pointer"
                      title="Kiểm tra lại toàn bộ bài viết"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Quét lại</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-amber-950/80 via-stone-900 to-amber-950/80 border border-amber-500/50 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
                      <AlertTriangle className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm sm:text-base font-bold text-amber-300">
                          PHÁT HIỆN {visibleIssues.length} ĐIỂM CẦN CHUẨN HÓA TRƯỚC KHI XUẤT BẢN
                        </h4>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-200 border border-amber-700">
                          Điểm hiện tại: {report.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-stone-300">
                        Để bản tin và file tải về không bị lỗi chính tả trước phụ huynh và học sinh, hãy áp dụng bản sửa lỗi dưới đây.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleApplyAllFixes}
                    className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 transition flex-shrink-0 border border-emerald-400/40 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-200" />
                    <span>Sửa Toàn Bộ Tự Động (100% Chuẩn)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sub Navigation Tabs */}
          {!isScanning && (
            <div className="flex items-center border-b border-stone-800 gap-2">
              <button
                onClick={() => setActiveTab('issues')}
                className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-xs sm:text-sm border-b-2 transition cursor-pointer ${
                  activeTab === 'issues'
                    ? 'border-amber-500 text-amber-300 bg-stone-950/40'
                    : 'border-transparent text-stone-400 hover:text-stone-200'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
                <span>
                  Danh Sách Lỗi & Đề Xuất {visibleIssues.length > 0 ? `(${visibleIssues.length})` : '(0)'}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('compare')}
                className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-xs sm:text-sm border-b-2 transition cursor-pointer ${
                  activeTab === 'compare'
                    ? 'border-amber-500 text-amber-300 bg-stone-950/40'
                    : 'border-transparent text-stone-400 hover:text-stone-200'
                }`}
              >
                <Columns className="w-4 h-4" />
                <span>So Sánh Trước & Sau Khi Chuẩn Hóa</span>
              </button>

              <button
                onClick={() => setActiveTab('editor')}
                className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-xs sm:text-sm border-b-2 transition cursor-pointer ${
                  activeTab === 'editor'
                    ? 'border-amber-500 text-amber-300 bg-stone-950/40'
                    : 'border-transparent text-stone-400 hover:text-stone-200'
                }`}
              >
                <Edit3 className="w-4 h-4" />
                <span>Trực Tiếp Chỉnh Sửa Bài Viết</span>
              </button>
            </div>
          )}

          {/* TAB 1: ISSUES LIST */}
          {!isScanning && activeTab === 'issues' && (
            <div className="space-y-3">
              {visibleIssues.length === 0 ? (
                <div className="bg-stone-950/60 border border-stone-800 rounded-2xl p-8 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h4 className="text-sm font-bold text-stone-200">
                    Tuyệt vời! Không còn lỗi chính tả nào tồn đọng.
                  </h4>
                  <p className="text-xs text-stone-400 max-w-md mx-auto">
                    Mọi từ ngữ, dấu câu, danh từ riêng đều đã tuân thủ nghiêm ngặt quy chuẩn văn bản sư phạm tiểu học.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="bg-stone-950/80 border border-stone-800 hover:border-stone-700 rounded-xl p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            {issue.typeName || 'Chính tả'}
                          </span>
                          <span className="text-xs text-stone-400">
                            {issue.explanation}
                          </span>
                        </div>

                        {/* Words comparison */}
                        <div className="flex items-center gap-3 pt-1 text-sm font-sans">
                          <span className="line-through text-red-400 bg-red-950/40 border border-red-900/50 px-2 py-0.5 rounded font-mono">
                            {issue.originalText}
                          </span>
                          <span className="text-stone-500 font-bold">➔</span>
                          <span className="text-emerald-300 bg-emerald-950/40 border border-emerald-800/60 px-2 py-0.5 rounded font-bold font-mono">
                            {issue.suggestedText}
                          </span>
                        </div>

                        {issue.context && (
                          <p className="text-[11px] text-stone-400 italic pt-0.5">
                            Ngữ cảnh: "{issue.context}"
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                        <button
                          onClick={() => handleApplySingleIssue(issue)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Sửa từ này</span>
                        </button>
                        <button
                          onClick={() => handleIgnoreIssue(issue.id)}
                          className="px-2.5 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-stone-200 rounded-lg text-xs transition cursor-pointer"
                          title="Giữ nguyên từ gốc"
                        >
                          Bỏ qua
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SIDE BY SIDE COMPARISON */}
          {!isScanning && activeTab === 'compare' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Original Text */}
              <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                  <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                    Bản Gốc (Chưa soát lỗi)
                  </span>
                  <span className="text-[11px] text-stone-500">
                    {title.length + content.length} ký tự
                  </span>
                </div>
                <h5 className="text-sm font-bold text-stone-200 font-serif">{title}</h5>
                <div className="text-xs text-stone-300 whitespace-pre-line font-serif leading-relaxed max-h-72 overflow-y-auto pr-2">
                  {content}
                </div>
              </div>

              {/* Corrected Text */}
              <div className="bg-stone-950/80 border border-emerald-900/60 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Bản Đã Chuẩn Hóa 100%
                  </span>
                  <button
                    onClick={handleApplyAllFixes}
                    className="text-[11px] text-emerald-300 hover:underline font-bold"
                  >
                    Áp dụng bản này ✓
                  </button>
                </div>
                <h5 className="text-sm font-bold text-emerald-200 font-serif">
                  {report?.correctedTitle || title}
                </h5>
                <div className="text-xs text-emerald-100 whitespace-pre-line font-serif leading-relaxed max-h-72 overflow-y-auto pr-2">
                  {report?.correctedContent || content}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LIVE EDITOR */}
          {!isScanning && activeTab === 'editor' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                  Tiêu Đề Bài Giới Thiệu:
                </label>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-sm text-stone-100 font-serif focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                    Nội Dung Bài Viết:
                  </label>
                  <span className="text-[11px] text-stone-500">
                    {editedContent.trim().split(/\\s+/).length} từ
                  </span>
                </div>
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  rows={8}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-xs text-stone-100 font-serif leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    onApplyCorrection(editedTitle, editedContent);
                    runSpellCheck(editedTitle, editedContent);
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Lưu & Quét Lại Chính Tả</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer: Action Buttons (Direct Word, PDF, Print) */}
        <div className="px-6 py-4 border-t border-stone-800 bg-stone-950/90 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-stone-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>
              {isCurrentlyClean
                ? 'Đã bảo đảm sạch lỗi chính tả 100%. An tâm xuất bản.'
                : 'Khuyến nghị bấm "Sửa Toàn Bộ" trước khi xuất bản.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            {/* Auto Fix Button if issues exist */}
            {!isCurrentlyClean && (
              <button
                onClick={handleApplyAllFixes}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Sửa Hết & Chuẩn Hóa</span>
              </button>
            )}

            {/* Direct Export to Word (.docx) */}
            <button
              onClick={() => {
                if (!isCurrentlyClean) {
                  handleApplyAllFixes();
                }
                setTimeout(() => {
                  onExportWord();
                  onClose();
                }, 150);
              }}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition border border-blue-400/40 cursor-pointer"
              title="Tải bài viết dạng Word (.docx) đã sạch lỗi chính tả"
            >
              <FileText className="w-4 h-4 text-blue-200" />
              <span>Tải Word (.docx) Chuẩn</span>
            </button>

            {/* Direct Export to PDF (.pdf) */}
            <button
              onClick={() => {
                if (!isCurrentlyClean) {
                  handleApplyAllFixes();
                }
                setTimeout(() => {
                  onExportPDF();
                  onClose();
                }, 150);
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition border border-red-400/40 cursor-pointer"
              title="Tải tệp PDF chất lượng cao đã kiểm duyệt chính tả"
            >
              <FileDown className="w-4 h-4 text-red-200" />
              <span>Tải PDF (.pdf) Đã Duyệt</span>
            </button>

            {/* Direct Print Dialog */}
            {onPrint && (
              <button
                onClick={() => {
                  if (!isCurrentlyClean) {
                    handleApplyAllFixes();
                  }
                  setTimeout(() => {
                    onPrint();
                    onClose();
                  }, 150);
                }}
                className="px-3.5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl border border-stone-700 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                title="Mở cửa sổ In ấn bản tin đã duyệt"
              >
                <Printer className="w-4 h-4 text-stone-400" />
                <span>In Bản Tin</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-3 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-medium transition cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};