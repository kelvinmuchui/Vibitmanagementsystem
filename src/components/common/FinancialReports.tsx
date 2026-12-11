import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Scale,
  FileSpreadsheet,
  Building2,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  Eye,
  AlertCircle,
  X,
  RefreshCw,
} from 'lucide-react';

export interface JournalEntry {
  id: string;
  jvNo: string;
  date: string;
  drAccount: string;
  crAccount: string;
  amount: number;
  particulars: string;
  postedBy: string;
}

interface FinancialReportsProps {
  asOfDate?: string;
}

export const FinancialReports: React.FC<FinancialReportsProps> = ({
  asOfDate: initialAsOfDate = new Date().toISOString().slice(0, 10),
}) => {
  const { financeOverview, refreshFinanceOverview } = useApp();
  const [reportType, setReportType] = useState<'balance-sheet' | 'income-statement' | 'cash-flow' | 'ratios'>('balance-sheet');
  const [reportingDate, setReportingDate] = useState<string>(financeOverview?.asOfDate || initialAsOfDate);
  const [comparativeYear, setComparativeYear] = useState<string>(
    financeOverview?.fiscalYear || String(new Date().getFullYear())
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedLedgerAccount, setSelectedLedgerAccount] = useState<{
    code: string;
    name: string;
    balance: number;
  } | null>(null);

  const handleRefresh = async (nextDate = reportingDate, nextYear = comparativeYear) => {
    setIsRefreshing(true);
    try {
      await refreshFinanceOverview(nextDate, nextYear);
    } finally {
      setIsRefreshing(false);
    }
  };

  const bs = financeOverview?.balanceSheet;
  const inc = financeOverview?.incomeStatement;
  const cf = financeOverview?.cashFlow;
  const ratios = financeOverview?.ratios;
  const journalEntries = financeOverview?.journalEntries || [];

  const handleExportCSV = () => {
    const rows: any[] = [
      ['VIBIT AGRICULTURAL TRAINING COLLEGE (VATC)'],
      ['IFRS FINANCIAL STATEMENTS EXPORT (LIVE DOUBLE-ENTRY LEDGER)'],
      [`As of Date: ${reportingDate}`, `Fiscal Year: FY ${comparativeYear}`],
      [''],
      ['STATEMENT OF FINANCIAL POSITION (BALANCE SHEET)', 'GL CODE', 'AMOUNT (KES)'],
      ...((bs?.nonCurrentAssets || []).map((r: any) => [r.name, r.code, r.amount])),
      ['TOTAL NON-CURRENT ASSETS', '', bs?.totalNonCurrentAssets ?? 0],
      ...((bs?.currentAssets || []).map((r: any) => [r.name, r.code, r.amount])),
      ['TOTAL CURRENT ASSETS', '', bs?.totalCurrentAssets ?? 0],
      ['TOTAL ASSETS', '', bs?.totalAssets ?? 0],
      [''],
      ...((bs?.currentLiabilities || []).map((r: any) => [r.name, r.code, r.amount])),
      ...((bs?.nonCurrentLiabilities || []).map((r: any) => [r.name, r.code, r.amount])),
      ['TOTAL LIABILITIES', '', bs?.totalLiabilities ?? 0],
      ...((bs?.equityRows || []).map((r: any) => [r.name, r.code, r.amount])),
      ['TOTAL EQUITY', '', bs?.totalEquity ?? 0],
      ['TOTAL LIABILITIES & EQUITY', '', bs?.totalLiabilitiesAndEquity ?? 0],
      [''],
      ['INCOME STATEMENT (PROFIT & LOSS)', 'GL CODE', 'AMOUNT (KES)'],
      ...((inc?.revenueLines || []).map((r: any) => [r.name, r.code, r.amount])),
      ['TOTAL REVENUE', '', inc?.totalRevenue ?? 0],
      ...((inc?.expenseLines || []).map((r: any) => [r.name, r.code, r.amount])),
      ['TOTAL EXPENSES', '', inc?.totalExpenses ?? 0],
      ['NET SURPLUS / (DEFICIT)', '', inc?.netSurplus ?? 0],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.map((c: any) => `"${c}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `VATC_IFRS_Financial_Statements_${reportingDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getMatchingJournals = (code: string) =>
    journalEntries.filter((j: any) => {
      if (Array.isArray(j.lines) && j.lines.some((l: any) => l.accountCode === code)) return true;
      return String(j.drAccount || '').startsWith(code) || String(j.crAccount || '').startsWith(code);
    });

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">
              VATC Integrated Financial Statements (IFRS)
            </h2>
            <p className="text-xs text-slate-500">
              Calculated directly from posted double-entry journals — every invoice, payment, bill, payroll run &amp; petty cash voucher updates these statements automatically.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            <input
              type="date"
              value={reportingDate}
              onChange={(e) => {
                setReportingDate(e.target.value);
                handleRefresh(e.target.value, comparativeYear);
              }}
              className="bg-transparent font-mono font-bold outline-none"
            />
          </div>

          <select
            value={comparativeYear}
            onChange={(e) => {
              setComparativeYear(e.target.value);
              handleRefresh(reportingDate, e.target.value);
            }}
            className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
          >
            <option value="2026">FY 2026</option>
            <option value="2025">FY 2025</option>
            <option value="2024">FY 2024</option>
          </select>

          <button
            onClick={() => handleRefresh()}
            disabled={isRefreshing}
            className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-xl font-bold flex items-center space-x-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Recalculate</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center space-x-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'balance-sheet', label: 'Balance Sheet (Financial Position)' },
          { id: 'income-statement', label: 'Profit & Loss (Income Statement)' },
          { id: 'cash-flow', label: 'Cash Flow Statement' },
          { id: 'ratios', label: 'IFRS Financial Ratios' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
              reportType === tab.id
                ? 'bg-[#4A2C11] text-amber-300 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {reportType === 'balance-sheet' && (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-bold ${
              bs?.isBalanced
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
            }`}
          >
            <span className="flex items-center space-x-2">
              {bs?.isBalanced ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-amber-600" />}
              <span>
                Accounting Equation Check: Total Assets (KES {(bs?.totalAssets ?? 0).toLocaleString()}) = Liabilities + Equity (KES{' '}
                {(bs?.totalLiabilitiesAndEquity ?? 0).toLocaleString()})
              </span>
            </span>
            <span className="font-mono">
              {bs?.isBalanced ? 'VERIFIED BALANCED' : `Discrepancy: KES ${(bs?.discrepancy ?? 0).toLocaleString()}`}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-emerald-700 dark:text-emerald-400 border-b border-slate-100 dark:border-slate-800 pb-2">
                ASSETS
              </h3>

              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-400 mb-2">Non-Current Assets</div>
                <div className="space-y-1.5">
                  {(bs?.nonCurrentAssets || []).map((row: any) => (
                    <div
                      key={row.code}
                      onClick={() => setSelectedLedgerAccount({ code: row.code, name: row.name, balance: row.amount })}
                      className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="flex items-center space-x-2">
                        <span className="font-mono text-amber-600 font-bold">{row.code}</span>
                        <span>{row.name}</span>
                        <Eye className="w-3 h-3 text-slate-400" />
                      </span>
                      <span className="font-mono font-bold">KES {Number(row.amount || 0).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 font-extrabold">
                    <span>Total Non-Current Assets</span>
                    <span className="font-mono">KES {(bs?.totalNonCurrentAssets ?? 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-400 mb-2">Current Assets</div>
                <div className="space-y-1.5">
                  {(bs?.currentAssets || []).map((row: any) => (
                    <div
                      key={row.code}
                      onClick={() => setSelectedLedgerAccount({ code: row.code, name: row.name, balance: row.amount })}
                      className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="flex items-center space-x-2">
                        <span className="font-mono text-amber-600 font-bold">{row.code}</span>
                        <span>{row.name}</span>
                        <Eye className="w-3 h-3 text-slate-400" />
                      </span>
                      <span className="font-mono font-bold">KES {Number(row.amount || 0).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 font-extrabold">
                    <span>Total Current Assets</span>
                    <span className="font-mono">KES {(bs?.totalCurrentAssets ?? 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-700 text-white rounded-2xl flex justify-between font-black text-sm">
                <span>TOTAL ASSETS</span>
                <span className="font-mono">KES {(bs?.totalAssets ?? 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-amber-700 dark:text-amber-400 border-b border-slate-100 dark:border-slate-800 pb-2">
                LIABILITIES &amp; EQUITY
              </h3>

              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-400 mb-2">Current &amp; Non-Current Liabilities</div>
                <div className="space-y-1.5">
                  {[...(bs?.currentLiabilities || []), ...(bs?.nonCurrentLiabilities || [])].map((row: any) => (
                    <div
                      key={row.code}
                      onClick={() => setSelectedLedgerAccount({ code: row.code, name: row.name, balance: row.amount })}
                      className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="flex items-center space-x-2">
                        <span className="font-mono text-amber-600 font-bold">{row.code}</span>
                        <span>{row.name}</span>
                        <Eye className="w-3 h-3 text-slate-400" />
                      </span>
                      <span className="font-mono font-bold">KES {Number(row.amount || 0).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 font-extrabold">
                    <span>Total Liabilities</span>
                    <span className="font-mono">KES {(bs?.totalLiabilities ?? 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-400 mb-2">Capital Fund &amp; Retained Surplus</div>
                <div className="space-y-1.5">
                  {(bs?.equityRows || []).map((row: any) => (
                    <div
                      key={row.code}
                      onClick={() => setSelectedLedgerAccount({ code: row.code, name: row.name, balance: row.amount })}
                      className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="flex items-center space-x-2">
                        <span className="font-mono text-amber-600 font-bold">{row.code}</span>
                        <span>{row.name}</span>
                      </span>
                      <span className="font-mono font-bold">KES {Number(row.amount || 0).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 font-extrabold">
                    <span>Total Institutional Equity</span>
                    <span className="font-mono">KES {(bs?.totalEquity ?? 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-900 text-amber-300 rounded-2xl flex justify-between font-black text-sm">
                <span>TOTAL LIABILITIES &amp; EQUITY</span>
                <span className="font-mono">KES {(bs?.totalLiabilitiesAndEquity ?? 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {reportType === 'income-statement' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
          <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
            Statement of Comprehensive Income (FY {comparativeYear})
          </h3>
          <div className="space-y-2">
            <div className="font-extrabold uppercase text-emerald-700 dark:text-emerald-400 text-[11px]">Revenue</div>
            {(inc?.revenueLines || []).length === 0 ? (
              <div className="text-slate-400 italic p-2">No revenue journals posted for FY {comparativeYear}.</div>
            ) : (
              (inc?.revenueLines || []).map((r: any) => (
                <div key={r.code} className="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span>{r.code} — {r.name}</span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">KES {Number(r.amount).toLocaleString()}</span>
                </div>
              ))
            )}
            <div className="flex justify-between p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl font-black">
              <span>TOTAL OPERATING REVENUE</span>
              <span className="font-mono">KES {(inc?.totalRevenue ?? 0).toLocaleString()}</span>
            </div>

            <div className="font-extrabold uppercase text-amber-700 dark:text-amber-400 text-[11px] pt-3">Expenses</div>
            {(inc?.expenseLines || []).length === 0 ? (
              <div className="text-slate-400 italic p-2">No expense journals posted for FY {comparativeYear}.</div>
            ) : (
              (inc?.expenseLines || []).map((e: any) => (
                <div key={e.code} className="flex justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span>{e.code} — {e.name}</span>
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">KES {Number(e.amount).toLocaleString()}</span>
                </div>
              ))
            )}
            <div className="flex justify-between p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl font-black">
              <span>TOTAL OPERATING EXPENSES</span>
              <span className="font-mono">KES {(inc?.totalExpenses ?? 0).toLocaleString()}</span>
            </div>

            <div className="p-4 bg-emerald-700 text-white rounded-2xl flex justify-between items-center font-black text-sm mt-3">
              <span>NET OPERATING SURPLUS / (DEFICIT) ({inc?.marginPercent ?? 0}%)</span>
              <span className="font-mono text-lg">KES {(inc?.netSurplus ?? 0).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {reportType === 'cash-flow' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
          <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
            Statement of Cash Flows — Direct Method (FY {comparativeYear})
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
              <span>Operating Cash Inflows</span>
              <span className="font-mono font-bold text-emerald-600">+ KES {(cf?.operatingInflows ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
              <span>Operating Cash Outflows</span>
              <span className="font-mono font-bold text-rose-600">- KES {(cf?.operatingOutflows ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl font-extrabold">
              <span>Net Cash from Operating Activities</span>
              <span className="font-mono">KES {(cf?.netOperatingCash ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl font-bold">
              <span>Net Investing Cash Flow (CapEx &amp; Fixed Assets)</span>
              <span className="font-mono">KES {(cf?.netInvestingCash ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl font-bold">
              <span>Net Financing Cash Flow (Capital &amp; Grants)</span>
              <span className="font-mono">KES {(cf?.netFinancingCash ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold">
              <span>Opening Cash &amp; Equivalents</span>
              <span className="font-mono">KES {(cf?.openingCashBalance ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-4 bg-emerald-700 text-white rounded-2xl font-black flex justify-between items-center text-sm">
              <span>ENDING CASH &amp; CASH EQUIVALENTS (Cash + Bank + M-Pesa + Petty Cash)</span>
              <span className="font-mono text-base">KES {(cf?.endingCashBalance ?? 0).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {reportType === 'ratios' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Current Ratio (Liquidity)</span>
              <Scale className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-emerald-600">{ratios?.currentRatio ?? 0} : 1</div>
            <p className="text-[11px] text-slate-500">Current Assets over Current Liabilities. Benchmark &gt; 1.5x.</p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Quick / Acid-Test Ratio</span>
              <TrendingUp className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-indigo-600">{ratios?.quickRatio ?? 0} : 1</div>
            <p className="text-[11px] text-slate-500">Liquid cash &amp; student receivables over current liabilities.</p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Debt-to-Equity Ratio</span>
              <TrendingDown className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-amber-600">{ratios?.debtToEquityRatio ?? 0} : 1</div>
            <p className="text-[11px] text-slate-500">Total liabilities relative to institutional equity.</p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Working Capital</span>
              <Building2 className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-extrabold font-mono text-blue-600">
              KES {(ratios?.workingCapital ?? 0).toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-500">Net short-term operating capital.</p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Net Surplus Margin</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-emerald-600">{ratios?.netSurplusMargin ?? 0}%</div>
            <p className="text-[11px] text-slate-500">Operating surplus share of gross income.</p>
          </div>
        </div>
      )}

      {selectedLedgerAccount && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button onClick={() => setSelectedLedgerAccount(null)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <FileSpreadsheet className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  COA {selectedLedgerAccount.code} — {selectedLedgerAccount.name}
                </h3>
                <p className="text-[10px] text-slate-500 font-mono">
                  Balance: KES {Number(selectedLedgerAccount.balance || 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
              {getMatchingJournals(selectedLedgerAccount.code).length === 0 ? (
                <div className="p-4 text-center text-slate-400 italic">No journal vouchers recorded for this account.</div>
              ) : (
                getMatchingJournals(selectedLedgerAccount.code).map((j: any) => (
                  <div key={j.id} className="p-2.5 space-y-1">
                    <div className="flex justify-between font-mono font-bold text-amber-600">
                      <span>{j.jvNo} ({j.date})</span>
                      <span>KES {Number(j.amount || 0).toLocaleString()}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">{j.particulars}</p>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={() => setSelectedLedgerAccount(null)} className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold cursor-pointer">
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
