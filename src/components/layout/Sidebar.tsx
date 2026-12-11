import React from 'react';
import { useApp } from '../../context/AppContext';
import { ModuleId } from '../../utils/rbacAbacMatrix';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Coffee,
  BookOpen,
  Video,
  FileSpreadsheet,
  QrCode,
  CreditCard,
  Building2,
  Send,
  Sparkles,
  ShieldCheck,
  LogOut,
  LogIn,
} from 'lucide-react';

interface NavItem {
  id: ModuleId;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
}

const ALL_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Students & Registry', icon: Users },
  { id: 'admissions', label: 'Admissions Engine', icon: GraduationCap },
  { id: 'finance', label: 'Finance & M-Pesa', icon: CreditCard, badge: 'Ledger' },
  { id: 'coffee-agri', label: 'Coffee Labs & Agri', icon: Coffee },
  { id: 'academic-cbet', label: 'CBET Curricula', icon: BookOpen },
  { id: 'lms', label: 'LMS Learning Hub', icon: Video },
  { id: 'examinations', label: 'Exams & Assessment', icon: FileSpreadsheet },
  { id: 'attendance', label: 'Attendance & QR', icon: QrCode },
  { id: 'hr-inventory', label: 'HR & Infrastructure', icon: Building2 },
  { id: 'crm-comm', label: 'Communication Hub', icon: Send },
  { id: 'ai-studio', label: 'AI Insights & Gemini', icon: Sparkles, badge: 'AI' },
  { id: 'audit-settings', label: 'System Logs & Security', icon: ShieldCheck },
];

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    activeRole,
    activeUser,
    hasPermission,
    isLoggedIn,
    setAuthModalOpen,
    logoutUser,
  } = useApp();

  const navItems = ALL_NAV_ITEMS.filter((item) => hasPermission(item.id, 'canView'));

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col shrink-0 select-none transition-colors">
      {/* Brand Header */}
      <div className="p-5 border-b border-gray-100 dark:border-slate-800 space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-[#4A2C11] rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-xs shrink-0">
            V
          </div>
          <div className="flex flex-col truncate">
            <span className="text-sm font-bold tracking-tight text-[#4A2C11] dark:text-amber-400 truncate">
              VATC COLLEGE
            </span>
            <span className="text-[10px] text-amber-800 dark:text-amber-300 font-semibold uppercase tracking-widest truncate">
              Vibit Agricultural Training
            </span>
          </div>
        </div>

        <div className="px-3 py-2 rounded-lg bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700">
          <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider block">
            Authenticated Portal
          </span>
          <span className="text-xs font-extrabold text-[#4A2C11] dark:text-amber-300 block truncate mt-0.5">
            {isLoggedIn ? activeRole : 'Guest Session'}
          </span>
          {isLoggedIn && activeUser.role !== activeRole && (
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold block">
              Previewing as {activeRole}
            </span>
          )}
        </div>
      </div>

      {/* Permission-Filtered Navigation Links across all 23 roles */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-[#4A2C11] dark:text-amber-400 font-bold border border-amber-200 dark:border-amber-800/80'
                  : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center space-x-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#4A2C11] dark:text-amber-400' : 'text-gray-400 dark:text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider shrink-0 ${
                    isActive
                      ? 'bg-[#4A2C11] text-white'
                      : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-gray-100 dark:border-slate-800 space-y-2">
        {isLoggedIn ? (
          <button
            onClick={() => logoutUser()}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 dark:text-rose-300 rounded-xl text-xs font-bold transition-colors border border-rose-200 dark:border-rose-800 shadow-2xs cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out Account</span>
          </button>
        ) : (
          <button
            onClick={() => setAuthModalOpen(true)}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white rounded-xl text-xs font-bold transition-colors shadow-2xs cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-amber-300" />
            <span>Sign In to VATC</span>
          </button>
        )}

        <div className="bg-gray-50 dark:bg-slate-800/50 rounded-lg p-2.5 text-[10px] space-y-1 border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between font-bold text-gray-700 dark:text-slate-300">
            <span>DARAJA M-PESA</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <p className="text-gray-400 truncate">Double-Entry Ledger Connected</p>
        </div>
      </div>
    </aside>
  );
};
