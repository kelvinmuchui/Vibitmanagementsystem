import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Zap,
  UserPlus,
  Database,
  CheckSquare,
  CreditCard,
  QrCode,
  BookOpen,
  GraduationCap,
  Sparkles,
  Plus,
  X,
  ShieldCheck
} from 'lucide-react';

import { apiFetch } from '../../utils/apiClient';

export const FloatingQuickActions: React.FC = () => {
  const { activeRole, setActiveTab, triggerMpesaPayment, addAuditLog } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [showMpesaModal, setShowMpesaModal] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [mpesaAmount, setMpesaAmount] = useState('');
  const [mpesaStatus, setMpesaStatus] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleMpesaQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    setMpesaStatus('Sending STK push prompt...');
    const res = await triggerMpesaPayment(mpesaPhone, Number(mpesaAmount), 'QUICK-1', 'VATC-QUICK');
    if (res.success) {
      setMpesaStatus(res.message || `STK Push sent (${res.checkoutRequestId || res.receipt || 'Pending'})`);
      setTimeout(() => {
        setShowMpesaModal(false);
        setMpesaStatus(null);
      }, 3000);
    } else {
      setMpesaStatus(res.message);
    }
  };

  const handleQuickBackup = async () => {
    const res = await apiFetch<Record<string, unknown>>('/api/operations/admin/backup');
    if (res.ok && res.data) {
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `vatc_erp_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      addAuditLog('System Backup Triggered via Speed Dial', 'SuperAdmin');
      setToastMsg('Database backup exported.');
    } else {
      setToastMsg(res.error || 'Backup export failed');
    }
    setTimeout(() => setToastMsg(null), 4000);
  };

  const getRoleActions = () => {
    switch (activeRole) {
      case 'Super Admin':
        return [
          { label: 'Register Student', icon: UserPlus, action: () => setActiveTab('admissions') },
          { label: 'System Backup', icon: Database, action: handleQuickBackup },
          { label: 'Audit Matrix', icon: ShieldCheck, action: () => setActiveTab('audit-settings') },
          { label: 'AI Studio Hub', icon: Sparkles, action: () => setActiveTab('ai-studio') }
        ];

      case 'Principal':
        return [
          { label: 'Approve Budgets', icon: CheckSquare, action: () => setActiveTab('finance') },
          { label: 'CBET Examinations', icon: GraduationCap, action: () => setActiveTab('examinations') },
          { label: 'Strategic Reports', icon: BookOpen, action: () => setActiveTab('dashboard') }
        ];

      case 'Trainer / Lecturer':
        return [
          { label: 'Take Roll Call', icon: QrCode, action: () => setActiveTab('attendance') },
          { label: 'Upload LMS Notes', icon: BookOpen, action: () => setActiveTab('lms') },
          { label: 'Grade Submissions', icon: GraduationCap, action: () => setActiveTab('examinations') }
        ];

      case 'Student':
      default:
        return [
          { label: 'Pay Fees (M-Pesa)', icon: CreditCard, action: () => setShowMpesaModal(true) },
          { label: 'My Enrolled Courses', icon: BookOpen, action: () => setActiveTab('lms') },
          { label: 'Exam Results', icon: GraduationCap, action: () => setActiveTab('examinations') }
        ];
    }
  };

  const actions = getRoleActions();

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end space-y-2">
        {toastMsg && (
          <div className="px-3 py-1.5 rounded-lg bg-slate-900 text-amber-300 border border-slate-700 text-xs font-bold shadow-lg">
            {toastMsg}
          </div>
        )}
        {isOpen && (
          <div className="flex flex-col items-end space-y-2 mb-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="bg-slate-900 text-white text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-md shadow-sm border border-slate-800">
              {activeRole} Actions
            </div>
            {actions.map((act, idx) => {
              const Icon = act.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    act.action();
                    setIsOpen(false);
                  }}
                  className="flex items-center space-x-2 bg-white dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-slate-800 text-gray-800 dark:text-slate-100 px-3.5 py-2 rounded-full shadow-lg border border-gray-200 dark:border-slate-800 text-xs font-bold transition-all transform hover:scale-105"
                >
                  <Icon className="w-4 h-4 text-[#4A2C11] dark:text-amber-400" />
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Speed dial trigger button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-12 h-12 rounded-full bg-[#4A2C11] hover:bg-[#5D3A1A] text-white shadow-xl flex items-center justify-center transition-transform transform active:scale-95 focus:outline-none"
          title="Role Quick Speed Dial"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Zap className="w-6 h-6 text-amber-300" />}
        </button>
      </div>

      {/* M-Pesa Instant Quick Modal */}
      {showMpesaModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setShowMpesaModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-[#4A2C11] dark:text-amber-400">
              <CreditCard className="w-5 h-5" />
              <h3 className="font-bold text-base text-gray-900 dark:text-slate-100">
                M-Pesa STK Push Terminal
              </h3>
            </div>

            <form onSubmit={handleMpesaQuick} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-slate-300">Safaricom Phone Number</label>
                <input
                  type="text"
                  value={mpesaPhone}
                  onChange={e => setMpesaPhone(e.target.value)}
                  placeholder="e.g. +2547XXXXXXXX"
                  className="w-full mt-1 px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-slate-300">Amount (KES)</label>
                <input
                  type="number"
                  min={1}
                  value={mpesaAmount}
                  onChange={e => setMpesaAmount(e.target.value)}
                  placeholder="Enter amount in KES"
                  className="w-full mt-1 px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 font-bold text-[#4A2C11] dark:text-amber-400"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
              >
                Send STK Push
              </button>
            </form>

            {mpesaStatus && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs font-bold text-[#4A2C11] dark:text-amber-300 rounded-lg">
                {mpesaStatus}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
