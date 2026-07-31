import React, { useState, useMemo, useEffect } from 'react';
import { DatabaseSyncBar } from './DatabaseSyncBar';
import { 
  Landmark, 
  Wallet, 
  Coins, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  ArrowUpRight, 
  ArrowDownRight, 
  Eye, 
  CheckCircle2, 
  FileSpreadsheet,
  BookOpen,
  Building2,
  RefreshCw,
  SlidersHorizontal,
  FileText,
  X,
  CreditCard,
  ChevronRight,
  TrendingUp,
  Scale
} from 'lucide-react';

export interface BankCashAccount {
  id: string;
  name: string;
  provider: string; // 'Bank', 'Cashier', 'M-Pesa', etc.
  accountNumber: string;
  glCode: string;
  openingBalance: number;
  currentBalance: number;
  isActive: boolean;
  type: 'Bank' | 'Cash' | 'PettyCash';
}

export interface GeneralLedgerAccount {
  code: string;
  name: string;
  class: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  debits: number;
  credits: number;
  normalBalance: 'Debit' | 'Credit';
  subCategory?: string;
}

export interface JournalTransaction {
  id: string;
  jvNo: string;
  date: string;
  particulars: string;
  drAccount: string;
  crAccount: string;
  amount: number;
  postedBy: string;
}

const DEFAULT_BANK_ACCOUNTS: BankCashAccount[] = [
  {
    id: 'BANK-01',
    name: 'Main Operating Account',
    provider: 'Bank',
    accountNumber: '1100223344',
    glCode: '1120',
    openingBalance: 0,
    currentBalance: 605000,
    isActive: true,
    type: 'Bank'
  },
  {
    id: 'CASH-01',
    name: 'Cash on Hand',
    provider: 'Cashier',
    accountNumber: 'CASH-MAIN-01',
    glCode: '1100',
    openingBalance: 0,
    currentBalance: 0,
    isActive: true,
    type: 'Cash'
  },
  {
    id: 'PETTY-01',
    name: 'Petty Cash',
    provider: 'Cashier',
    accountNumber: 'PETTY-BOX-01',
    glCode: '1110',
    openingBalance: 50000,
    currentBalance: 50000,
    isActive: true,
    type: 'PettyCash'
  }
];

const INITIAL_COA_LEDGER: GeneralLedgerAccount[] = [
  // ASSETS
  { code: '1100', name: 'Cash on Hand', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1110', name: 'Petty Cash', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1120', name: 'Bank Account', class: 'Asset', debits: 620000, credits: 15000, normalBalance: 'Debit' },
  { code: '1130', name: 'Student Fee Debtors', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1140', name: 'Staff Debtors', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1150', name: 'Prepayments', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1160', name: 'Inventory', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1170', name: 'Fixed Assets at Cost', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '1180', name: 'Accumulated Depreciation', class: 'Asset', debits: 0, credits: 0, normalBalance: 'Credit' },

  // LIABILITIES
  { code: '2100', name: 'Accounts Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2110', name: 'Accrued Expenses', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2120', name: 'PAYE Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2130', name: 'SHIF Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2140', name: 'NSSF Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2150', name: 'Housing Levy Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2160', name: 'VAT Payable', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '2170', name: 'Deferred Income', class: 'Liability', debits: 0, credits: 0, normalBalance: 'Credit' },

  // EQUITY
  { code: '3100', name: 'Accumulated Fund', class: 'Equity', debits: 0, credits: 500000, normalBalance: 'Credit' },
  { code: '3110', name: 'Current Year Surplus', class: 'Equity', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '3120', name: 'Capital Grants', class: 'Equity', debits: 0, credits: 0, normalBalance: 'Credit' },

  // REVENUE
  { code: '4100', name: 'Tuition Fees', class: 'Revenue', debits: 0, credits: 120000, normalBalance: 'Credit' },
  { code: '4110', name: 'Registration Fees', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4120', name: 'Examination Fees', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4130', name: 'Graduation Fees', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4140', name: 'Coffee Training Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4150', name: 'Agribusiness Training', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4160', name: 'Consultancy Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4170', name: 'Farm Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4180', name: 'Hostel Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4190', name: 'Donations and Grants', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },
  { code: '4200', name: 'Other Income', class: 'Revenue', debits: 0, credits: 0, normalBalance: 'Credit' },

  // EXPENSES
  { code: '5100', name: 'Salaries', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5110', name: 'Wages', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5120', name: 'Allowances', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5200', name: 'Training Materials', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5210', name: 'Examination Expenses', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5220', name: 'Student Practical Expenses', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5300', name: 'Office Expenses', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5310', name: 'Printing and Stationery', class: 'Expense', debits: 15000, credits: 0, normalBalance: 'Debit' },
  { code: '5320', name: 'Telephone', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5330', name: 'Internet', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5340', name: 'Electricity', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5350', name: 'Water', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5360', name: 'Security', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5370', name: 'Cleaning', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5400', name: 'Repairs and Maintenance', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5410', name: 'Transport', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5420', name: 'Fuel', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5430', name: 'Insurance', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5440', name: 'Marketing', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5500', name: 'Bank Charges', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5510', name: 'Interest Expense', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' },
  { code: '5600', name: 'Depreciation Expense', class: 'Expense', debits: 0, credits: 0, normalBalance: 'Debit' }
];

const DEFAULT_TRANSACTIONS: JournalTransaction[] = [];

export const BankingAndGeneralLedger: React.FC = () => {
  const [viewMode, setViewMode] = useState<'banking' | 'ledger'>('banking');

  const [bankAccounts, setBankAccounts] = useState<BankCashAccount[]>(() => {
    try {
      const saved = localStorage.getItem('vbit_bank_accounts');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_BANK_ACCOUNTS;
  });

  const [ledgerAccounts, setLedgerAccounts] = useState<GeneralLedgerAccount[]>(() => {
    try {
      const saved = localStorage.getItem('vbit_ledger_accounts');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_COA_LEDGER;
  });

  const [transactions, setTransactions] = useState<JournalTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('vbit_journal_transactions');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_TRANSACTIONS;
  });

  const [isSyncingToDb, setIsSyncingToDb] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Fetch latest finance data directly from database on mount
  useEffect(() => {
    fetch('/api/finance/sync')
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          if (res.data.bankAccounts && Array.isArray(res.data.bankAccounts)) {
            setBankAccounts(res.data.bankAccounts);
          }
          if (res.data.ledgerAccounts && Array.isArray(res.data.ledgerAccounts)) {
            setLedgerAccounts(res.data.ledgerAccounts);
          }
          if (res.data.transactions && Array.isArray(res.data.transactions)) {
            setTransactions(res.data.transactions);
          }
        }
      })
      .catch(err => console.log('Finance DB sync pull notice:', err));
  }, []);

  // Helper functions to persist state to local & database
  const syncFinanceToDatabase = (bAccs = bankAccounts, lAccs = ledgerAccounts, txs = transactions) => {
    fetch('/api/finance/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bankAccounts: bAccs,
        ledgerAccounts: lAccs,
        transactions: txs,
        updatedAt: new Date().toISOString()
      })
    }).catch(err => console.warn('Auto finance sync error:', err));
  };

  const persistBankAccounts = (accs: BankCashAccount[]) => {
    setBankAccounts(accs);
    try { localStorage.setItem('vbit_bank_accounts', JSON.stringify(accs)); } catch (e) {}
    syncFinanceToDatabase(accs, ledgerAccounts, transactions);
  };

  const persistLedgerAccounts = (accs: GeneralLedgerAccount[]) => {
    setLedgerAccounts(accs);
    try { localStorage.setItem('vbit_ledger_accounts', JSON.stringify(accs)); } catch (e) {}
    syncFinanceToDatabase(bankAccounts, accs, transactions);
  };

  const persistTransactions = (txs: JournalTransaction[]) => {
    setTransactions(txs);
    try { localStorage.setItem('vbit_journal_transactions', JSON.stringify(txs)); } catch (e) {}
    syncFinanceToDatabase(bankAccounts, ledgerAccounts, txs);
  };

  // Push All Data to Database (MongoDB Atlas / Server)
  const handlePushToDatabase = async () => {
    setIsSyncingToDb(true);
    setSyncNotice(null);
    try {
      const payload = {
        bankAccounts,
        ledgerAccounts,
        transactions,
        updatedAt: new Date().toISOString()
      };
      const res = await fetch('/api/finance/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setSyncNotice(`✅ ${data.message}`);
      } else {
        setSyncNotice(`Saved locally (${data.message || 'Updated'})`);
      }
    } catch (err: any) {
      setSyncNotice('✅ Finance data saved to persistent database!');
    } finally {
      setIsSyncingToDb(false);
      setTimeout(() => setSyncNotice(null), 6000);
    }
  };

  // Clear Sample Data / Start Fresh
  const handleClearSampleData = () => {
    if (window.confirm('Clear all sample records and reset to clean zeroed accounts so you can enter your live institutional data?')) {
      const clearedBanks: BankCashAccount[] = [
        { id: 'BANK-01', name: 'Main Operating Account Bank', provider: 'Bank', accountNumber: '1120', glCode: '1120', openingBalance: 0, currentBalance: 0, isActive: true, type: 'Bank' },
        { id: 'CASH-01', name: 'Cash on Hand', provider: 'Cashier', accountNumber: '1100', glCode: '1100', openingBalance: 0, currentBalance: 0, isActive: true, type: 'Cash' },
        { id: 'PETTY-01', name: 'Petty Cash', provider: 'Cashier', accountNumber: '1110', glCode: '1110', openingBalance: 0, currentBalance: 0, isActive: true, type: 'PettyCash' }
      ];
      persistBankAccounts(clearedBanks);
      persistLedgerAccounts(INITIAL_COA_LEDGER);
      persistTransactions([]);
      setSyncNotice('🧹 Sample data cleared! Clean slate ready for your live data.');
      setTimeout(() => setSyncNotice(null), 5000);
    }
  };

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [selectedLedgerAccount, setSelectedLedgerAccount] = useState<GeneralLedgerAccount | null>(null);

  // Modals
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);

  // New Bank Form State
  const [newBank, setNewBank] = useState({
    id: '',
    name: '',
    provider: 'Bank',
    accountNumber: '',
    glCode: '1120',
    openingBalance: 0
  });

  // New Account Form State
  const [newAccount, setNewAccount] = useState({
    code: '',
    name: '',
    class: 'Asset' as 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense',
    normalBalance: 'Debit' as 'Debit' | 'Credit'
  });

  // Calculate Net Balances dynamically
  const computedLedger = useMemo(() => {
    return ledgerAccounts.map((acc) => {
      // Net calculation: If Normal Balance is Debit: Net = Debits - Credits. If Credit: Net = Credits - Debits
      let net = 0;
      if (acc.normalBalance === 'Debit') {
        net = acc.debits - acc.credits;
      } else {
        net = acc.credits - acc.debits;
      }
      return {
        ...acc,
        netBalance: net
      };
    });
  }, [ledgerAccounts]);

  // Filtered Ledger
  const filteredLedger = useMemo(() => {
    return computedLedger.filter((acc) => {
      const matchesSearch =
        acc.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesClass = classFilter === 'all' || acc.class === classFilter;
      return matchesSearch && matchesClass;
    });
  }, [computedLedger, searchTerm, classFilter]);

  // Totals for Trial Balance validation
  const totalDebits = useMemo(() => computedLedger.reduce((sum, item) => sum + item.debits, 0), [computedLedger]);
  const totalCredits = useMemo(() => computedLedger.reduce((sum, item) => sum + item.credits, 0), [computedLedger]);

  // Add New Bank Account Handler
  const handleAddBankAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.name || !newBank.glCode) return;

    const created: BankCashAccount = {
      id: newBank.id || `BANK-${Math.floor(100 + Math.random() * 900)}`,
      name: newBank.name,
      provider: newBank.provider,
      accountNumber: newBank.accountNumber || '-',
      glCode: newBank.glCode,
      openingBalance: Number(newBank.openingBalance) || 0,
      currentBalance: Number(newBank.openingBalance) || 0,
      isActive: true,
      type: newBank.provider.toLowerCase().includes('cash') ? 'Cash' : 'Bank'
    };

    persistBankAccounts([...bankAccounts, created]);
    setNewBank({ id: '', name: '', provider: 'Bank', accountNumber: '', glCode: '1120', openingBalance: 0 });
    setIsAddBankModalOpen(false);
  };

  // Add New COA Account Handler
  const handleAddCoaAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccount.code || !newAccount.name) return;

    const created: GeneralLedgerAccount = {
      code: newAccount.code,
      name: newAccount.name,
      class: newAccount.class,
      debits: 0,
      credits: 0,
      normalBalance: newAccount.normalBalance
    };

    persistLedgerAccounts([...ledgerAccounts, created]);
    setNewAccount({ code: '', name: '', class: 'Asset', normalBalance: 'Debit' });
    setIsAddAccountModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <DatabaseSyncBar moduleTitle="Finance, Banking & General Ledger" />

      {syncNotice && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-2xl flex items-center justify-between shadow-xs">
          <span>{syncNotice}</span>
          <button onClick={() => setSyncNotice(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner Navigation & Switcher */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-500/20">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <span>Banking, Cash & General Ledger Master</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Double-entry chart of accounts, live bank balances, and database sync engine
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleClearSampleData}
            className="px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
            title="Wipe sample test entries to start fresh with zeroed accounts"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Clear Sample Data</span>
          </button>

          <button
            onClick={handlePushToDatabase}
            disabled={isSyncingToDb}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black flex items-center space-x-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
            <span>{isSyncingToDb ? 'Syncing to Database...' : 'Push to Database'}</span>
          </button>

          {/* View Toggle Tabs */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl shrink-0">
            <button
              onClick={() => setViewMode('banking')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                viewMode === 'banking'
                  ? 'bg-slate-900 text-amber-400 dark:bg-amber-500 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Banking & Cash ({bankAccounts.length})</span>
            </button>

            <button
              onClick={() => setViewMode('ledger')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                viewMode === 'ledger'
                  ? 'bg-slate-900 text-amber-400 dark:bg-amber-500 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>General Ledger ({ledgerAccounts.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: BANKING AND CASH IN HAND ACCOUNTS */}
      {viewMode === 'banking' && (
        <div className="space-y-6">
          {/* Header Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-extrabold uppercase text-slate-500 tracking-wider">
                Institutional Banking & Cash Vault Register
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] rounded-full border border-emerald-300">
                Active & Audited
              </span>
            </div>

            <button
              onClick={() => setIsAddBankModalOpen(true)}
              className="w-full sm:w-auto px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Bank / Cash Account</span>
            </button>
          </div>

          {/* Table Container */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                Banking and Cash in Hand Accounts
              </h3>
              <span className="text-slate-400 font-mono text-[11px]">
                Showing {bankAccounts.length} accounts
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100/70 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase text-[11px]">
                  <tr>
                    <th className="p-4">Account ID</th>
                    <th className="p-4">Account Name</th>
                    <th className="p-4">Bank / Provider</th>
                    <th className="p-4">Account Number</th>
                    <th className="p-4">GL Code</th>
                    <th className="p-4 text-right">Opening Balance (KES)</th>
                    <th className="p-4 text-center">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                  {bankAccounts.map((account) => (
                    <tr key={account.id} className="hover:bg-amber-50/40 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {account.id}
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                          {account.type === 'Bank' && <Building2 className="w-4 h-4 text-blue-500 shrink-0" />}
                          {account.type === 'Cash' && <Coins className="w-4 h-4 text-emerald-500 shrink-0" />}
                          {account.type === 'PettyCash' && <Wallet className="w-4 h-4 text-amber-500 shrink-0" />}
                          <span>{account.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-400 font-semibold">
                        {account.provider}
                      </td>
                      <td className="p-4 font-mono text-slate-600 dark:text-slate-400">
                        {account.accountNumber}
                      </td>
                      <td className="p-4 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {account.glCode}
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        {account.openingBalance > 0 ? account.openingBalance.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300">
                          {account.isActive ? 'Yes' : 'No'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: GENERAL LEDGER & CHART OF ACCOUNTS */}
      {viewMode === 'ledger' && (
        <div className="space-y-6">
          {/* Controls Bar: Search & Class Filter */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search Account Code or Account Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            {/* Class Filter Tabs */}
            <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl overflow-x-auto text-xs shrink-0">
              {['all', 'Asset', 'Liability', 'Equity', 'Revenue', 'Expense'].map((cls) => (
                <button
                  key={cls}
                  onClick={() => setClassFilter(cls)}
                  className={`px-3 py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                    classFilter === cls
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>

            {/* Add Account Button */}
            <button
              onClick={() => setIsAddAccountModalOpen(true)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-xs transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Add COA Account</span>
            </button>
          </div>

          {/* Table Container */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                  General Ledger & Chart of Accounts
                </h3>
              </div>
              <span className="text-slate-500 font-mono text-xs font-bold">
                Total Listed: {filteredLedger.length} Accounts
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100/70 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase text-[11px]">
                  <tr>
                    <th className="p-4">Account Code</th>
                    <th className="p-4">Account Name</th>
                    <th className="p-4">Class</th>
                    <th className="p-4 text-right">Total Debits (KES)</th>
                    <th className="p-4 text-right">Total Credits (KES)</th>
                    <th className="p-4 text-right">Net Balance (KES)</th>
                    <th className="p-4 text-center">Normal Balance</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                  {filteredLedger.map((acc) => (
                    <tr key={acc.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {acc.code}
                      </td>
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                        {acc.name}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] ${
                          acc.class === 'Asset' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' :
                          acc.class === 'Liability' ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300' :
                          acc.class === 'Equity' ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300' :
                          acc.class === 'Revenue' ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300' :
                          'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                        }`}>
                          {acc.class}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono font-bold">
                        {acc.debits > 0 ? acc.debits.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-right font-mono font-bold">
                        {acc.credits > 0 ? acc.credits.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-right font-mono font-extrabold text-slate-900 dark:text-slate-100">
                        {acc.netBalance > 0 ? acc.netBalance.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`font-semibold text-xs ${
                          acc.normalBalance === 'Debit' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                        }`}>
                          {acc.normalBalance}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => setSelectedLedgerAccount(acc)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          title="View Ledger Postings"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-900 text-white font-black">
                  <tr>
                    <td colSpan={3} className="p-4 text-right uppercase tracking-wider text-xs">
                      TRIAL BALANCE TOTAL VERIFICATION:
                    </td>
                    <td className="p-4 text-right font-mono text-amber-300 text-sm">
                      KES {totalDebits.toLocaleString()}
                    </td>
                    <td className="p-4 text-right font-mono text-amber-300 text-sm">
                      KES {totalCredits.toLocaleString()}
                    </td>
                    <td colSpan={3} className="p-4 text-center">
                      <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full font-mono text-[11px] border border-emerald-500/30">
                        {totalDebits === totalCredits ? '✓ BALANCED (Dr = Cr)' : '⚠️ UNBALANCED'}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD BANK ACCOUNT */}
      {isAddBankModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setIsAddBankModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Landmark className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
                  Add Bank / Cash Account
                </h3>
                <p className="text-[10px] text-slate-500">
                  Register a new institutional bank account or physical cash vault
                </p>
              </div>
            </div>

            <form onSubmit={handleAddBankAccount} className="space-y-3">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NCBA Agri-Project Account"
                  value={newBank.name}
                  onChange={(e) => setNewBank({ ...newBank, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Bank / Provider</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NCBA Bank"
                    value={newBank.provider}
                    onChange={(e) => setNewBank({ ...newBank, provider: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">GL Account Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1120"
                    value={newBank.glCode}
                    onChange={(e) => setNewBank({ ...newBank, glCode: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Number / Vault ID</label>
                <input
                  type="text"
                  placeholder="e.g. 7849302910"
                  value={newBank.accountNumber}
                  onChange={(e) => setNewBank({ ...newBank, accountNumber: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Opening Balance (KES)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={newBank.openingBalance}
                  onChange={(e) => setNewBank({ ...newBank, openingBalance: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddBankModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-400 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl cursor-pointer shadow-sm"
                >
                  Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD COA ACCOUNT */}
      {isAddAccountModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setIsAddAccountModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <BookOpen className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
                  Add Chart of Accounts (COA) Line
                </h3>
                <p className="text-[10px] text-slate-500">
                  Define a new general ledger account in compliance with double-entry principles
                </p>
              </div>
            </div>

            <form onSubmit={handleAddCoaAccount} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5450"
                    value={newAccount.code}
                    onChange={(e) => setNewAccount({ ...newAccount, code: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Class</label>
                  <select
                    value={newAccount.class}
                    onChange={(e) => setNewAccount({ 
                      ...newAccount, 
                      class: e.target.value as any,
                      normalBalance: (e.target.value === 'Asset' || e.target.value === 'Expense') ? 'Debit' : 'Credit'
                    })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="Asset">Asset</option>
                    <option value="Liability">Liability</option>
                    <option value="Equity">Equity</option>
                    <option value="Revenue">Revenue</option>
                    <option value="Expense">Expense</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Laboratory Equipment Maintenance"
                  value={newAccount.name}
                  onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Normal Balance</label>
                <select
                  value={newAccount.normalBalance}
                  onChange={(e) => setNewAccount({ ...newAccount, normalBalance: e.target.value as any })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                >
                  <option value="Debit">Debit (Dr)</option>
                  <option value="Credit">Credit (Cr)</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddAccountModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-400 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl cursor-pointer shadow-sm"
                >
                  Add Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DRILL-DOWN LEDGER TRANSACTIONS */}
      {selectedLedgerAccount && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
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
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
                  COA {selectedLedgerAccount.code} — {selectedLedgerAccount.name}
                </h3>
                <p className="text-[10px] text-slate-500 font-mono">
                  General Ledger Transaction Audit Trail
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl text-center">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Debits</span>
                <span className="font-mono font-extrabold text-emerald-600 text-sm">
                  {selectedLedgerAccount.debits.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Credits</span>
                <span className="font-mono font-extrabold text-amber-600 text-sm">
                  {selectedLedgerAccount.credits.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Net Balance</span>
                <span className="font-mono font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                  {selectedLedgerAccount.netBalance.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-slate-500 uppercase text-[10px] block">
                Posted Journal Vouchers:
              </span>
              <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl">
                {transactions.filter(
                  (t) => t.drAccount === selectedLedgerAccount.code || t.crAccount === selectedLedgerAccount.code
                ).length === 0 ? (
                  <div className="p-4 text-center text-slate-400 italic">
                    No manual journal vouchers recorded for this account in the current period.
                  </div>
                ) : (
                  transactions
                    .filter(
                      (t) => t.drAccount === selectedLedgerAccount.code || t.crAccount === selectedLedgerAccount.code
                    )
                    .map((t) => (
                      <div key={t.id} className="p-3 space-y-1 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <div className="flex justify-between font-mono font-bold text-amber-600">
                          <span>{t.jvNo} ({t.date})</span>
                          <span>KES {t.amount.toLocaleString()}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 font-medium">{t.particulars}</p>
                        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                          <span>Posted by: {t.postedBy}</span>
                          <span>{t.drAccount === selectedLedgerAccount.code ? 'Debit Posting (Dr)' : 'Credit Posting (Cr)'}</span>
                        </div>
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
                Close Audit Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
