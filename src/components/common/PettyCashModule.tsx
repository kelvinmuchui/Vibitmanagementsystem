import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import {
  Coins,
  PlusCircle,
  TrendingDown,
  RefreshCw,
  Search,
  Download,
  Printer,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Eye,
  X,
  ArrowDownRight,
  Receipt,
} from 'lucide-react';

export interface PettyCashVoucher {
  id: string;
  voucherNo: string;
  date: string;
  payee: string;
  department: string;
  category: string;
  expenseGlCode?: string;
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
  sourceGlCode?: string;
  amount: number;
  approvedBy: string;
  status: 'Completed' | 'Pending Bank Withdrawal';
  journalRef: string;
}

export const PettyCashModule: React.FC = () => {
  const { financeOverview, refreshFinanceOverview, hasPermission } = useApp();
  const canEdit = hasPermission('finance', 'canEdit');
  const canApprove = hasPermission('finance', 'canApprove');

  const vouchers: PettyCashVoucher[] = financeOverview?.pettyCash?.vouchers || [];
  const replenishments: PettyCashReplenishment[] = financeOverview?.pettyCash?.replenishments || [];
  const floatCeiling = 150000;
  const vaultCashBalance = financeOverview?.pettyCash?.floatBalance ?? 0;

  const coaExpenseAccounts = (financeOverview?.chartOfAccounts || []).filter((a: any) => a.class === 'Expense');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [activeSubView, setActiveSubView] = useState<'vouchers' | 'replenishments'>('vouchers');

  const [isNewVoucherModalOpen, setIsNewVoucherModalOpen] = useState(false);
  const [isReplenishModalOpen, setIsReplenishModalOpen] = useState(false);
  const [selectedVoucherForModal, setSelectedVoucherForModal] = useState<PettyCashVoucher | null>(null);

  const [newPayee, setNewPayee] = useState('');
  const [newDept, setNewDept] = useState('Coffee School');
  const [newCategory, setNewCategory] = useState('Training Refreshments');
  const [newExpenseGlCode, setNewExpenseGlCode] = useState('5300');
  const [newAmount, setNewAmount] = useState('');
  const [newParticulars, setNewParticulars] = useState('');
  const [newReceiptAttached, setNewReceiptAttached] = useState(true);

  const [replenishAmount, setReplenishAmount] = useState('');
  const [sourceGlCode, setSourceGlCode] = useState('1120');

  const totalApprovedDisbursed = vouchers
    .filter((v) => v.status === 'Approved & Paid' || v.status === 'Replenished')
    .reduce((sum, v) => sum + Number(v.amount || 0), 0);

  const floatUtilizationPct = Math.min(100, Math.round((totalApprovedDisbursed / floatCeiling) * 100));
  const isVaultLow = vaultCashBalance < 20000;

  const handleAddVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayee || !newAmount || parseFloat(newAmount) <= 0) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/finance/petty-cash/vouchers', {
        method: 'POST',
        body: JSON.stringify({
          payee: newPayee,
          department: newDept,
          category: newCategory,
          expenseGlCode: newExpenseGlCode,
          amount: parseFloat(newAmount),
          particulars: newParticulars || 'Petty cash disbursement',
          receiptAttached: newReceiptAttached,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: `Petty cash voucher ${res.voucher?.voucherNo || ''} created and pending approval.`,
      });
      setNewPayee('');
      setNewAmount('');
      setNewParticulars('');
      setIsNewVoucherModalOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to issue petty cash voucher.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveVoucher = async (id: string) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/finance/petty-cash/vouchers/${id}/approve`, {
        method: 'POST',
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: `Approved ${res.voucher?.voucherNo} and posted double-entry journal ${res.journal?.jvNo || ''} (Cr 1110 Petty Cash).`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Approval failed.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddReplenishment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(replenishAmount);
    if (!amt || amt <= 0) return;
    setIsSubmitting(true);
    setFeedback(null);
    const sourceLabels: Record<string, string> = {
      '1120': '1120 - VATC Bank Account',
      '1020': '1020 - Safaricom M-Pesa Paybill Float',
      '1100': '1100 - Main Cash Vault',
    };
    try {
      const res = await apiFetch('/api/finance/petty-cash/replenish', {
        method: 'POST',
        body: JSON.stringify({
          sourceAccount: sourceLabels[sourceGlCode] || `${sourceGlCode} - Source Account`,
          sourceGlCode,
          amount: amt,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: `Replenishment ${res.replenishment?.replenishNo} completed (Dr 1110 / Cr ${sourceGlCode}, ${res.journal?.jvNo || ''}).`,
      });
      setReplenishAmount('');
      setIsReplenishModalOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Replenishment failed.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredVouchers = vouchers.filter((v) => {
    const matchesSearch =
      String(v.voucherNo).toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(v.payee).toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(v.particulars).toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(v.category).toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = selectedDeptFilter === 'all' || v.department === selectedDeptFilter;
    const matchesStatus = selectedStatusFilter === 'all' || v.status === selectedStatusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });

  const handleExportCSV = () => {
    const csvRows = [
      ['VIBIT AGRICULTURAL TRAINING COLLEGE (VATC)'],
      ['PETTY CASH BOOK & VOUCHER REGISTER'],
      [`Export Date: ${new Date().toISOString().split('T')[0]}`, `Vault Balance (GL 1110): KES ${vaultCashBalance}`],
      [''],
      ['Voucher No', 'Date', 'Payee', 'Department', 'Category', 'GL Code', 'Amount (KES)', 'Particulars', 'Status', 'Approved By', 'Receipt Attached'],
      ...vouchers.map((v) => [
        v.voucherNo,
        v.date,
        v.payee,
        v.department,
        v.category,
        v.expenseGlCode || '5300',
        v.amount,
        v.particulars,
        v.status,
        v.approvedBy,
        v.receiptAttached ? 'YES' : 'NO',
      ]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map((e) => e.map((cell) => `"${cell}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `VATC_Petty_Cash_Register_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="cursor-pointer p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-extrabold text-xs uppercase tracking-wider">
              <Coins className="w-4 h-4" />
              <span>VATC Imprest Petty Cash Management (GL 1110)</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              Petty Cash Float &amp; Expense Vouchers
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Every approved voucher and replenishment posts automatically to the General Ledger and Trial Balance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canApprove && (
              <button
                onClick={() => setIsReplenishModalOpen(true)}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-md transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-emerald-300" />
                <span>Replenish Float (GL Sweep)</span>
              </button>
            )}

            {canEdit && (
              <button
                onClick={() => setIsNewVoucherModalOpen(true)}
                className="px-4 py-2 bg-[#4A2C11] hover:bg-[#38210d] text-amber-300 font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-md transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Petty Cash Voucher</span>
              </button>
            )}

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Imprest Float Ceiling</span>
              <Coins className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
              KES {floatCeiling.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Approved Institutional Limit</div>
          </div>

          <div
            className={`p-4 rounded-2xl border space-y-1 ${
              isVaultLow
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-300'
                : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900 dark:text-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between font-bold text-[11px] uppercase tracking-wider">
              <span>Live Cash in Vault (GL 1110)</span>
              {isVaultLow ? <AlertTriangle className="w-4 h-4 text-amber-600" /> : <ShieldCheck className="w-4 h-4 text-emerald-600" />}
            </div>
            <div className="text-xl font-extrabold font-mono">
              KES {Number(vaultCashBalance).toLocaleString()}
            </div>
            <div className="text-[10px] font-medium">
              {isVaultLow ? 'Low float: replenish via Bank/M-Pesa sweep' : 'Synced directly with GL 1110'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Approved Disbursed</span>
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-red-600 dark:text-red-400">
              KES {totalApprovedDisbursed.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">{vouchers.length} vouchers logged</div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-1">
            <div className="flex items-center justify-between text-indigo-700 dark:text-indigo-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Float Utilization</span>
              <Receipt className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
              {floatUtilizationPct}%
            </div>
            <div className="w-full bg-indigo-200 dark:bg-indigo-950 rounded-full h-1.5 mt-1 overflow-hidden">
              <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${floatUtilizationPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setActiveSubView('vouchers')}
            className={`px-4 py-2 rounded-xl font-extrabold transition-all cursor-pointer ${
              activeSubView === 'vouchers'
                ? 'bg-[#4A2C11] text-amber-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Petty Cash Vouchers ({vouchers.length})
          </button>
          <button
            onClick={() => setActiveSubView('replenishments')}
            className={`px-4 py-2 rounded-xl font-extrabold transition-all cursor-pointer ${
              activeSubView === 'replenishments'
                ? 'bg-[#4A2C11] text-amber-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Float Replenishments ({replenishments.length})
          </button>
        </div>

        {activeSubView === 'vouchers' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search voucher or payee..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-medium text-xs"
              />
            </div>

            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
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

            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold text-slate-700 dark:text-slate-300 text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="Approved & Paid">Approved &amp; Paid</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Replenished">Replenished</option>
            </select>
          </div>
        )}
      </div>

      {activeSubView === 'vouchers' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-amber-600" />
              <span>Petty Cash Voucher Ledger Register</span>
            </h3>
            <span className="text-slate-500 text-[11px] font-mono">
              Showing {filteredVouchers.length} of {vouchers.length} vouchers
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4">Voucher No</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Payee</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">GL / Category</th>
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
                  filteredVouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-amber-700 dark:text-amber-400">{v.voucherNo}</td>
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">{v.date}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">{v.payee}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px]">
                          {v.department}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-semibold">
                        <span className="font-mono text-xs text-amber-600 mr-1">{v.expenseGlCode || '5300'}</span>
                        {v.category}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{v.particulars}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        KES {Number(v.amount).toLocaleString()}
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
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          {v.status === 'Pending Approval' && canApprove && (
                            <button
                              disabled={isSubmitting}
                              onClick={() => handleApproveVoucher(v.id)}
                              className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[10px] transition-all cursor-pointer shadow-xs disabled:opacity-50"
                            >
                              Approve &amp; Post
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

      {activeSubView === 'replenishments' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm flex items-center space-x-2">
                <RefreshCw className="w-4 h-4 text-emerald-600" />
                <span>Petty Cash Float Imprest Replenishments</span>
              </h3>
              <p className="text-xs text-slate-500">
                Audit log of cash sweeps into GL 1110 from VATC bank and M-Pesa accounts.
              </p>
            </div>
            {canApprove && (
              <button
                onClick={() => setIsReplenishModalOpen(true)}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New Sweep Request</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {replenishments.length === 0 ? (
              <div className="py-8 text-center text-slate-400">No float replenishments recorded yet.</div>
            ) : (
              replenishments.map((r) => (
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
                        + KES {Number(r.amount).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400">Approved by: {r.approvedBy}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
                      {r.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {isNewVoucherModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-extrabold text-sm">
                <PlusCircle className="w-5 h-5" />
                <span>Issue Petty Cash Payment Voucher</span>
              </div>
              <button onClick={() => setIsNewVoucherModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddVoucher} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Payee / Staff Requestor *</label>
                <input
                  type="text"
                  required
                  value={newPayee}
                  onChange={(e) => setNewPayee(e.target.value)}
                  placeholder="e.g. Joseph Mwangi (Farm Supervisor)"
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Department *</label>
                  <select
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Amount (KES) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="e.g. 4500"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expense Category</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expense GL Code *</label>
                  <select
                    value={newExpenseGlCode}
                    onChange={(e) => setNewExpenseGlCode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold"
                  >
                    {(coaExpenseAccounts.length > 0
                      ? coaExpenseAccounts
                      : [
                          { code: '5300', name: 'Office Expenses' },
                          { code: '5200', name: 'Training Materials' },
                        ]
                    ).map((acc: any) => (
                      <option key={acc.code} value={acc.code}>
                        {acc.code} - {acc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Particulars *</label>
                <textarea
                  required
                  rows={2}
                  value={newParticulars}
                  onChange={(e) => setNewParticulars(e.target.value)}
                  placeholder="State reason for petty cash disbursement..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="receiptCheck"
                  checked={newReceiptAttached}
                  onChange={(e) => setNewReceiptAttached(e.target.checked)}
                />
                <label htmlFor="receiptCheck" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Physical Receipt / Tax Invoice Attached
                </label>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsNewVoucherModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#4A2C11] hover:bg-[#38210d] text-amber-300 font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Issue Voucher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isReplenishModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-extrabold text-sm">
                <RefreshCw className="w-5 h-5" />
                <span>Replenish Imprest Float (GL Sweep)</span>
              </div>
              <button onClick={() => setIsReplenishModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddReplenishment} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Source Account *</label>
                <select
                  value={sourceGlCode}
                  onChange={(e) => setSourceGlCode(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                >
                  <option value="1120">1120 - Bank Account</option>
                  <option value="1020">1020 - Safaricom M-Pesa Paybill Float</option>
                  <option value="1100">1100 - Main Cash on Hand</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sweep Amount (KES) *</label>
                <input
                  type="number"
                  required
                  min="100"
                  max={floatCeiling}
                  value={replenishAmount}
                  onChange={(e) => setReplenishAmount(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Current GL 1110 balance: KES {Number(vaultCashBalance).toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
                <span className="font-extrabold block uppercase">Automatic General Journal Entry</span>
                <p className="font-mono font-bold">DR 1110 Petty Cash | CR {sourceGlCode} Source Account</p>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReplenishModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Posting...' : 'Confirm Replenishment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedVoucherForModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-slate-900 dark:text-slate-100 font-extrabold text-sm">
                <Receipt className="w-5 h-5 text-amber-600" />
                <span>VATC Petty Cash Disbursement Slip</span>
              </div>
              <button onClick={() => setSelectedVoucherForModal(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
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
                  <span className="text-slate-400">Payee:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{selectedVoucherForModal.payee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Department:</span>
                  <span className="font-bold">{selectedVoucherForModal.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">GL Expense Code:</span>
                  <span className="font-mono font-bold">{selectedVoucherForModal.expenseGlCode || '5300'}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1.5">
                  <span className="text-slate-400">Amount:</span>
                  <span className="font-mono font-extrabold text-base text-emerald-600 dark:text-emerald-400">
                    KES {Number(selectedVoucherForModal.amount).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="font-bold text-[10px] uppercase text-slate-400 block mb-0.5">Particulars:</span>
                <p>{selectedVoucherForModal.particulars}</p>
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
