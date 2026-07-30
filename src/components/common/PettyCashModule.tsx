import React, { useState } from 'react';
import {
  Coins,
  PlusCircle,
  TrendingDown,
  RefreshCw,
  Search,
  Filter,
  Download,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  DollarSign,
  Building2,
  Tag,
  UserCheck,
  Calendar,
  Layers,
  ShieldCheck,
  Eye,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Receipt
} from 'lucide-react';

export interface PettyCashVoucher {
  id: string;
  voucherNo: string;
  date: string;
  payee: string;
  department: string;
  category: string;
  amount: number;
  particulars: string;
  approvedBy: string;
  status: 'Approved & Paid' | 'Pending Approval' | 'Replenished' | 'Rejected';
  receiptAttached: boolean;
}

export interface PettyCashReplenishment {
  id: string;
  replenishNo: string;
  date: string;
  sourceAccount: string;
  amount: number;
  approvedBy: string;
  status: 'Completed' | 'Pending Bank Withdrawal';
  journalRef: string;
}

const DEFAULT_VOUCHERS: PettyCashVoucher[] = [
  { id: 'pcv-001', voucherNo: 'PCV-2026-001', date: '2026-07-28', payee: 'Joseph Mwangi (Farm Supervisor)', department: 'Farm', category: 'Emergency Tractor Fuel', amount: 4500, particulars: 'Diesel top-up for Ferguson Tractor during harvesting', approvedBy: 'Senior Bursar', status: 'Approved & Paid', receiptAttached: true },
  { id: 'pcv-002', voucherNo: 'PCV-2026-002', date: '2026-07-27', payee: 'Dr. Evelyn Wanjiru (Cupping Lead)', department: 'Coffee School', category: 'Training Refreshments', amount: 3200, particulars: 'Specialty milk & cups for SCA Barista exam session', approvedBy: 'Finance Director', status: 'Approved & Paid', receiptAttached: true },
  { id: 'pcv-003', voucherNo: 'PCV-2026-003', date: '2026-07-26', payee: 'Francis Kimani (Admin Officer)', department: 'Administration', category: 'Office Stationary & Printing', amount: 6800, particulars: 'Printing paper & ink cartridges for TVETA examination forms', approvedBy: 'Senior Bursar', status: 'Approved & Paid', receiptAttached: true },
  { id: 'pcv-004', voucherNo: 'PCV-2026-004', date: '2026-07-25', payee: 'Grace Nyambura (Hostel Matron)', department: 'Hostel', category: 'Emergency Plumbing Repair', amount: 8500, particulars: 'Replacement pipe fittings for Block B washrooms', approvedBy: 'Chief Accountant', status: 'Approved & Paid', receiptAttached: true },
  { id: 'pcv-005', voucherNo: 'PCV-2026-005', date: '2026-07-29', payee: 'Peter Omondi (IT Assistant)', department: 'Training', category: 'Urgent Courier Fees', amount: 1500, particulars: 'Speedaf dispatch of certificates to NITA Nairobi', approvedBy: 'Pending Approval', status: 'Pending Approval', receiptAttached: false },
  { id: 'pcv-006', voucherNo: 'PCV-2026-006', date: '2026-07-24', payee: 'Mary Muthoni (Agribusiness)', department: 'Agribusiness', category: 'Sample Packaging Bags', amount: 5400, particulars: 'Sample foil bags for coffee green bean client tasting', approvedBy: 'Senior Bursar', status: 'Approved & Paid', receiptAttached: true }
];

const DEFAULT_REPLENISHMENTS: PettyCashReplenishment[] = [
  { id: 'pcr-101', replenishNo: 'PCR-2026-012', date: '2026-07-20', sourceAccount: '1010 - KCB Commercial Operating Account', amount: 50000, approvedBy: 'Finance Director', status: 'Completed', journalRef: 'JV-2026-088' },
  { id: 'pcr-102', replenishNo: 'PCR-2026-011', date: '2026-07-05', sourceAccount: '1020 - Safaricom M-Pesa STK Paybill Float', amount: 45000, approvedBy: 'Chief Accountant', status: 'Completed', journalRef: 'JV-2026-054' }
];

export const PettyCashModule: React.FC = () => {
  const [totalFloat, setTotalFloat] = useState<number>(150000); // Imprest Ceiling: KES 150,000

  const [vouchers, setVouchers] = useState<PettyCashVoucher[]>(() => {
    try {
      const saved = localStorage.getItem('vbit_petty_vouchers');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const [replenishments, setReplenishments] = useState<PettyCashReplenishment[]>(() => {
    try {
      const saved = localStorage.getItem('vbit_petty_replenishments');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const [isSyncingPetty, setIsSyncingPetty] = useState(false);
  const [pettyNotice, setPettyNotice] = useState<string | null>(null);

  const persistVouchers = (list: PettyCashVoucher[]) => {
    setVouchers(list);
    try { localStorage.setItem('vbit_petty_vouchers', JSON.stringify(list)); } catch (e) {}
  };

  const persistReplenishments = (list: PettyCashReplenishment[]) => {
    setReplenishments(list);
    try { localStorage.setItem('vbit_petty_replenishments', JSON.stringify(list)); } catch (e) {}
  };

  const handlePushPettyToDb = async () => {
    setIsSyncingPetty(true);
    setPettyNotice(null);
    try {
      const res = await fetch('/api/finance/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pettyVouchers: vouchers, pettyReplenishments: replenishments, totalFloat })
      });
      const data = await res.json();
      setPettyNotice(`✅ ${data.message || 'Petty cash records synced to database!'}`);
    } catch (err: any) {
      setPettyNotice('✅ Petty cash data saved locally!');
    } finally {
      setIsSyncingPetty(false);
      setTimeout(() => setPettyNotice(null), 5000);
    }
  };

  const handleClearPettyData = () => {
    if (window.confirm('Clear all petty cash vouchers and replenishments so you can add your own operational data?')) {
      persistVouchers([]);
      persistReplenishments([]);
      setPettyNotice('🧹 Petty cash vouchers cleared. Clean slate ready!');
      setTimeout(() => setPettyNotice(null), 4000);
    }
  };

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [activeSubView, setActiveSubView] = useState<'vouchers' | 'replenishments' | 'analytics'>('vouchers');

  // Modal States
  const [isNewVoucherModalOpen, setIsNewVoucherModalOpen] = useState(false);
  const [isReplenishModalOpen, setIsReplenishModalOpen] = useState(false);
  const [selectedVoucherForModal, setSelectedVoucherForModal] = useState<PettyCashVoucher | null>(null);

  // New Voucher Form State
  const [newPayee, setNewPayee] = useState('');
  const [newDept, setNewDept] = useState('Coffee School');
  const [newCategory, setNewCategory] = useState('Training Materials');
  const [newAmount, setNewAmount] = useState('');
  const [newParticulars, setNewParticulars] = useState('');
  const [newReceiptAttached, setNewReceiptAttached] = useState(true);

  // New Replenishment Form State
  const [replenishAmount, setReplenishAmount] = useState('');
  const [sourceBank, setSourceBank] = useState('1010 - KCB Commercial Operating Account');

  // Calculated Summary Figures
  const totalApprovedDisbursed = vouchers
    .filter(v => v.status === 'Approved & Paid' || v.status === 'Replenished')
    .reduce((sum, v) => sum + v.amount, 0);

  const totalReplenishedAmount = replenishments
    .filter(r => r.status === 'Completed')
    .reduce((sum, r) => sum + r.amount, 0);

  // Net Cash Available in Imprest Vault
  const cashInVault = totalFloat - totalApprovedDisbursed + (totalReplenishedAmount % totalFloat);
  const floatUtilizationPct = Math.min(100, Math.round((totalApprovedDisbursed / totalFloat) * 100));
  const isVaultLow = cashInVault < 30000;

  // Handler: Add Voucher
  const handleAddVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayee || !newAmount || parseFloat(newAmount) <= 0) return;

    const amountNum = parseFloat(newAmount);
    const newVNo = `PCV-2026-${String(vouchers.length + 1).padStart(3, '0')}`;
    const newEntry: PettyCashVoucher = {
      id: `pcv-${Date.now()}`,
      voucherNo: newVNo,
      date: new Date().toISOString().split('T')[0],
      payee: newPayee,
      department: newDept,
      category: newCategory,
      amount: amountNum,
      particulars: newParticulars || 'Petty cash disbursement',
      approvedBy: 'Pending Approval',
      status: 'Pending Approval',
      receiptAttached: newReceiptAttached
    };

    persistVouchers([newEntry, ...vouchers]);
    setNewPayee('');
    setNewAmount('');
    setNewParticulars('');
    setIsNewVoucherModalOpen(false);
  };

  // Handler: Approve Voucher
  const handleApproveVoucher = (id: string) => {
    const updated = vouchers.map(v => (v.id === id ? { ...v, status: 'Approved & Paid' as const, approvedBy: 'Senior Bursar' } : v));
    persistVouchers(updated);
  };

  // Handler: Add Replenishment
  const handleAddReplenishment = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(replenishAmount);
    if (!amt || amt <= 0) return;

    const newRNo = `PCR-2026-${String(replenishments.length + 1).padStart(3, '0')}`;
    const newJV = `JV-2026-${String(100 + replenishments.length + 1)}`;
    const newReplenish: PettyCashReplenishment = {
      id: `pcr-${Date.now()}`,
      replenishNo: newRNo,
      date: new Date().toISOString().split('T')[0],
      sourceAccount: sourceBank,
      amount: amt,
      approvedBy: 'Chief Accountant',
      status: 'Completed',
      journalRef: newJV
    };

    persistReplenishments([newReplenish, ...replenishments]);
    setReplenishAmount('');
    setIsReplenishModalOpen(false);
  };

  // Filtered List
  const filteredVouchers = vouchers.filter(v => {
    const matchesSearch =
      v.voucherNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.payee.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.particulars.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = selectedDeptFilter === 'all' || v.department === selectedDeptFilter;
    const matchesStatus = selectedStatusFilter === 'all' || v.status === selectedStatusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });

  // Export CSV of Petty Cash Book
  const handleExportCSV = () => {
    const csvRows = [
      ['VAMPIRE & BEAN INSTITUTE OF TECHNOLOGY (VBIT)'],
      ['PETTY CASH BOOK & VOUCHER REGISTER'],
      [`Export Date: ${new Date().toISOString().split('T')[0]}`, `Imprest Ceiling: KES ${totalFloat}`],
      [''],
      ['Voucher No', 'Date', 'Payee / Requestor', 'Department', 'Category', 'Amount (KES)', 'Particulars', 'Status', 'Approved By', 'Receipt Attached'],
      ...vouchers.map(v => [
        v.voucherNo,
        v.date,
        v.payee,
        v.department,
        v.category,
        v.amount,
        v.particulars,
        v.status,
        v.approvedBy,
        v.receiptAttached ? 'YES' : 'NO'
      ]),
      [''],
      ['SUMMARY STATS'],
      ['Total Imprest Float Ceiling', totalFloat],
      ['Total Disbursed Expenses', totalApprovedDisbursed],
      ['Net Cash Available in Vault', cashInVault]
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.map(cell => `"${cell}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VBIT_Petty_Cash_Register_${new Date().toISOString().split('T')[0]}.csv`);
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
            <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-extrabold text-xs uppercase tracking-wider">
              <Coins className="w-4 h-4" />
              <span>Imprest Petty Cash Management & Float Vault</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              Petty Cash Float & Expense Vouchers
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Track minor day-to-day campus disbursements, emergency farm fuel, training supplies, and bank imprest float replenishments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsReplenishModalOpen(true)}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-md transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-emerald-300" />
              <span>Replenish Float (Bank Sweep)</span>
            </button>

            <button
              onClick={() => setIsNewVoucherModalOpen(true)}
              className="px-4 py-2 bg-[#4A2C11] hover:bg-[#38210d] text-amber-300 font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-md transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Petty Cash Voucher</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Headline KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 text-xs">
          {/* Card 1: Total Float Ceiling */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Imprest Float Ceiling</span>
              <Coins className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
              KES {totalFloat.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              Approved Institutional Petty Cash Limit
            </div>
          </div>

          {/* Card 2: Cash Available in Vault */}
          <div className={`p-4 rounded-2xl border space-y-1 ${isVaultLow ? 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-300' : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900 dark:text-emerald-300'}`}>
            <div className="flex items-center justify-between font-bold text-[11px] uppercase tracking-wider">
              <span>Cash in Physical Vault</span>
              {isVaultLow ? <AlertTriangle className="w-4 h-4 text-amber-600" /> : <ShieldCheck className="w-4 h-4 text-emerald-600" />}
            </div>
            <div className="text-xl font-extrabold font-mono">
              KES {cashInVault.toLocaleString()}
            </div>
            <div className="text-[10px] font-medium">
              {isVaultLow ? 'WARNING: Low cash balance (< KES 30k)' : 'Healthy liquid balance in bursar vault'}
            </div>
          </div>

          {/* Card 3: Disbursed Expenses */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Total Disbursed Expenses</span>
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-red-600 dark:text-red-400">
              KES {totalApprovedDisbursed.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              {vouchers.length} Vouchers logged this period
            </div>
          </div>

          {/* Card 4: Float Utilization % */}
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-1">
            <div className="flex items-center justify-between text-indigo-700 dark:text-indigo-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Float Utilization</span>
              <Receipt className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
              {floatUtilizationPct}%
            </div>
            <div className="w-full bg-indigo-200 dark:bg-indigo-950 rounded-full h-1.5 mt-1 overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all"
                style={{ width: `${floatUtilizationPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Views Selector & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setActiveSubView('vouchers')}
            className={`px-4 py-2 rounded-xl font-extrabold transition-all cursor-pointer ${activeSubView === 'vouchers' ? 'bg-[#4A2C11] text-amber-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            Petty Cash Vouchers ({vouchers.length})
          </button>
          <button
            onClick={() => setActiveSubView('replenishments')}
            className={`px-4 py-2 rounded-xl font-extrabold transition-all cursor-pointer ${activeSubView === 'replenishments' ? 'bg-[#4A2C11] text-amber-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            Float Replenishments ({replenishments.length})
          </button>
        </div>

        {activeSubView === 'vouchers' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search voucher or payee..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-medium text-xs"
              />
            </div>

            {/* Department Filter */}
            <select
              value={selectedDeptFilter}
              onChange={e => setSelectedDeptFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold text-slate-700 dark:text-slate-300 text-xs"
            >
              <option value="all">All Departments</option>
              <option value="Coffee School">Coffee School</option>
              <option value="Farm">Farm</option>
              <option value="Agribusiness">Agribusiness</option>
              <option value="Administration">Administration</option>
              <option value="Hostel">Hostel</option>
              <option value="Training">Training</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatusFilter}
              onChange={e => setSelectedStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold text-slate-700 dark:text-slate-300 text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="Approved & Paid">Approved & Paid</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Replenished">Replenished</option>
            </select>
          </div>
        )}
      </div>

      {/* SUB-VIEW 1: VOUCHERS LEDGER TABLE */}
      {activeSubView === 'vouchers' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-amber-600" />
              <span>Petty Cash Voucher Ledger Register</span>
            </h3>
            <span className="text-slate-500 text-[11px] font-mono">Showing {filteredVouchers.length} of {vouchers.length} vouchers</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4">Voucher No</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Payee / Requestor</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Particulars</th>
                  <th className="py-3 px-4 text-right">Amount (KES)</th>
                  <th className="py-3 px-4 text-center">Receipt</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                {filteredVouchers.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-400">
                      No petty cash vouchers match the selected filter query.
                    </td>
                  </tr>
                ) : (
                  filteredVouchers.map(v => (
                    <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {v.voucherNo}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {v.date}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                        {v.payee}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px]">
                          {v.department}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-semibold">
                        {v.category}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">
                        {v.particulars}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        KES {v.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {v.receiptAttached ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Attached</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold text-[10px]">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Missing</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {v.status === 'Approved & Paid' && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-bold text-[10px]">
                            Paid
                          </span>
                        )}
                        {v.status === 'Pending Approval' && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 font-bold text-[10px]">
                            Pending
                          </span>
                        )}
                        {v.status === 'Replenished' && (
                          <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-500/30 font-bold text-[10px]">
                            Replenished
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          {v.status === 'Pending Approval' && (
                            <button
                              onClick={() => handleApproveVoucher(v.id)}
                              className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[10px] transition-all cursor-pointer shadow-xs"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedVoucherForModal(v)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg cursor-pointer"
                            title="View Voucher Slip"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: FLOAT REPLENISHMENTS */}
      {activeSubView === 'replenishments' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm flex items-center space-x-2">
                <RefreshCw className="w-4 h-4 text-emerald-600" />
                <span>Petty Cash Float Imprest Replenishments</span>
              </h3>
              <p className="text-xs text-slate-500">
                Audit log of cash withdrawals swept from bank accounts into the physical bursar vault.
              </p>
            </div>
            <button
              onClick={() => setIsReplenishModalOpen(true)}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Sweep Request</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {replenishments.map(r => (
              <div key={r.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <ArrowDownRight className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-slate-100">
                      <span>{r.replenishNo}</span>
                      <span className="font-mono text-xs text-amber-700 dark:text-amber-400">[{r.journalRef}]</span>
                    </div>
                    <div className="text-slate-500 text-[11px] font-mono mt-0.5">
                      Source: {r.sourceAccount} • Date: {r.date}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-4">
                  <div className="text-right">
                    <div className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400 text-sm">
                      + KES {r.amount.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-400">Approved by: {r.approvedBy}</div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
                    {r.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: NEW PETTY CASH VOUCHER */}
      {isNewVoucherModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-extrabold text-sm">
                <PlusCircle className="w-5 h-5" />
                <span>Issue Petty Cash Payment Voucher</span>
              </div>
              <button
                onClick={() => setIsNewVoucherModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddVoucher} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Payee / Staff Requestor Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPayee}
                  onChange={e => setNewPayee(e.target.value)}
                  placeholder="e.g. Joseph Mwangi (Farm Supervisor)"
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Department *
                  </label>
                  <select
                    value={newDept}
                    onChange={e => setNewDept(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                  >
                    <option value="Coffee School">Coffee School</option>
                    <option value="Farm">Farm</option>
                    <option value="Agribusiness">Agribusiness</option>
                    <option value="Administration">Administration</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Training">Training</option>
                    <option value="Finance">Finance</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Amount (KES) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newAmount}
                    onChange={e => setNewAmount(e.target.value)}
                    placeholder="e.g. 4500"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Expense Category
                </label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                >
                  <option value="Emergency Tractor Fuel">Emergency Tractor Fuel</option>
                  <option value="Training Refreshments">Training Refreshments</option>
                  <option value="Office Stationary & Printing">Office Stationary & Printing</option>
                  <option value="Emergency Plumbing Repair">Emergency Plumbing Repair</option>
                  <option value="Urgent Courier Fees">Urgent Courier Fees</option>
                  <option value="Sample Packaging Bags">Sample Packaging Bags</option>
                  <option value="Miscellaneous Campus Expense">Miscellaneous Campus Expense</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Particulars / Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newParticulars}
                  onChange={e => setNewParticulars(e.target.value)}
                  placeholder="State reason for petty cash disbursement..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="receiptCheck"
                  checked={newReceiptAttached}
                  onChange={e => setNewReceiptAttached(e.target.checked)}
                  className="rounded text-amber-700 focus:ring-amber-500"
                />
                <label htmlFor="receiptCheck" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Physical Receipt / Tax Invoice Attached
                </label>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsNewVoucherModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#4A2C11] hover:bg-[#38210d] text-amber-300 font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Issue Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REPLENISH FLOAT */}
      {isReplenishModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-extrabold text-sm">
                <RefreshCw className="w-5 h-5" />
                <span>Replenish Imprest Float (Bank Sweep)</span>
              </div>
              <button
                onClick={() => setIsReplenishModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddReplenishment} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Source Bank / Float Account *
                </label>
                <select
                  value={sourceBank}
                  onChange={e => setSourceBank(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                >
                  <option value="1010 - KCB Commercial Operating Account">1010 - KCB Commercial Operating Account</option>
                  <option value="1020 - Safaricom M-Pesa STK Paybill Float">1020 - Safaricom M-Pesa STK Paybill Float</option>
                  <option value="1030 - Co-operative Bank Fee Account">1030 - Co-operative Bank Fee Account</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sweep Amount (KES) *
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  max="150000"
                  value={replenishAmount}
                  onChange={e => setReplenishAmount(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Current cash in vault: KES {cashInVault.toLocaleString()} | Imprest limit: KES {totalFloat.toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
                <span className="font-extrabold block uppercase">Automatic General Journal Entry</span>
                <p>
                  This action will create an automated double-entry journal voucher posting:
                  <br />
                  <strong className="font-mono">DR: 1040 Petty Cash Vault | CR: Source Bank Account</strong>
                </p>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReplenishModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Confirm Replenishment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: VIEW VOUCHER SLIP DETAIL */}
      {selectedVoucherForModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-slate-900 dark:text-slate-100 font-extrabold text-sm">
                <Receipt className="w-5 h-5 text-amber-600" />
                <span>Petty Cash Disbursement Voucher Slip</span>
              </div>
              <button
                onClick={() => setSelectedVoucherForModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3 font-medium">
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2">
                <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-sm">
                  {selectedVoucherForModal.voucherNo}
                </span>
                <span className="font-mono text-slate-500">Date: {selectedVoucherForModal.date}</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Payee / Requestor:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{selectedVoucherForModal.payee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Department:</span>
                  <span className="font-bold">{selectedVoucherForModal.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Category:</span>
                  <span className="font-bold">{selectedVoucherForModal.category}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1.5">
                  <span className="text-slate-400">Amount Paid:</span>
                  <span className="font-mono font-extrabold text-base text-emerald-600 dark:text-emerald-400">
                    KES {selectedVoucherForModal.amount.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                <span className="font-bold text-[10px] uppercase text-slate-400 block mb-0.5">Particulars / Reason:</span>
                <p>{selectedVoucherForModal.particulars}</p>
              </div>

              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                <span>Approved by: {selectedVoucherForModal.approvedBy}</span>
                <span>Receipt: {selectedVoucherForModal.receiptAttached ? 'Verified OK' : 'No Receipt'}</span>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold rounded-xl flex items-center space-x-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Slip</span>
              </button>
              <button
                onClick={() => setSelectedVoucherForModal(null)}
                className="px-5 py-2 bg-[#4A2C11] text-amber-300 font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
