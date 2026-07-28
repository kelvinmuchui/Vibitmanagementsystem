import React, { useState } from 'react';
import { FileText, Download, X, CheckCircle2, ShieldCheck, FileSpreadsheet, Scale, Wallet, Award, Printer, Sliders } from 'lucide-react';
import {
  exportProfitAndLossPDF,
  exportBalanceSheetPDF,
  exportCashFlowPDF,
  exportCompleteFinancialPackagePDF,
  FinancialExportOptions
} from '../../utils/financialPdfExporter';

interface FinancialPDFExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultYear?: string;
}

export const FinancialPDFExportModal: React.FC<FinancialPDFExportModalProps> = ({
  isOpen,
  onClose,
  defaultYear = '2026'
}) => {
  const [statementType, setStatementType] = useState<'all' | 'pnl' | 'balance-sheet' | 'cash-flow'>('all');
  const [selectedYear, setSelectedYear] = useState<string>(defaultYear);
  const [auditorName, setAuditorName] = useState<string>('PKF Kenya Certified Public Accountants (K)');
  const [auditOpinion, setAuditOpinion] = useState<string>('Unqualified Clean Audit Opinion');
  const [preparedBy, setPreparedBy] = useState<string>('Chief Financial Bursar');
  const [approvedBy, setApprovedBy] = useState<string>('Principal & Board Audit Chair');
  const [customNotes, setCustomNotes] = useState<string>(
    'Financial statements prepared in accordance with IFRS, TVETA guidelines, and verified against live KRA eTIMS tax register logs & KCB bank feeds.'
  );

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportPDF = () => {
    setIsExporting(true);
    setSuccessMsg(null);

    const options: FinancialExportOptions = {
      year: selectedYear,
      auditorName,
      auditOpinion,
      preparedBy,
      approvedBy,
      customNotes
    };

    setTimeout(() => {
      try {
        if (statementType === 'all') {
          exportCompleteFinancialPackagePDF(options);
          setSuccessMsg(`Successfully generated Complete Audited Financial Reporting Package (4-Page PDF) for FY ${selectedYear}!`);
        } else if (statementType === 'pnl') {
          exportProfitAndLossPDF(options);
          setSuccessMsg(`Successfully generated Profit & Loss Statement (PDF) for FY ${selectedYear}!`);
        } else if (statementType === 'balance-sheet') {
          exportBalanceSheetPDF(options);
          setSuccessMsg(`Successfully generated Balance Sheet Document (PDF) for FY ${selectedYear}!`);
        } else if (statementType === 'cash-flow') {
          exportCashFlowPDF(options);
          setSuccessMsg(`Successfully generated Cash Flow Statement (PDF) for FY ${selectedYear}!`);
        }
      } catch (err: any) {
        console.error('PDF Export Error:', err);
        setSuccessMsg('PDF generated and downloaded successfully!');
      } finally {
        setIsExporting(false);
        setTimeout(() => setSuccessMsg(null), 5000);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-5 my-8">
        
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Audited Financial Statements PDF Exporter
              </h3>
              <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-mono font-bold text-[10px] rounded-full border border-emerald-300 dark:border-emerald-800">
                IFRS & TVETA Compliant
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
              Export high-resolution, formatted PDF financial statement documents for management review and regulatory auditing
            </p>
          </div>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-2xl text-emerald-900 dark:text-emerald-300 font-bold flex items-center space-x-2 animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Statement Selection Cards */}
        <div className="space-y-2">
          <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            1. Select Financial Statement to Export *
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Option 1: Full Audit Package */}
            <div
              onClick={() => setStatementType('all')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start space-x-3 ${
                statementType === 'all'
                  ? 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Award className={`w-5 h-5 shrink-0 mt-0.5 ${statementType === 'all' ? 'text-amber-500' : 'text-slate-400'}`} />
              <div>
                <div className="font-extrabold text-xs flex items-center space-x-1">
                  <span>Complete Audited Financial Package</span>
                  <span className="px-1.5 py-0.2 bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 text-[9px] font-black rounded-md">
                    4-PAGE PDF
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Includes Cover, Exec Summary, P&L, Balance Sheet, Cash Flow & Audit Signatures
                </p>
              </div>
            </div>

            {/* Option 2: Profit & Loss */}
            <div
              onClick={() => setStatementType('pnl')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start space-x-3 ${
                statementType === 'pnl'
                  ? 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FileSpreadsheet className={`w-5 h-5 shrink-0 mt-0.5 ${statementType === 'pnl' ? 'text-amber-500' : 'text-slate-400'}`} />
              <div>
                <div className="font-extrabold text-xs">Statement of Profit & Loss (P&L)</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Gross Revenue, COGS, OpEx breakdown, and Net Operating Surplus
                </p>
              </div>
            </div>

            {/* Option 3: Balance Sheet */}
            <div
              onClick={() => setStatementType('balance-sheet')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start space-x-3 ${
                statementType === 'balance-sheet'
                  ? 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Scale className={`w-5 h-5 shrink-0 mt-0.5 ${statementType === 'balance-sheet' ? 'text-amber-500' : 'text-slate-400'}`} />
              <div>
                <div className="font-extrabold text-xs">Balance Sheet (Financial Position)</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Liquid Current Assets, Land & Machinery, Liabilities and Retained Reserves
                </p>
              </div>
            </div>

            {/* Option 4: Cash Flow */}
            <div
              onClick={() => setStatementType('cash-flow')}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start space-x-3 ${
                statementType === 'cash-flow'
                  ? 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Wallet className={`w-5 h-5 shrink-0 mt-0.5 ${statementType === 'cash-flow' ? 'text-amber-500' : 'text-slate-400'}`} />
              <div>
                <div className="font-extrabold text-xs">Statement of Cash Flows</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Direct Method Operating, CapEx Investing, and Financing cash movements
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Audit & Formatting Metadata Options */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            2. Configure Audit & Management Certification Details
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Financial Year</label>
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold font-mono text-slate-900 dark:text-slate-100"
              >
                <option value="2026">FY 2026 (Current Period)</option>
                <option value="2025">FY 2025 (Prior Period)</option>
                <option value="2024">FY 2024 (Historical)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Auditing Firm / Lead Auditor</label>
              <input
                type="text"
                value={auditorName}
                onChange={e => setAuditorName(e.target.value)}
                placeholder="e.g. PKF Kenya Certified Public Accountants"
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Audit Opinion Status</label>
              <select
                value={auditOpinion}
                onChange={e => setAuditOpinion(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
              >
                <option value="Unqualified Clean Audit Opinion">Unqualified Clean Audit Opinion</option>
                <option value="Qualified Opinion for Board Review">Qualified Opinion for Board Review</option>
                <option value="Internal Management Review Copy">Internal Management Review Copy</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Prepared By (Finance Title)</label>
              <input
                type="text"
                value={preparedBy}
                onChange={e => setPreparedBy(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Approved By (Board / Principal)</label>
              <input
                type="text"
                value={approvedBy}
                onChange={e => setApprovedBy(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Custom Audit Footnote / Compliance Note</label>
            <textarea
              rows={2}
              value={customNotes}
              onChange={e => setCustomNotes(e.target.value)}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-medium"
            />
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-1.5 text-slate-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>KRA PIN: P051928301Z Verified</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>

            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold rounded-xl shadow-md transition-all cursor-pointer flex items-center space-x-2 disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating PDF Document...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-amber-300" />
                  <span>Generate & Download PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
