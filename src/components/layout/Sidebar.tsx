import React from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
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
  Award,
  Calendar,
  CheckCircle2,
  UserCheck,
  LogOut,
  Lock
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, activeRole, setActiveRole, logoutUser } = useApp();

  // Role-tailored navigation sets
  const getNavItems = (): NavItem[] => {
    switch (activeRole) {
      case 'Super Admin':
        return [
          { id: 'dashboard', label: 'Admin Dashboard', icon: LayoutDashboard, badge: 'Root' },
          { id: 'students', label: 'Students & Registry', icon: Users },
          { id: 'admissions', label: 'Admissions Engine', icon: GraduationCap, badge: 'New' },
          { id: 'finance', label: 'Finance & M-Pesa', icon: CreditCard, badge: 'API' },
          { id: 'coffee-agri', label: 'Coffee Labs & Agri', icon: Coffee },
          { id: 'academic-cbet', label: 'CBET Curricula', icon: BookOpen },
          { id: 'examinations', label: 'Exams & Assessment', icon: FileSpreadsheet },
          { id: 'attendance', label: 'Biometric Attendance', icon: QrCode },
          { id: 'hr-inventory', label: 'HR & Infrastructure', icon: Building2 },
          { id: 'crm-comm', label: 'Communication Hub', icon: Send },
          { id: 'ai-studio', label: 'AI Insights & Gemini', icon: Sparkles, badge: 'AI' },
          { id: 'audit-settings', label: 'System Logs & Security', icon: ShieldCheck }
        ];

      case 'Principal':
        return [
          { id: 'dashboard', label: 'Executive Overview', icon: LayoutDashboard, badge: 'Strategic' },
          { id: 'students', label: 'Institutional Enrollment', icon: Users },
          { id: 'admissions', label: 'Admissions Pipeline', icon: GraduationCap },
          { id: 'finance', label: 'Financial Snapshot', icon: CreditCard, badge: 'Target' },
          { id: 'coffee-agri', label: 'Coffee & Agri Yields', icon: Coffee },
          { id: 'academic-cbet', label: 'Academics & CBET', icon: BookOpen },
          { id: 'examinations', label: 'Pass Rates & Results', icon: FileSpreadsheet },
          { id: 'crm-comm', label: 'Outreach & Board', icon: Send },
          { id: 'audit-settings', label: 'Governance & Audit', icon: ShieldCheck }
        ];

      case 'Trainer / Lecturer':
        return [
          { id: 'dashboard', label: 'LMS Workspace', icon: LayoutDashboard, badge: 'LMS' },
          { id: 'attendance', label: 'Take Roll Call', icon: QrCode, badge: 'Action' },
          { id: 'lms', label: 'Learning Materials', icon: Video },
          { id: 'academic-cbet', label: 'Unit Lesson Plans', icon: BookOpen },
          { id: 'examinations', label: 'Grade Assignments', icon: FileSpreadsheet },
          { id: 'coffee-agri', label: 'Coffee Lab Sessions', icon: Coffee },
          { id: 'students', label: 'Assigned Students', icon: Users }
        ];

      case 'Student':
      default:
        return [
          { id: 'dashboard', label: 'Student Portal', icon: LayoutDashboard, badge: 'Level 6' },
          { id: 'lms', label: 'My Units & Notes', icon: Video },
          { id: 'finance', label: 'Fees & M-Pesa', icon: CreditCard, badge: 'Pay' },
          { id: 'examinations', label: 'Transcripts & CATs', icon: FileSpreadsheet },
          { id: 'attendance', label: 'My Attendance Record', icon: UserCheck },
          { id: 'coffee-agri', label: 'Coffee Practical Hours', icon: Coffee }
        ];
    }
  };

  const navItems = getNavItems();

  const roleOptions: UserRole[] = [
    'Super Admin',
    'Principal',
    'Trainer / Lecturer',
    'Student'
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col shrink-0 select-none transition-colors">
      {/* Brand Header */}
      <div className="p-5 border-b border-gray-100 dark:border-slate-800 space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-[#2E7D32] rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-xs shrink-0">
            V
          </div>
          <div className="flex flex-col truncate">
            <span className="text-sm font-bold tracking-tight text-[#2E7D32] dark:text-emerald-400 truncate">
              VBIT SCHOOL
            </span>
            <span className="text-[10px] text-gray-500 dark:text-slate-400 font-semibold uppercase tracking-widest truncate">
              Coffee & Agribusiness
            </span>
          </div>
        </div>

        {/* Role Switcher Select */}
        <div>
          <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
            Active Role View
          </label>
          {activeRole === 'Student' ? (
            <div className="w-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between shadow-2xs">
              <span className="truncate">Student Account</span>
              <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-1" />
            </div>
          ) : (
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as UserRole)}
              className="w-full text-xs font-bold bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-slate-100 border border-gray-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#2E7D32]"
            >
              {roleOptions.map(r => (
                <option key={r} value={r}>
                  {r === 'Trainer / Lecturer' ? 'Lecturer' : r} Dashboard
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-800/80'
                  : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center space-x-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#2E7D32] dark:text-emerald-400' : 'text-gray-400 dark:text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider shrink-0 ${
                    isActive
                      ? 'bg-[#2E7D32] text-white'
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

      {/* System Status Footnote & Log Out */}
      <div className="p-3 border-t border-gray-100 dark:border-slate-800 space-y-2">
        <button
          onClick={logoutUser}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 dark:text-rose-300 rounded-xl text-xs font-bold transition-colors border border-rose-200 dark:border-rose-800 shadow-2xs cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out Account</span>
        </button>

        <div className="bg-gray-50 dark:bg-slate-800/50 rounded-lg p-2.5 text-[10px] space-y-1 border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between font-bold text-gray-700 dark:text-slate-300">
            <span>M-PESA LIVE</span>
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          </div>
          <p className="text-gray-400 truncate">Safaricom Daraja v2 API Active</p>
        </div>
      </div>
    </aside>
  );
};


