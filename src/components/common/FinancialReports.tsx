import React, { useState } from 'react';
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
  RefreshCw,
  Search,
  Printer,
  FileText,
  PieChart,
  Sliders,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  ChevronDown,
  X,
  Layers,
  DollarSign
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
  customJournalEntries?: JournalEntry[];
  asOfDate?: string;
}

const DEFAULT_JOURNAL_ENTRIES: JournalEntry[] = [
  { id: 'jv-101', jvNo: 'JV-2026-001', date: '2026-07-02', drAccount: '1010 - KCB Commercial Operating Account', crAccount: '4010 - TVET Course Tuition Revenue', amount: 450000, particulars: 'Bulk fee collection deposit via KCB EFT Clearing', postedBy: 'Chief Accountant' },
  { id: 'jv-102', jvNo: 'JV-2026-002', date: '2026-07-10', drAccount: '1020 - Safaricom M-Pesa STK Paybill Float', crAccount: '4020 - Coffee Cherry & Seedling Sales Income', amount: 280000, particulars: 'M-Pesa Paybill sweep from parchment coffee auction sale', postedBy: 'Senior Bursar' },
  { id: 'jv-103', jvNo: 'JV-2026-003', date: '2026-07-15', drAccount: '5010 - Faculty & Trainer Salaries Expense', crAccount: '1010 - KCB Commercial Operating Account', amount: 1200000, particulars: 'Monthly faculty payroll disbursement', postedBy: 'HR / Finance Manager' },
  { id: 'jv-104', jvNo: 'JV-2026-004', date: '2026-07-20', drAccount: '1510 - Property, Plant & Equipment (PPE)', crAccount: '2010 - Supplier Accounts Payable', amount: 850000, particulars: 'Purchase of supplementary coffee sensory cupping roaster on credit', postedBy: 'Procurement Bursar' },
  { id: 'jv-105', jvNo: 'JV-2026-005', date: '2026-07-25', drAccount: '2010 - Supplier Accounts Payable', crAccount: '1010 - KCB Commercial Operating Account', amount: 480000, particulars: 'Partial settlement of Yara fertilizer supplier invoice', postedBy: 'Finance Director' }
];

export const FinancialReports: React.FC<FinancialReportsProps> = ({
  customJournalEntries,
  asOfDate: initialAsOfDate = '2026-07-31'
}) => {
  const [reportType, setReportType] = useState<'balance-sheet' | 'income-statement' | 'cash-flow' | 'ratios'>('balance-sheet');
  const [reportingDate, setReportingDate] = useState<string>(initialAsOfDate);
  const [comparativeYear, setComparativeYear] = useState<'2026' | '2025'>('2026');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    nonCurrentAssets: true,
    currentAssets: true,
    currentLiabilities: true,
    nonCurrentLiabilities: true,
    equity: true
  });

  // Drill-down drawer state for detailed ledger view
  const [selectedLedgerAccount, setSelectedLedgerAccount] = useState<{ title: string; code: string; balance: number; drCount: number; crCount: number } | null>(null);

  const entriesToUse = customJournalEntries && customJournalEntries.length > 0 ? customJournalEntries : DEFAULT_JOURNAL_ENTRIES;

  // Toggle tree section expansion
  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Base Chart of Accounts figures (Audited baseline as of starting period)
  const baseCoA = {
    // Non-Current Assets
    ppeOriginalCost: 28500000,
    accumulatedDepreciation: 5700000,
    biologicalAssets: 3360000, // Nursery seedlings & Permanent Coffee Bushes
    intangibleAssets: 1800000, // Software licenses & network infrastructure

    // Current Assets
    kcbBank: 14200000,
    mpesaFloat: 8450000,
    coopBank: 3100000,
    studentReceivables: 6850000,
    coffeeInventory: 1540000,
    suppliesInventory: 3960000,
    prepaidExpenses: 950000,

    // Current Liabilities
    accountsPayable: 2800000,
    taxPayable: 1150000,
    deferredStudentFees: 2400000,
    accruedPayroll: 1850000,

    // Non-Current Liabilities
    bankTermLoan: 20000000,
    capitalGrantReserve: 8500000,

    // Equity & Net Assets
    institutionalCapitalFund: 15000000,
    retainedSurplusPrior: 8610000,
    revaluationReserve: 4500000
  };

  // Compute Journal Vouchers Dr/Cr Impact on specific accounts dynamically
  const getJournalAdjustment = (accountCodePrefix: string) => {
    let drSum = 0;
    let crSum = 0;
    let drCount = 0;
    let crCount = 0;

    entriesToUse.forEach(jv => {
      if (jv.drAccount.startsWith(accountCodePrefix)) {
        drSum += jv.amount;
        drCount++;
      }
      if (jv.crAccount.startsWith(accountCodePrefix)) {
        crSum += jv.amount;
        crCount++;
      }
    });

    return { drSum, crSum, net: drSum - crSum, drCount, crCount };
  };

  // Real-time calculated IFRS Statement of Financial Position Line Items
  const ppeNetBookValue = baseCoA.ppeOriginalCost - baseCoA.accumulatedDepreciation + getJournalAdjustment('1510').net;
  const biologicalAssetsNet = baseCoA.biologicalAssets + getJournalAdjustment('1520').net;
  const intangibleAssetsNet = baseCoA.intangibleAssets + getJournalAdjustment('1530').net;
  const totalNonCurrentAssets = ppeNetBookValue + biologicalAssetsNet + intangibleAssetsNet;

  const kcbBankNet = baseCoA.kcbBank + getJournalAdjustment('1010').net;
  const mpesaFloatNet = baseCoA.mpesaFloat + getJournalAdjustment('1020').net;
  const coopBankNet = baseCoA.coopBank + getJournalAdjustment('1030').net;
  const receivablesNet = baseCoA.studentReceivables + getJournalAdjustment('1200').net;
  const coffeeInventoryNet = baseCoA.coffeeInventory + getJournalAdjustment('1310').net;
  const suppliesInventoryNet = baseCoA.suppliesInventory + getJournalAdjustment('1320').net;
  const prepaidNet = baseCoA.prepaidExpenses + getJournalAdjustment('1400').net;
  const totalCurrentAssets = kcbBankNet + mpesaFloatNet + coopBankNet + receivablesNet + coffeeInventoryNet + suppliesInventoryNet + prepaidNet;

  const totalAssets = totalNonCurrentAssets + totalCurrentAssets;

  // Liabilities calculation
  const accountsPayableNet = baseCoA.accountsPayable - getJournalAdjustment('2010').net; // AP increases with CR
  const taxPayableNet = baseCoA.taxPayable - getJournalAdjustment('2020').net;
  const deferredFeesNet = baseCoA.deferredStudentFees - getJournalAdjustment('2040').net;
  const accruedPayrollNet = baseCoA.accruedPayroll - getJournalAdjustment('2050').net;
  const totalCurrentLiabilities = accountsPayableNet + taxPayableNet + deferredFeesNet + accruedPayrollNet;

  const bankTermLoanNet = baseCoA.bankTermLoan - getJournalAdjustment('2030').net;
  const capitalGrantNet = baseCoA.capitalGrantReserve - getJournalAdjustment('2500').net;
  const totalNonCurrentLiabilities = bankTermLoanNet + capitalGrantNet;

  const totalLiabilities = totalCurrentLiabilities + totalNonCurrentLiabilities;

  // Operating Revenue & Expenses (for dynamic Current Year Retained Surplus)
  const tuitionRevenue = 18200000 + (getJournalAdjustment('4010').crSum - getJournalAdjustment('4010').drSum);
  const coffeeProduceRevenue = 9250000 + (getJournalAdjustment('4020').crSum - getJournalAdjustment('4020').drSum);
  const grantsDonationsRevenue = 5400000 + (getJournalAdjustment('4030').crSum - getJournalAdjustment('4030').drSum);
  const totalOperatingRevenue = tuitionRevenue + coffeeProduceRevenue + grantsDonationsRevenue;

  const facultySalaries = 7200000 + getJournalAdjustment('5010').net;
  const farmInputsExpense = 3450000 + getJournalAdjustment('5020').net;
  const utilitiesDepreciation = 2100000 + getJournalAdjustment('5030').net;
  const adminOtherExpense = 1850000 + getJournalAdjustment('5040').net;
  const totalOperatingExpenses = facultySalaries + farmInputsExpense + utilitiesDepreciation + adminOtherExpense;

  const currentPeriodSurplus = totalOperatingRevenue - totalOperatingExpenses;

  // Equity calculation
  const institutionalCapital = baseCoA.institutionalCapitalFund;
  const retainedSurplusTotal = baseCoA.retainedSurplusPrior + currentPeriodSurplus;
  const revaluationReserveNet = baseCoA.revaluationReserve;
  const totalEquity = institutionalCapital + retainedSurplusTotal + revaluationReserveNet;

  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

  // Double-Entry Balance Check (Tolerance KES 1)
  const isBalanced = Math.abs(totalAssets - totalLiabilitiesAndEquity) <= 1;
  const discrepancy = totalAssets - totalLiabilitiesAndEquity;

  // Financial Health Ratios (IFRS Metrics)
  const currentRatio = totalCurrentLiabilities > 0 ? (totalCurrentAssets / totalCurrentLiabilities).toFixed(2) : '0.00';
  const quickRatio = totalCurrentLiabilities > 0 ? ((kcbBankNet + mpesaFloatNet + coopBankNet + receivablesNet) / totalCurrentLiabilities).toFixed(2) : '0.00';
  const debtToEquityRatio = totalEquity > 0 ? (totalLiabilities / totalEquity).toFixed(2) : '0.00';
  const workingCapital = totalCurrentAssets - totalCurrentLiabilities;
  const netProfitMargin = totalOperatingRevenue > 0 ? ((currentPeriodSurplus / totalOperatingRevenue) * 100).toFixed(1) : '0.0';

  // Export CSV of Statement of Financial Position
  const handleExportCSV = () => {
    const csvRows = [
      ['VAMPIRE & BEAN INSTITUTE OF TECHNOLOGY (VBIT)'],
      ['STATEMENT OF FINANCIAL POSITION (BALANCE SHEET) - IFRS IAS 1'],
      [`As of Date: ${reportingDate}`, `Reporting Period: FY ${comparativeYear}`],
      [''],
      ['ACCOUNT CATEGORY', 'COA CODE', 'BALANCE (KES)'],
      ['NON-CURRENT ASSETS'],
      ['Property, Plant & Equipment (PPE Net)', '1510', Math.round(ppeNetBookValue)],
      ['Biological Assets (Coffee Bushes & Seedlings)', '1520', Math.round(biologicalAssetsNet)],
      ['Intangible Assets & Software Network', '1530', Math.round(intangibleAssetsNet)],
      ['TOTAL NON-CURRENT ASSETS', '', Math.round(totalNonCurrentAssets)],
      [''],
      ['CURRENT ASSETS'],
      ['KCB Commercial Operating Account', '1010', Math.round(kcbBankNet)],
      ['Safaricom M-Pesa STK Paybill Float', '1020', Math.round(mpesaFloatNet)],
      ['Co-operative Bank Fee Account', '1030', Math.round(coopBankNet)],
      ['Student Fee Accounts Receivable', '1200', Math.round(receivablesNet)],
      ['Coffee Parchment Inventory Stock', '1310', Math.round(coffeeInventoryNet)],
      ['Farm Inputs & Supplies Stock', '1320', Math.round(suppliesInventoryNet)],
      ['Prepaid Expenses & Security Deposits', '1400', Math.round(prepaidNet)],
      ['TOTAL CURRENT ASSETS', '', Math.round(totalCurrentAssets)],
      ['TOTAL ASSETS', '', Math.round(totalAssets)],
      [''],
      ['CURRENT LIABILITIES'],
      ['Supplier Accounts Payable', '2010', Math.round(accountsPayableNet)],
      ['KRA VAT & Statutory Tax Payable', '2020', Math.round(taxPayableNet)],
      ['Deferred Student Advance Fee Income', '2040', Math.round(deferredFeesNet)],
      ['Accrued Payroll & Statutory Liabilities', '2050', Math.round(accruedPayrollNet)],
      ['TOTAL CURRENT LIABILITIES', '', Math.round(totalCurrentLiabilities)],
      [''],
      ['NON-CURRENT LIABILITIES'],
      ['Agri-Development Bank Term Loan', '2030', Math.round(bankTermLoanNet)],
      ['Capital Grant & Development Reserve', '2500', Math.round(capitalGrantNet)],
      ['TOTAL NON-CURRENT LIABILITIES', '', Math.round(totalNonCurrentLiabilities)],
      ['TOTAL LIABILITIES', '', Math.round(totalLiabilities)],
      [''],
      ['EQUITY & NET ASSETS'],
      ['Institutional Endowment & Capital Fund', '3010', Math.round(institutionalCapital)],
      ['Retained Surplus / Accumulated Fund', '3020', Math.round(retainedSurplusTotal)],
      ['Revaluation Reserve', '3030', Math.round(revaluationReserveNet)],
      ['TOTAL EQUITY', '', Math.round(totalEquity)],
      ['TOTAL LIABILITIES AND EQUITY', '', Math.round(totalLiabilitiesAndEquity)],
      ['BALANCE EQUALITY VERIFICATION', isBalanced ? 'VERIFIED EQUAL' : 'DISCREPANCY DETECTED', discrepancy]
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.map(cell => `"${cell}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VBIT_IFRS_Balance_Sheet_${reportingDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
              <Scale className="w-4 h-4" />
              <span>IFRS International Financial Reporting Standards & IAS 1 Suite</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              Statement of Financial Position (Balance Sheet) & Financial Reports
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time balance sheet generated directly from double-entry general journal postings, ensuring TVETA, Auditor-General, and IFRS compliance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
              <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-bold text-slate-700 dark:text-slate-300">As Of Date:</span>
              <input
                type="date"
                value={reportingDate}
                onChange={e => setReportingDate(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-2.5 py-1 font-mono font-bold text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
              <button
                onClick={() => setComparativeYear('2026')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${comparativeYear === '2026' ? 'bg-[#4A2C11] text-amber-300 shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
              >
                FY 2026
              </button>
              <button
                onClick={() => setComparativeYear('2025')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${comparativeYear === '2025' ? 'bg-[#4A2C11] text-amber-300 shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
              >
                FY 2025
              </button>
            </div>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 text-white dark:text-slate-900 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer shadow-md"
            >
              <Printer className="w-4 h-4 text-amber-400 dark:text-amber-600" />
              <span>Print Statement</span>
            </button>
          </div>
        </div>

        {/* Double-Entry Equality & Key Statement Summaries */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 text-xs">
          {/* Status 1: Total Assets */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Total Assets</span>
              <Building2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
              KES {Math.round(totalAssets).toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              Non-Current: KES {Math.round(totalNonCurrentAssets).toLocaleString()} | Current: KES {Math.round(totalCurrentAssets).toLocaleString()}
            </div>
          </div>

          {/* Status 2: Total Liabilities */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1">
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Total Liabilities</span>
              <TrendingDown className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-amber-700 dark:text-amber-400">
              KES {Math.round(totalLiabilities).toLocaleString()}
            </div>
            <div className="text-[10px] text-amber-700/80 dark:text-amber-400/80 font-medium">
              Current AP & Taxes + Long-Term Loans
            </div>
          </div>

          {/* Status 3: Total Equity & Net Assets */}
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-1">
            <div className="flex items-center justify-between text-indigo-700 dark:text-indigo-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Total Equity & Funds</span>
              <FileSpreadsheet className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
              KES {Math.round(totalEquity).toLocaleString()}
            </div>
            <div className="text-[10px] text-indigo-600/80 dark:text-indigo-400/80 font-medium">
              Retained Surplus: KES {Math.round(retainedSurplusTotal).toLocaleString()}
            </div>
          </div>

          {/* Status 4: IFRS Double-Entry Verification Badge */}
          <div className={`p-4 rounded-2xl border space-y-1 flex flex-col justify-between ${isBalanced ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900 dark:text-emerald-300' : 'bg-red-500/10 border-red-500/40 text-red-900 dark:text-red-300'}`}>
            <div className="flex items-center justify-between font-bold text-[11px] uppercase tracking-wider">
              <span>IFRS Balance Status</span>
              {isBalanced ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-500" />}
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight">
                {isBalanced ? '100% BALANCED' : 'UNBALANCED DISCREPANCY'}
              </div>
              <div className="text-[10px] font-mono mt-0.5">
                {isBalanced ? 'Assets = Liabilities + Equity' : `Discrepancy: KES ${Math.abs(discrepancy).toLocaleString()}`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Reports View Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setReportType('balance-sheet')}
            className={`px-4 py-2.5 rounded-xl font-extrabold flex items-center space-x-2 transition-all cursor-pointer ${reportType === 'balance-sheet' ? 'bg-[#4A2C11] text-amber-300 shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <Scale className="w-4 h-4" />
            <span>Statement of Financial Position (Balance Sheet)</span>
          </button>

          <button
            onClick={() => setReportType('income-statement')}
            className={`px-4 py-2.5 rounded-xl font-extrabold flex items-center space-x-2 transition-all cursor-pointer ${reportType === 'income-statement' ? 'bg-[#4A2C11] text-amber-300 shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Statement of Comprehensive Income (P&L)</span>
          </button>

          <button
            onClick={() => setReportType('cash-flow')}
            className={`px-4 py-2.5 rounded-xl font-extrabold flex items-center space-x-2 transition-all cursor-pointer ${reportType === 'cash-flow' ? 'bg-[#4A2C11] text-amber-300 shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Statement of Cash Flows (IAS 7)</span>
          </button>

          <button
            onClick={() => setReportType('ratios')}
            className={`px-4 py-2.5 rounded-xl font-extrabold flex items-center space-x-2 transition-all cursor-pointer ${reportType === 'ratios' ? 'bg-[#4A2C11] text-amber-300 shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <PieChart className="w-4 h-4" />
            <span>IFRS Financial Ratios & Analytics</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search accounts or codes..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-medium text-xs"
          />
        </div>
      </div>

      {/* VIEW 1: STATEMENT OF FINANCIAL POSITION (BALANCE SHEET) */}
      {reportType === 'balance-sheet' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
          {/* Statement Header */}
          <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-center space-y-1">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              VAMPIRE & BEAN INSTITUTE OF TECHNOLOGY (VBIT)
            </h3>
            <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 uppercase">
              STATEMENT OF FINANCIAL POSITION (BALANCE SHEET)
            </h4>
            <p className="text-xs text-slate-500 font-mono">
              Prepared in accordance with International Financial Reporting Standards (IFRS) — As of {reportingDate}
            </p>
          </div>

          <div className="p-6 space-y-8">
            {/* SECTION A: ASSETS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-emerald-700 text-white p-3 rounded-2xl font-black text-sm uppercase tracking-wider">
                <span>1. ASSETS</span>
                <span className="font-mono">KES {Math.round(totalAssets).toLocaleString()}</span>
              </div>

              {/* NON-CURRENT ASSETS */}
              <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <button
                  onClick={() => toggleSection('nonCurrentAssets')}
                  className="w-full flex items-center justify-between text-left font-extrabold text-slate-900 dark:text-slate-100 text-xs border-b border-slate-100 dark:border-slate-800 pb-2 cursor-pointer"
                >
                  <span className="flex items-center space-x-2">
                    {expandedSections.nonCurrentAssets ? <ChevronDown className="w-4 h-4 text-emerald-600" /> : <ChevronRight className="w-4 h-4 text-emerald-600" />}
                    <span>1.1 NON-CURRENT ASSETS</span>
                  </span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">
                    KES {Math.round(totalNonCurrentAssets).toLocaleString()}
                  </span>
                </button>

                {expandedSections.nonCurrentAssets && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60 pl-4 font-medium">
                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Property, Plant & Equipment (PPE Net)</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1510 — Milling machinery, tractors, buildings</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(ppeNetBookValue).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'PPE Net', code: '1510', balance: ppeNetBookValue, ...getJournalAdjustment('1510') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Biological Assets (Coffee Bushes & Nursery)</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1520 — IAS 41 Agriculture valuation</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(biologicalAssetsNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Biological Assets', code: '1520', balance: biologicalAssetsNet, ...getJournalAdjustment('1520') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Intangible Assets & Software Infrastructure</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1530 — LMS enterprise licenses & network</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(intangibleAssetsNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Intangible Assets', code: '1530', balance: intangibleAssetsNet, ...getJournalAdjustment('1530') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CURRENT ASSETS */}
              <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <button
                  onClick={() => toggleSection('currentAssets')}
                  className="w-full flex items-center justify-between text-left font-extrabold text-slate-900 dark:text-slate-100 text-xs border-b border-slate-100 dark:border-slate-800 pb-2 cursor-pointer"
                >
                  <span className="flex items-center space-x-2">
                    {expandedSections.currentAssets ? <ChevronDown className="w-4 h-4 text-emerald-600" /> : <ChevronRight className="w-4 h-4 text-emerald-600" />}
                    <span>1.2 CURRENT ASSETS</span>
                  </span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">
                    KES {Math.round(totalCurrentAssets).toLocaleString()}
                  </span>
                </button>

                {expandedSections.currentAssets && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60 pl-4 font-medium">
                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">KCB Commercial Operating Bank Account</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1010 — Primary institutional account</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(kcbBankNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'KCB Bank Account', code: '1010', balance: kcbBankNet, ...getJournalAdjustment('1010') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Safaricom M-Pesa STK Paybill Float</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1020 — Mobile fee collection float</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(mpesaFloatNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'M-Pesa Paybill Float', code: '1020', balance: mpesaFloatNet, ...getJournalAdjustment('1020') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Co-operative Bank Fee Collection Account</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1030 — Student tuition clearing account</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(coopBankNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Co-op Bank Account', code: '1030', balance: coopBankNet, ...getJournalAdjustment('1030') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Student Fee Accounts Receivable</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1200 — Outstanding student tuition balances</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(receivablesNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Student Receivables', code: '1200', balance: receivablesNet, ...getJournalAdjustment('1200') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Coffee Parchment & Harvest Inventory</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1310 — IAS 2 Inventory valuation</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(coffeeInventoryNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Coffee Inventory', code: '1310', balance: coffeeInventoryNet, ...getJournalAdjustment('1310') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Farm Inputs, Fertilizer & Supplies Stock</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1320 — Agricultural chemicals & reagents</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(suppliesInventoryNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Supplies Stock', code: '1320', balance: suppliesInventoryNet, ...getJournalAdjustment('1320') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Prepaid Expenses & Utility Security Deposits</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 1400 — Prepayments for campus facilities</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(prepaidNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Prepaid Expenses', code: '1400', balance: prepaidNet, ...getJournalAdjustment('1400') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION B: LIABILITIES */}
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-amber-700 text-white p-3 rounded-2xl font-black text-sm uppercase tracking-wider">
                <span>2. LIABILITIES</span>
                <span className="font-mono">KES {Math.round(totalLiabilities).toLocaleString()}</span>
              </div>

              {/* CURRENT LIABILITIES */}
              <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <button
                  onClick={() => toggleSection('currentLiabilities')}
                  className="w-full flex items-center justify-between text-left font-extrabold text-slate-900 dark:text-slate-100 text-xs border-b border-slate-100 dark:border-slate-800 pb-2 cursor-pointer"
                >
                  <span className="flex items-center space-x-2">
                    {expandedSections.currentLiabilities ? <ChevronDown className="w-4 h-4 text-amber-600" /> : <ChevronRight className="w-4 h-4 text-amber-600" />}
                    <span>2.1 CURRENT LIABILITIES</span>
                  </span>
                  <span className="font-mono text-amber-700 dark:text-amber-400">
                    KES {Math.round(totalCurrentLiabilities).toLocaleString()}
                  </span>
                </button>

                {expandedSections.currentLiabilities && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60 pl-4 font-medium">
                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Supplier Accounts Payable (Procurement)</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 2010 — Unpaid vendor bills & invoices</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(accountsPayableNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Supplier Accounts Payable', code: '2010', balance: accountsPayableNet, ...getJournalAdjustment('2010') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">KRA VAT & Statutory Tax Liabilities</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 2020 — VAT payable & Withholding tax</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(taxPayableNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'KRA Tax Liabilities', code: '2020', balance: taxPayableNet, ...getJournalAdjustment('2020') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Deferred Advance Student Fee Collections</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 2040 — Unearned tuition fees for upcoming semester</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(deferredFeesNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Deferred Student Fees', code: '2040', balance: deferredFeesNet, ...getJournalAdjustment('2040') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Accrued Payroll & Statutory Deductions</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 2050 — PAYE, NSSF, SHIF, Housing Levy accrued</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(accruedPayrollNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Accrued Payroll Liabilities', code: '2050', balance: accruedPayrollNet, ...getJournalAdjustment('2050') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* NON-CURRENT LIABILITIES */}
              <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <button
                  onClick={() => toggleSection('nonCurrentLiabilities')}
                  className="w-full flex items-center justify-between text-left font-extrabold text-slate-900 dark:text-slate-100 text-xs border-b border-slate-100 dark:border-slate-800 pb-2 cursor-pointer"
                >
                  <span className="flex items-center space-x-2">
                    {expandedSections.nonCurrentLiabilities ? <ChevronDown className="w-4 h-4 text-amber-600" /> : <ChevronRight className="w-4 h-4 text-amber-600" />}
                    <span>2.2 NON-CURRENT LIABILITIES</span>
                  </span>
                  <span className="font-mono text-amber-700 dark:text-amber-400">
                    KES {Math.round(totalNonCurrentLiabilities).toLocaleString()}
                  </span>
                </button>

                {expandedSections.nonCurrentLiabilities && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60 pl-4 font-medium">
                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Agri-Development Bank Long-Term Term Loan</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 2030 — 10-Year processing mill facility</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(bankTermLoanNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Agri Bank Term Loan', code: '2030', balance: bankTermLoanNet, ...getJournalAdjustment('2030') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Capital Grant & Development Reserve</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 2500 — Deferred institutional capital grant</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          KES {Math.round(capitalGrantNet).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedLedgerAccount({ title: 'Capital Grant Reserve', code: '2500', balance: capitalGrantNet, ...getJournalAdjustment('2500') })}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION C: EQUITY & NET ASSETS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-indigo-700 text-white p-3 rounded-2xl font-black text-sm uppercase tracking-wider">
                <span>3. EQUITY & NET ASSETS</span>
                <span className="font-mono">KES {Math.round(totalEquity).toLocaleString()}</span>
              </div>

              <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <button
                  onClick={() => toggleSection('equity')}
                  className="w-full flex items-center justify-between text-left font-extrabold text-slate-900 dark:text-slate-100 text-xs border-b border-slate-100 dark:border-slate-800 pb-2 cursor-pointer"
                >
                  <span className="flex items-center space-x-2">
                    {expandedSections.equity ? <ChevronDown className="w-4 h-4 text-indigo-600" /> : <ChevronRight className="w-4 h-4 text-indigo-600" />}
                    <span>3.1 INSTITUTIONAL CAPITAL & SURPLUS FUNDS</span>
                  </span>
                  <span className="font-mono text-indigo-700 dark:text-indigo-400">
                    KES {Math.round(totalEquity).toLocaleString()}
                  </span>
                </button>

                {expandedSections.equity && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60 pl-4 font-medium">
                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Institutional Endowment & Founder Capital Fund</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 3010 — Permanent capital fund</span>
                      </div>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        KES {Math.round(institutionalCapital).toLocaleString()}
                      </span>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Retained Surplus / Accumulated Operating Fund</span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          COA Ref: 3020 — Prior: KES {Math.round(baseCoA.retainedSurplusPrior).toLocaleString()} + FY Surplus: KES {Math.round(currentPeriodSurplus).toLocaleString()}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        KES {Math.round(retainedSurplusTotal).toLocaleString()}
                      </span>
                    </div>

                    <div className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">Revaluation Reserve (Biological & Land PPE)</span>
                        <span className="text-[10px] text-slate-400 block font-mono">COA Ref: 3030 — Asset revaluation surplus</span>
                      </div>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        KES {Math.round(revaluationReserveNet).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* GRAND TOTAL: TOTAL LIABILITIES AND EQUITY */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white font-black text-sm flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
              <div className="flex items-center space-x-2">
                <Scale className="w-5 h-5 text-amber-400" />
                <span>TOTAL LIABILITIES AND EQUITY</span>
              </div>
              <div className="text-right font-mono text-base text-amber-300">
                KES {Math.round(totalLiabilitiesAndEquity).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: STATEMENT OF COMPREHENSIVE INCOME (P&L) */}
      {reportType === 'income-statement' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
          <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-center space-y-1">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              VAMPIRE & BEAN INSTITUTE OF TECHNOLOGY (VBIT)
            </h3>
            <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 uppercase">
              STATEMENT OF COMPREHENSIVE INCOME (INCOME & EXPENDITURE)
            </h4>
            <p className="text-xs text-slate-500 font-mono">
              For the Period Ended {reportingDate} — IFRS IAS 1 Compliant
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* Revenue Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-emerald-700 text-white p-3 rounded-2xl font-black text-xs uppercase">
                <span>1. OPERATING REVENUE & INFLOWS</span>
                <span className="font-mono">KES {Math.round(totalOperatingRevenue).toLocaleString()}</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 font-medium pl-4">
                <div className="py-2.5 flex justify-between">
                  <span>4010 - TVET Course Tuition & Academic Fees</span>
                  <span className="font-mono font-bold text-emerald-600">KES {Math.round(tuitionRevenue).toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>4020 - Parchment Coffee Auction & Seedling Sales</span>
                  <span className="font-mono font-bold text-emerald-600">KES {Math.round(coffeeProduceRevenue).toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>4030 - Institutional Grants, Lab Analysis & Facilities Rental</span>
                  <span className="font-mono font-bold text-emerald-600">KES {Math.round(grantsDonationsRevenue).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Expenses Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-amber-700 text-white p-3 rounded-2xl font-black text-xs uppercase">
                <span>2. OPERATING EXPENDITURE & OVERHEADS</span>
                <span className="font-mono">KES {Math.round(totalOperatingExpenses).toLocaleString()}</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 font-medium pl-4">
                <div className="py-2.5 flex justify-between">
                  <span>5010 - Faculty & Trainer Salaries Expense</span>
                  <span className="font-mono font-bold text-amber-600">KES {Math.round(facultySalaries).toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>5020 - Farm Fertilizers, Soil Inputs & Reagents</span>
                  <span className="font-mono font-bold text-amber-600">KES {Math.round(farmInputsExpense).toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>5030 - Wet Mill Utilities & PPE Depreciation Expense</span>
                  <span className="font-mono font-bold text-amber-600">KES {Math.round(utilitiesDepreciation).toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>5040 - Administration, TVETA Renewals & Audits</span>
                  <span className="font-mono font-bold text-amber-600">KES {Math.round(adminOtherExpense).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Net Surplus Result */}
            <div className="p-4 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-between font-extrabold text-sm">
              <span className="text-emerald-900 dark:text-emerald-300">NET OPERATING SURPLUS / COMPREHENSIVE INCOME:</span>
              <span className="font-mono text-emerald-700 dark:text-emerald-400 text-base">
                KES {Math.round(currentPeriodSurplus).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: STATEMENT OF CASH FLOWS (IAS 7) */}
      {reportType === 'cash-flow' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
          <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-center space-y-1">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              VAMPIRE & BEAN INSTITUTE OF TECHNOLOGY (VBIT)
            </h3>
            <h4 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase">
              STATEMENT OF CASH FLOWS (INDIRECT METHOD - IAS 7)
            </h4>
            <p className="text-xs text-slate-500 font-mono">
              For the Period Ended {reportingDate}
            </p>
          </div>

          <div className="p-6 space-y-4 font-medium">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase">
                1. Cash Flows from Operating Activities
              </div>
              <div className="space-y-2 text-slate-700 dark:text-slate-300 pl-3">
                <div className="flex justify-between">
                  <span>Net Surplus Before Taxation:</span>
                  <span className="font-mono font-bold">KES {Math.round(currentPeriodSurplus).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Adjustment for PPE Depreciation Expense:</span>
                  <span className="font-mono">+ KES 1,625,000</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>(Increase)/Decrease in Student Receivables:</span>
                  <span className="font-mono">- KES 450,000</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Increase/(Decrease) in Supplier Accounts Payable:</span>
                  <span className="font-mono">+ KES 370,000</span>
                </div>
              </div>
              <div className="flex justify-between font-bold border-t border-slate-200 dark:border-slate-700 pt-2 text-emerald-600">
                <span>Net Cash Generated from Operating Activities:</span>
                <span className="font-mono">KES {Math.round(currentPeriodSurplus + 1545000).toLocaleString()}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase">
                2. Cash Flows from Investing Activities
              </div>
              <div className="space-y-2 text-slate-700 dark:text-slate-300 pl-3">
                <div className="flex justify-between text-slate-500">
                  <span>Purchase of Coffee Milling Machinery & Lab Equipment:</span>
                  <span className="font-mono text-amber-600">- KES 850,000</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Investment in Nursery Biological Assets:</span>
                  <span className="font-mono text-amber-600">- KES 420,000</span>
                </div>
              </div>
              <div className="flex justify-between font-bold border-t border-slate-200 dark:border-slate-700 pt-2 text-amber-600">
                <span>Net Cash Used in Investing Activities:</span>
                <span className="font-mono">- KES 1,270,000</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase">
                3. Cash Flows from Financing Activities
              </div>
              <div className="space-y-2 text-slate-700 dark:text-slate-300 pl-3">
                <div className="flex justify-between text-slate-500">
                  <span>Repayment of Agri Bank Long-Term Term Loan:</span>
                  <span className="font-mono text-amber-600">- KES 500,000</span>
                </div>
              </div>
              <div className="flex justify-between font-bold border-t border-slate-200 dark:border-slate-700 pt-2 text-amber-600">
                <span>Net Cash Used in Financing Activities:</span>
                <span className="font-mono">- KES 500,000</span>
              </div>
            </div>

            <div className="p-4 bg-emerald-700 text-white rounded-2xl font-black text-xs flex justify-between items-center">
              <span>NET CASH AND CASH EQUIVALENTS AT END OF PERIOD:</span>
              <span className="font-mono text-base">
                KES {Math.round(kcbBankNet + mpesaFloatNet + coopBankNet).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: IFRS FINANCIAL RATIOS & ANALYTICS */}
      {reportType === 'ratios' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Current Ratio */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Current Ratio (Liquidity)</span>
              <Scale className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {currentRatio} : 1
            </div>
            <p className="text-[11px] text-slate-500">
              Current Assets (KES {(totalCurrentAssets / 1000000).toFixed(1)}M) vs Current Liabilities (KES {(totalCurrentLiabilities / 1000000).toFixed(1)}M). IFRS Benchmark &gt; 1.5x.
            </p>
          </div>

          {/* Card 2: Quick / Acid Test Ratio */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Quick / Acid-Test Ratio</span>
              <TrendingUp className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
              {quickRatio} : 1
            </div>
            <p className="text-[11px] text-slate-500">
              Immediate cash + receivables over current liabilities (excluding stock). Outstanding liquid position.
            </p>
          </div>

          {/* Card 3: Debt-to-Equity Ratio */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Debt-to-Equity Ratio</span>
              <TrendingDown className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
              {debtToEquityRatio} : 1
            </div>
            <p className="text-[11px] text-slate-500">
              Total Liabilities (KES {(totalLiabilities / 1000000).toFixed(1)}M) over Equity Funds (KES {(totalEquity / 1000000).toFixed(1)}M). Moderate leverage.
            </p>
          </div>

          {/* Card 4: Working Capital */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Working Capital Position</span>
              <Building2 className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
              KES {Math.round(workingCapital).toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-500">
              Net operating liquidity available for day-to-day institution operations.
            </p>
          </div>

          {/* Card 5: Net Profit Surplus Margin */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-500 font-bold text-xs uppercase">
              <span>Operating Surplus Margin</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {netProfitMargin}%
            </div>
            <p className="text-[11px] text-slate-500">
              Percentage of total operating revenue converted into institutional net surplus.
            </p>
          </div>
        </div>
      )}

      {/* Drill-down Modal for Ledger Account Vouchers */}
      {selectedLedgerAccount && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setSelectedLedgerAccount(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <FileSpreadsheet className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  COA {selectedLedgerAccount.code} — {selectedLedgerAccount.title}
                </h3>
                <p className="text-[10px] text-slate-500 font-mono">
                  Double-entry ledger audit breakdown & journal postings
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">Current Account Balance</span>
                <span className="font-mono font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                  KES {Math.round(selectedLedgerAccount.balance).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">Journal Postings Count</span>
                <span className="font-mono font-bold text-emerald-600">
                  Dr: {selectedLedgerAccount.drCount} | Cr: {selectedLedgerAccount.crCount}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-slate-500 uppercase text-[10px] block">Matching Journal Voucher Postings:</span>
              <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {entriesToUse.filter(e => e.drAccount.includes(selectedLedgerAccount.code) || e.crAccount.includes(selectedLedgerAccount.code)).length === 0 ? (
                  <div className="p-4 text-center text-slate-400 italic">No manual journal entries recorded for this account code in period.</div>
                ) : (
                  entriesToUse.filter(e => e.drAccount.includes(selectedLedgerAccount.code) || e.crAccount.includes(selectedLedgerAccount.code)).map(j => (
                    <div key={j.id} className="p-2.5 space-y-1">
                      <div className="flex justify-between font-mono font-bold text-amber-600">
                        <span>{j.jvNo} ({j.date})</span>
                        <span>KES {j.amount.toLocaleString()}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">{j.particulars}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedLedgerAccount(null)}
                className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold cursor-pointer"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
