import React, { useState, useMemo } from 'react';
import { DatabaseSyncBar } from './DatabaseSyncBar';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import {
  Landmark,
  Wallet,
  Coins,
  Search,
  Plus,
  Eye,
  FileSpreadsheet,
  BookOpen,
  Building2,
  X,
  RefreshCw,
  Edit3,
  Trash2,
} from 'lucide-react';

export interface BankCashAccount {
  id: string;
  name: string;
  provider: string;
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
  balance?: number;
  netBalance?: number;
  normalBalance: 'Debit' | 'Credit';
}

export const BankingAndGeneralLedger: React.FC = () => {
  const { financeOverview, refreshFinanceOverview, hasPermission } = useApp();
  const [viewMode, setViewMode] = useState<'banking' | 'ledger'>('banking');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canEdit = hasPermission('finance', 'canEdit');
  const canDelete = hasPermission('finance', 'canDelete');

  const bankAccounts: BankCashAccount[] = financeOverview?.bankAccounts || [];
  const ledgerAccounts: GeneralLedgerAccount[] = financeOverview?.chartOfAccounts || [];
  const journalEntries: any[] = financeOverview?.journalEntries || [];

  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [selectedLedgerAccount, setSelectedLedgerAccount] = useState<(GeneralLedgerAccount & { netBalance: number }) | null>(null);

  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankCashAccount | null>(null);
  const [deletingBank, setDeletingBank] = useState<BankCashAccount | null>(null);
  const [editingCoa, setEditingCoa] = useState<(GeneralLedgerAccount & { subCategory?: string }) | null>(null);
  const [deletingCoa, setDeletingCoa] = useState<GeneralLedgerAccount | null>(null);

  const [newBank, setNewBank] = useState({
    name: '',
    provider: 'KCB Bank',
    accountNumber: '',
    glCode: '1120',
    openingBalance: 0,
    type: 'Bank' as 'Bank' | 'Cash' | 'PettyCash',
  });

  const [newAccount, setNewAccount] = useState({
    code: '',
    name: '',
    class: 'Expense' as 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense',
    normalBalance: 'Debit' as 'Debit' | 'Credit',
  });

  const computedLedger = useMemo(() => {
    return ledgerAccounts.map((acc) => {
      const net =
        typeof acc.balance === 'number'
          ? acc.balance
          : acc.normalBalance === 'Debit'
            ? (acc.debits || 0) - (acc.credits || 0)
            : (acc.credits || 0) - (acc.debits || 0);
      return {
        ...acc,
        debits: acc.debits || 0,
        credits: acc.credits || 0,
        netBalance: net,
      };
    });
  }, [ledgerAccounts]);

  const filteredLedger = useMemo(() => {
    return computedLedger.filter((acc) => {
      const matchesSearch =
        acc.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesClass = classFilter === 'all' || acc.class === classFilter;
      return matchesSearch && matchesClass;
    });
  }, [computedLedger, searchTerm, classFilter]);

  const totalDebits = financeOverview?.trialBalance?.totalDebits ?? computedLedger.reduce((sum, item) => sum + item.debits, 0);
  const totalCredits = financeOverview?.trialBalance?.totalCredits ?? computedLedger.reduce((sum, item) => sum + item.credits, 0);
  const isBalanced = financeOverview?.trialBalance?.isBalanced ?? Math.abs(totalDebits - totalCredits) < 0.01;

  const handleAddBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.name || !newBank.glCode || !newBank.accountNumber) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch('/api/finance/bank-accounts', {
        method: 'POST',
        body: JSON.stringify({
          name: newBank.name,
          provider: newBank.provider,
          accountNumber: newBank.accountNumber,
          glCode: newBank.glCode,
          openingBalance: Number(newBank.openingBalance) || 0,
          type: newBank.type,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: `Bank/cash account "${newBank.name}" saved and opening balance journalized to GL ${newBank.glCode}.`,
      });
      setNewBank({ name: '', provider: 'KCB Bank', accountNumber: '', glCode: '1120', openingBalance: 0, type: 'Bank' });
      setIsAddBankModalOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to add bank account.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCoaAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccount.code || !newAccount.name) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch('/api/finance/coa', {
        method: 'POST',
        body: JSON.stringify({
          code: newAccount.code.trim(),
          name: newAccount.name.trim(),
          class: newAccount.class,
          normalBalance: newAccount.normalBalance,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: `GL account ${newAccount.code} (${newAccount.name}) added to Chart of Accounts.`,
      });
      setNewAccount({ code: '', name: '', class: 'Expense', normalBalance: 'Debit' });
      setIsAddAccountModalOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to add GL account.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBank) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch(`/api/finance/bank-accounts/${editingBank.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editingBank.name,
          provider: editingBank.provider,
          accountNumber: editingBank.accountNumber,
          isActive: editingBank.isActive,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({ type: 'success', text: `Updated bank/cash account "${editingBank.name}".` });
      setEditingBank(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update bank account.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBankAccount = async () => {
    if (!deletingBank) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch(`/api/finance/bank-accounts/${deletingBank.id}`, { method: 'DELETE' });
      await refreshFinanceOverview();
      setFeedback({ type: 'success', text: `Deleted bank/cash account "${deletingBank.name}".` });
      setDeletingBank(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete bank account.' });
      setDeletingBank(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateCoaAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoa) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch(`/api/finance/coa/${editingCoa.code}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editingCoa.name,
          subCategory: editingCoa.subCategory,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({ type: 'success', text: `Updated GL account ${editingCoa.code} (${editingCoa.name}).` });
      setEditingCoa(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update GL account.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCoaAccount = async () => {
    if (!deletingCoa) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch(`/api/finance/coa/${deletingCoa.code}`, { method: 'DELETE' });
      await refreshFinanceOverview();
      setFeedback({ type: 'success', text: `Deleted GL account ${deletingCoa.code} (${deletingCoa.name}).` });
      setDeletingCoa(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete GL account.' });
      setDeletingCoa(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMatchingJournals = (code: string) => {
    return journalEntries.filter((j) => {
      if (Array.isArray(j.lines) && j.lines.some((l: any) => l.accountCode === code)) return true;
      return String(j.drAccount || '').startsWith(code) || String(j.crAccount || '').startsWith(code);
    });
  };

  return (
    <div className="space-y-6">
      <DatabaseSyncBar moduleTitle="VATC Banking, Cash & General Ledger" />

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

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-500/20">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">
              Banking, Cash &amp; General Ledger Master
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Live server-persisted double-entry Chart of Accounts and VATC institutional cash/bank registers
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => refreshFinanceOverview()}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Ledger</span>
          </button>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl shrink-0">
            <button
              onClick={() => setViewMode('banking')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                viewMode === 'banking'
                  ? 'bg-[#4A2C11] text-amber-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Banking &amp; Cash ({bankAccounts.length})</span>
            </button>

            <button
              onClick={() => setViewMode('ledger')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                viewMode === 'ledger'
                  ? 'bg-[#4A2C11] text-amber-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>General Ledger ({ledgerAccounts.length})</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'banking' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-extrabold uppercase text-slate-500 tracking-wider">
                VATC Banking &amp; Cash Vault Register
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] rounded-full border border-emerald-300">
                GL Synchronized
              </span>
            </div>

            {canEdit && (
              <button
                onClick={() => setIsAddBankModalOpen(true)}
                className="w-full sm:w-auto px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Bank / Cash Account</span>
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                Banking, M-Pesa &amp; Cash in Hand Accounts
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
                    <th className="p-4 text-right">Opening Balance</th>
                    <th className="p-4 text-right">Live Balance (KES)</th>
                    <th className="p-4 text-center">Status</th>
                    {(canEdit || canDelete) && <th className="p-4 text-center">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                  {bankAccounts.length === 0 ? (
                    <tr>
                      <td colSpan={canEdit || canDelete ? 9 : 8} className="p-8 text-center text-slate-400">
                        No bank or cash accounts loaded. Click &quot;Add Bank / Cash Account&quot; to register one.
                      </td>
                    </tr>
                  ) : (
                    bankAccounts.map((account) => (
                      <tr key={account.id} className="hover:bg-amber-50/40 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">{account.id}</td>
                        <td className="p-4">
                          <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                            {account.type === 'Bank' && <Building2 className="w-4 h-4 text-blue-500 shrink-0" />}
                            {account.type === 'Cash' && <Coins className="w-4 h-4 text-emerald-500 shrink-0" />}
                            {account.type === 'PettyCash' && <Wallet className="w-4 h-4 text-amber-500 shrink-0" />}
                            <span>{account.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400 font-semibold">{account.provider}</td>
                        <td className="p-4 font-mono text-slate-600 dark:text-slate-400">{account.accountNumber}</td>
                        <td className="p-4 font-mono font-bold text-amber-700 dark:text-amber-400">{account.glCode}</td>
                        <td className="p-4 text-right font-mono text-slate-500">
                          KES {Number(account.openingBalance || 0).toLocaleString()}
                        </td>
                        <td className="p-4 text-right font-mono font-extrabold text-emerald-700 dark:text-emerald-400">
                          KES {Number(account.currentBalance || 0).toLocaleString()}
                        </td>
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300">
                            {account.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        {(canEdit || canDelete) && (
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center space-x-1">
                              {canEdit && (
                                <button
                                  type="button"
                                  onClick={() => setEditingBank({ ...account })}
                                  title="Edit Bank Account"
                                  className="p-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 hover:bg-amber-100 rounded-lg cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => setDeletingBank(account)}
                                  title="Delete Bank Account"
                                  className="p-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'ledger' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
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

            {canEdit && (
              <button
                onClick={() => setIsAddAccountModalOpen(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-xs transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Add COA Account</span>
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                  VATC General Ledger &amp; Chart of Accounts
                </h3>
              </div>
              <span className="text-slate-500 font-mono text-xs font-bold">
                Showing {filteredLedger.length} Accounts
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
                    <th className="p-4 text-center">Audit Trail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                  {filteredLedger.map((acc) => (
                    <tr key={acc.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-amber-700 dark:text-amber-400">{acc.code}</td>
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-100">{acc.name}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] ${
                            acc.class === 'Asset'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                              : acc.class === 'Liability'
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                                : acc.class === 'Equity'
                                  ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300'
                                  : acc.class === 'Revenue'
                                    ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                                    : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                          }`}
                        >
                          {acc.class}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono font-bold">
                        {acc.debits !== 0 ? acc.debits.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-right font-mono font-bold">
                        {acc.credits !== 0 ? acc.credits.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-right font-mono font-extrabold text-slate-900 dark:text-slate-100">
                        {acc.netBalance !== 0 ? acc.netBalance.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`font-semibold text-xs ${
                            acc.normalBalance === 'Debit'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {acc.normalBalance}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            type="button"
                            onClick={() => setSelectedLedgerAccount(acc)}
                            className="p-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="View Ledger Postings"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => setEditingCoa({ ...acc })}
                              className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/60 rounded-lg transition-colors cursor-pointer"
                              title="Edit GL Account"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeletingCoa(acc)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition-colors cursor-pointer"
                              title="Delete Unused GL Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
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
                      <span
                        className={`px-3 py-1 rounded-full font-mono text-[11px] border ${
                          isBalanced
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        }`}
                      >
                        {isBalanced ? 'BALANCED (Dr = Cr)' : 'UNBALANCED'}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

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
                  Persists to database and posts opening equity journal (Dr Cash/Bank, Cr 3100)
                </p>
              </div>
            </div>

            <form onSubmit={handleAddBankAccount} className="space-y-3">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KCB Operating Account"
                  value={newBank.name}
                  onChange={(e) => setNewBank({ ...newBank, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Bank / Provider *</label>
                  <input
                    type="text"
                    required
                    value={newBank.provider}
                    onChange={(e) => setNewBank({ ...newBank, provider: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Type</label>
                  <select
                    value={newBank.type}
                    onChange={(e) => {
                      const t = e.target.value as 'Bank' | 'Cash' | 'PettyCash';
                      setNewBank({
                        ...newBank,
                        type: t,
                        glCode: t === 'Cash' ? '1100' : t === 'PettyCash' ? '1110' : '1120',
                      });
                    }}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="Bank">Bank / M-Pesa</option>
                    <option value="Cash">Cash Vault</option>
                    <option value="PettyCash">Petty Cash</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1100223344"
                    value={newBank.accountNumber}
                    onChange={(e) => setNewBank({ ...newBank, accountNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Linked GL Code *</label>
                  <select
                    value={newBank.glCode}
                    onChange={(e) => setNewBank({ ...newBank, glCode: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                  >
                    {(ledgerAccounts.filter((a) => a.class === 'Asset').length > 0
                      ? ledgerAccounts.filter((a) => a.class === 'Asset')
                      : [
                          { code: '1120', name: 'Bank Account' },
                          { code: '1020', name: 'M-Pesa Float' },
                          { code: '1100', name: 'Cash on Hand' },
                          { code: '1110', name: 'Petty Cash' },
                        ]
                    ).map((acc) => (
                      <option key={acc.code} value={acc.code}>
                        {acc.code} - {acc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Opening Balance (KES)</label>
                <input
                  type="number"
                  min={0}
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
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                  Immediately available across Journals, Petty Cash, Bills &amp; Financial Statements
                </p>
              </div>
            </div>

            <form onSubmit={handleAddCoaAccount} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Code *</label>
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
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Class *</label>
                  <select
                    value={newAccount.class}
                    onChange={(e) =>
                      setNewAccount({
                        ...newAccount,
                        class: e.target.value as any,
                        normalBalance: e.target.value === 'Asset' || e.target.value === 'Expense' ? 'Debit' : 'Credit',
                      })
                    }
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
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Account Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cupping Lab Maintenance"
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
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Adding...' : 'Add Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                <p className="text-[10px] text-slate-500 font-mono">General Ledger Transaction Audit Trail</p>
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
                Matching Double-Entry Journal Vouchers:
              </span>
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl">
                {getMatchingJournals(selectedLedgerAccount.code).length === 0 ? (
                  <div className="p-4 text-center text-slate-400 italic">
                    No journal entries posted for account {selectedLedgerAccount.code} yet.
                  </div>
                ) : (
                  getMatchingJournals(selectedLedgerAccount.code).map((t) => (
                    <div key={t.id} className="p-3 space-y-1 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <div className="flex justify-between font-mono font-bold text-amber-600">
                        <span>
                          {t.jvNo} ({t.date}) • {String(t.status || 'posted').toUpperCase()}
                        </span>
                        <span>KES {Number(t.amount || 0).toLocaleString()}</span>
                      </div>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 font-medium">{t.particulars}</p>
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>Posted by: {t.postedBy}</span>
                        <span>Source: {t.sourceModule || 'General Ledger'}</span>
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

      {editingBank && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button onClick={() => setEditingBank(null)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-black text-slate-900 dark:text-slate-100">Edit Bank / Cash Account</h3>
            <form onSubmit={handleUpdateBankAccount} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Account Name *</label>
                <input
                  type="text"
                  required
                  value={editingBank.name}
                  onChange={(e) => setEditingBank({ ...editingBank, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Bank / Provider</label>
                <input
                  type="text"
                  required
                  value={editingBank.provider}
                  onChange={(e) => setEditingBank({ ...editingBank, provider: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Account Number</label>
                <input
                  type="text"
                  required
                  value={editingBank.accountNumber}
                  onChange={(e) => setEditingBank({ ...editingBank, accountNumber: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                />
              </div>
              <label className="flex items-center space-x-2 font-bold">
                <input
                  type="checkbox"
                  checked={editingBank.isActive}
                  onChange={(e) => setEditingBank({ ...editingBank, isActive: e.target.checked })}
                />
                <span>Account Active</span>
              </label>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setEditingBank(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl cursor-pointer disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingBank && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-rose-300 dark:border-rose-800 shadow-2xl text-xs space-y-4">
            <h3 className="text-base font-black text-rose-700 dark:text-rose-400">Delete Bank / Cash Account</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Delete <strong>{deletingBank.name}</strong> ({deletingBank.accountNumber})? Accounts with a non-zero balance cannot be removed.
            </p>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setDeletingBank(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={isSubmitting} onClick={handleDeleteBankAccount} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold cursor-pointer disabled:opacity-50">
                {isSubmitting ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingCoa && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button onClick={() => setEditingCoa(null)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
              Edit GL Account {editingCoa.code}
            </h3>
            <form onSubmit={handleUpdateCoaAccount} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Account Name *</label>
                <input
                  type="text"
                  required
                  value={editingCoa.name}
                  onChange={(e) => setEditingCoa({ ...editingCoa, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Sub-Category</label>
                <input
                  type="text"
                  value={editingCoa.subCategory || editingCoa.class}
                  onChange={(e) => setEditingCoa({ ...editingCoa, subCategory: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setEditingCoa(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl cursor-pointer disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Save GL Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingCoa && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-rose-300 dark:border-rose-800 shadow-2xl text-xs space-y-4">
            <h3 className="text-base font-black text-rose-700 dark:text-rose-400">Delete GL Account {deletingCoa.code}</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Delete <strong>{deletingCoa.code} — {deletingCoa.name}</strong> from the Chart of Accounts? Accounts referenced by journal entries are protected and cannot be deleted.
            </p>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setDeletingCoa(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={isSubmitting} onClick={handleDeleteCoaAccount} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold cursor-pointer disabled:opacity-50">
                {isSubmitting ? 'Deleting...' : 'Delete GL Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
