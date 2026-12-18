import React, { useState, useMemo } from 'react';
import { Quote, Sparkles, Check, Search, X, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { BOOK_QUOTES_LIBRARY, QUOTE_CATEGORIES } from '../data/bookQuotes';

interface BookQuotePickerProps {
  selectedQuote?: { text: string; author: string; category?: string } | null;
  onSelectQuote: (quote: { text: string; author: string; category?: string } | null) => void;
}

export const BookQuotePicker: React.FC<BookQuotePickerProps> = ({ selectedQuote, onSelectQuote }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customText, setCustomText] = useState('');
  const [customAuthor, setCustomAuthor] = useState('');

  const filteredQuotes = useMemo(() => BOOK_QUOTES_LIBRARY.filter((q) => {
    const matchCategory = selectedCategory === 'all' || q.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchSearch = searchQuery.trim() === '' ||
      q.quote.toLowerCase().includes(query) ||
      q.author.toLowerCase().includes(query) ||
      (q.theme && q.theme.toLowerCase().includes(query));
    return matchCategory && matchSearch;
  }), [selectedCategory, searchQuery]);

  const handleApplyCustomQuote = () => {
    if (!customText.trim()) return;
    onSelectQuote({ text: customText.trim(), author: customAuthor.trim() || 'Khuyết danh', category: 'Tự nhập' });
    setIsCustomMode(false);
  };

  return (
    <div className="bg-stone-900 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/30 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center"><Quote className="w-4 h-4" /></div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-amber-100 font-sans flex items-center gap-1.5">📖 Thư Viện Danh Ngôn & Trích Dẫn Hay Về Sách (Tùy Chọn)</h3>
              <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">{BOOK_QUOTES_LIBRARY.length} câu mẫu</span>
            </div>
            <p className="text-[11px] text-stone-400">Chọn một câu danh ngôn để AI lồng ghép khéo léo vào phần mở bài hoặc kết bài, tăng chiều sâu và cảm xúc cho bài giới thiệu.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {selectedQuote && <button type="button" onClick={() => onSelectQuote(null)} className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs rounded-lg flex items-center gap-1 transition" title="Bỏ chọn trích dẫn"><X className="w-3.5 h-3.5 text-rose-400" /><span>Bỏ chọn</span></button>}
          <button type="button" onClick={() => setIsExpanded(!isExpanded)} className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs transition">{isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</button>
        </div>
      </div>
      {selectedQuote && <div className="bg-gradient-to-r from-amber-950/80 via-amber-900/40 to-stone-950 border border-amber-500/60 rounded-xl p-3.5 flex items-start justify-between gap-3 animate-fadeIn">
        <div className="flex items-start gap-2.5"><span className="text-xl leading-none text-amber-400 select-none">“</span><div className="space-y-1"><p className="text-xs text-amber-100 italic font-serif leading-relaxed">{selectedQuote.text}</p><p className="text-[11px] text-amber-300 font-bold">— {selectedQuote.author}</p></div></div>
        <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/40 flex items-center gap-1 flex-shrink-0"><Check className="w-3 h-3" /> Đã chọn lồng ghép</span>
      </div>}
      {isExpanded && <div className="space-y-4 pt-1">
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1"><Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" /><input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Tìm danh ngôn theo tác giả (Bác Hồ, Victor Hugo, Dr. Seuss...), từ khóa..." className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50" />{searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-stone-500 hover:text-stone-300"><X className="w-3.5 h-3.5" /></button>}</div>
            <button type="button" onClick={() => setIsCustomMode(!isCustomMode)} className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition border ${isCustomMode ? 'bg-amber-600 text-white border-amber-500' : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700'}`}><Plus className="w-3.5 h-3.5" /><span>{isCustomMode ? 'Xem Danh Mục Có Sẵn' : 'Tự Nhập Câu Riêng'}</span></button>
          </div>
          {!isCustomMode && <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">{QUOTE_CATEGORIES.map((cat) => <button key={cat.id} type="button" onClick={() => setSelectedCategory(cat.id)} className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap text-[11px] transition ${selectedCategory === cat.id ? 'bg-amber-500 text-stone-950 font-bold shadow-sm' : 'bg-stone-950 text-stone-400 hover:bg-stone-800 hover:text-stone-200 border border-stone-800'}`}>{cat.label} ({cat.count})</button>)}</div>}
        </div>
        {isCustomMode ? <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-3 animate-fadeIn">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300"><Sparkles className="w-4 h-4 text-amber-400" /><span>Nhập câu danh ngôn hoặc câu nói tâm đắc của bạn:</span></div>
          <textarea value={customText} onChange={(e) => setCustomText(e.target.value)} placeholder="VD: Đọc một cuốn sách hay giống như tìm thấy một người bạn chân thành..." rows={3} className="w-full bg-stone-900 border border-stone-700 rounded-xl p-3 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div className="flex-1 max-w-sm"><input type="text" value={customAuthor} onChange={(e) => setCustomAuthor(e.target.value)} placeholder="Tác giả danh ngôn (VD: Danh ngôn Nga, Nguyễn Nhật Ánh...)" className="w-full bg-stone-900 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50" /></div><button type="button" onClick={handleApplyCustomQuote} disabled={!customText.trim()} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"><Check className="w-3.5 h-3.5" /><span>Áp Dụng Câu Này</span></button></div>
        </div> : <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
          {filteredQuotes.map((q) => { const isSelected = selectedQuote?.text === q.quote; return <div key={q.id} onClick={() => onSelectQuote(isSelected ? null : { text: q.quote, author: q.author, category: q.categoryName })} className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-2.5 ${isSelected ? 'border-amber-400 bg-amber-950/50 shadow-md ring-2 ring-amber-500/40' : 'border-stone-800 bg-stone-950/60 hover:bg-stone-800/60 hover:border-stone-700'}`}>
            <div className="space-y-1.5"><div className="flex items-center justify-between"><span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">{q.categoryName}</span>{isSelected ? <span className="w-4 h-4 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center text-[10px] font-bold">✓</span> : <span className="text-[10px] text-stone-500 font-medium">{q.suitableGrade}</span>}</div><p className="text-xs text-stone-100 italic font-serif leading-relaxed">“{q.quote}”</p></div>
            <div className="flex items-center justify-between pt-1 border-t border-stone-800/80 text-[11px]"><span className="font-bold text-amber-300 truncate max-w-[170px]">— {q.author}</span>{q.theme && <span className="text-[10px] text-stone-400 italic truncate max-w-[140px]">{q.theme}</span>}</div>
          </div>; })}
          {filteredQuotes.length === 0 && <div className="col-span-full py-8 text-center text-stone-400 text-xs">Không tìm thấy câu danh ngôn phù hợp với từ khóa "{searchQuery}".</div>}
        </div>}
      </div>}
    </div>
  );
};
