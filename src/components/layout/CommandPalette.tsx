import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, X, Users, Coffee, CreditCard, Sparkles, ArrowRight } from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    students,
    nurseryBatches,
    cuppingRecords,
    feeInvoices,
    setActiveTab,
    activeRole
  } = useApp();

  const [query, setQuery] = useState('');

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setIsCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setIsCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const filteredStudents = query.trim()
    ? students.filter(s =>
        s.fullName.toLowerCase().includes(query.toLowerCase()) ||
        s.regNo.toLowerCase().includes(query.toLowerCase()) ||
        s.phone.includes(query)
      )
    : students.slice(0, 3);

  const filteredBatches = query.trim()
    ? nurseryBatches.filter(b =>
        b.batchCode.toLowerCase().includes(query.toLowerCase()) ||
        b.variety.toLowerCase().includes(query.toLowerCase())
      )
    : nurseryBatches.slice(0, 2);

  const filteredCupping = query.trim()
    ? cuppingRecords.filter(c =>
        c.lotNumber.toLowerCase().includes(query.toLowerCase()) ||
        c.farmBlock.toLowerCase().includes(query.toLowerCase())
      )
    : cuppingRecords.slice(0, 2);

  const filteredInvoices = query.trim()
    ? feeInvoices.filter(i =>
        i.invoiceNo.toLowerCase().includes(query.toLowerCase()) ||
        i.studentName.toLowerCase().includes(query.toLowerCase())
      )
    : feeInvoices.slice(0, 2);

  const handleSelectNav = (tabId: string) => {
    setActiveTab(tabId);
    setIsCommandPaletteOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-20 px-4">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Header */}
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to search students, coffee batches, cupping scores, fee invoices, or AI Assistant..."
            className="flex-1 text-sm bg-transparent border-none outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
            autoFocus
          />
          <button
            onClick={() => setIsCommandPaletteOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Results */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {/* Quick Actions */}
          {!query && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                Quick Navigation & AI
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSelectNav('ai-hub')}
                  className="flex items-center space-x-2.5 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/50 text-left hover:bg-amber-100 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-amber-950 dark:text-amber-200">AI Studio Assistant</div>
                    <div className="text-[10px] text-amber-700 dark:text-amber-400">Ask Gemini 3.6 about CBET & Coffee</div>
                  </div>
                </button>

                {(activeRole === 'Super Admin' || activeRole === 'Principal') && (
                  <button
                    onClick={() => handleSelectNav('finance')}
                    className="flex items-center space-x-2.5 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/50 text-left hover:bg-emerald-100 transition-colors"
                  >
                    <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-emerald-950 dark:text-emerald-200">M-Pesa STK Fee Portal</div>
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Manage billing & claims</div>
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Students */}
          {filteredStudents.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1">
                Students ({filteredStudents.length})
              </div>
              {filteredStudents.map(s => (
                <div
                  key={s.id}
                  onClick={() => handleSelectNav('students')}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    <Users className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{s.fullName}</div>
                      <div className="text-[10px] text-slate-400">{s.regNo} • {s.cbetLevel}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          )}

          {/* Nursery Batches */}
          {filteredBatches.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1">
                Coffee Nursery Batches ({filteredBatches.length})
              </div>
              {filteredBatches.map(b => (
                <div
                  key={b.id}
                  onClick={() => handleSelectNav('coffee-agri')}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    <Coffee className="w-4 h-4 text-amber-700" />
                    <div>
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{b.batchCode} ({b.variety})</div>
                      <div className="text-[10px] text-slate-400">Seeds: {b.seedCount.toLocaleString()} • Status: {b.status}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          )}

          {/* Cupping Records */}
          {filteredCupping.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1">
                SCA Coffee Cupping Records
              </div>
              {filteredCupping.map(c => (
                <div
                  key={c.id}
                  onClick={() => handleSelectNav('coffee-agri')}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    <Coffee className="w-4 h-4 text-emerald-700" />
                    <div>
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{c.lotNumber} ({c.parchmentGrade})</div>
                      <div className="text-[10px] text-slate-400">SCA Score: {c.scaTotalScore} / 100 • {c.farmBlock}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between px-4">
          <span>Tip: Use ↑ ↓ to navigate and Enter to select</span>
          <span>VBIT TVET Global Search</span>
        </div>
      </div>
    </div>
  );
};
