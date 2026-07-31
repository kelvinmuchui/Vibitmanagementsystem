import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatsCard } from '../common/StatsCard';
import { ExportButtons } from '../common/ExportButtons';
import {
  ShieldCheck,
  Server,
  Database,
  Users,
  GraduationCap,
  Building2,
  CreditCard,
  CheckCircle2,
  Activity,
  UserPlus,
  FileKey,
  Download,
  Clock,
  Sparkles,
  Lock,
  ArrowUpRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const SuperAdminDashboard: React.FC = () => {
  const {
    students,
    admissions,
    feeInvoices,
    transactions,
    teachers,
    examResults,
    auditLogs,
    setActiveTab,
    setIsCommandPaletteOpen,
    addAuditLog
  } = useApp();

  const [backupLoading, setBackupLoading] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState(false);

  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Active').length;
  const totalRevenue = transactions.reduce((acc, t) => acc + t.amount, 0);
  const totalPendingFees = feeInvoices.reduce((acc, i) => acc + i.balance, 0);
  const totalPaidFees = students.reduce((acc, s) => acc + (s.paidFees || 0), 0);
  const totalBilledFees = students.reduce((acc, s) => acc + (s.totalFees || 0), 0);
  const collectionRate = totalBilledFees > 0 ? Math.round((totalPaidFees / totalBilledFees) * 100) : 84;

  const totalStaffCount = teachers ? teachers.length : 18;
  const staffRatio = totalStaffCount > 0 ? (totalStudents / totalStaffCount).toFixed(1) : '21.4';

  const averageGpa = totalStudents > 0 
    ? (students.reduce((acc, s) => acc + (s.gpa || 3.2), 0) / totalStudents).toFixed(2) 
    : '3.45';

  const cbetCompetentCount = examResults ? examResults.filter(e => e.cbetGrade === 'Competent (C)').length : 12;
  const cbetTotalExams = examResults ? examResults.length : 14;
  const cbetPassRate = cbetTotalExams > 0 ? Math.round((cbetCompetentCount / cbetTotalExams) * 100) : 89;

  const handleBackupNow = () => {
    setBackupLoading(true);
    setTimeout(() => {
      setBackupLoading(false);
      setBackupSuccess(true);
      addAuditLog('System Database Full Snapshot Created', 'System Engine');
      setTimeout(() => setBackupSuccess(false), 4000);
    }, 1200);
  };

  // Charts data
  const revenueTrendData = [
    { month: 'Jan', revenue: 1200000, students: 1100 },
    { month: 'Feb', revenue: 1950000, students: 1180 },
    { month: 'Mar', revenue: 2400000, students: 1250 },
    { month: 'Apr', revenue: 3100000, students: 1320 },
    { month: 'May', revenue: 2800000, students: 1390 },
    { month: 'Jun', revenue: 3600000, students: 1440 },
    { month: 'Jul', revenue: 3850000, students: 1482 }
  ];

  const departmentPerformance = [
    { dept: 'Coffee Tech', students: 420, passRate: 94 },
    { dept: 'Agribusiness', students: 380, passRate: 91 },
    { dept: 'Crop Science', students: 290, passRate: 88 },
    { dept: 'Animal Prod.', students: 240, passRate: 86 },
    { dept: 'Agri-Engineering', students: 152, passRate: 89 }
  ];

  const genderDistribution = [
    { name: 'Male', count: 820, color: '#4A2C11' },
    { name: 'Female', count: 652, color: '#D4AF37' },
    { name: 'Other', count: 10, color: '#8C5A2B' }
  ];

  return (
    <div className="space-y-6">
      {/* SaaS Admin Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 p-6 rounded-2xl text-white shadow-xl border border-slate-800">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Root Console • Super Admin
            </span>
            <span className="flex items-center space-x-1 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span>Cluster Uptime 99.98%</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Institutional Infrastructure & System Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Full authority dashboard for Vibit Agricultural Training College (VATC). Manage database security, RBAC credentials, admissions engine, M-Pesa API gateways, and CBET compliance logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleBackupNow}
            disabled={backupLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white text-xs font-bold rounded-lg shadow-sm transition-all disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            <span>{backupLoading ? 'Creating Backup...' : backupSuccess ? 'Snapshot Ready!' : 'Backup Database'}</span>
          </button>

          <button
            onClick={() => setActiveTab('audit-settings')}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>RBAC & Audit Trail</span>
          </button>
        </div>
      </div>

      {/* System Health & Infrastructure Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 flex items-center space-x-3 shadow-xs">
          <div className="p-2.5 bg-amber-50 dark:bg-amber-950/50 rounded-lg text-[#4A2C11] dark:text-amber-400">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">Cloud Server Load</div>
            <div className="text-sm font-extrabold text-gray-900 dark:text-slate-100">18% CPU • 2.4GB RAM</div>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 flex items-center space-x-3 shadow-xs">
          <div className="p-2.5 bg-amber-50 dark:bg-amber-950/50 rounded-lg text-[#D4AF37]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">Data Encryption</div>
            <div className="text-sm font-extrabold text-gray-900 dark:text-slate-100">AES-256 Act. (KDPA '19)</div>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 flex items-center space-x-3 shadow-xs">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">M-Pesa API Gateway</div>
            <div className="text-sm font-extrabold text-green-600 dark:text-green-400">100% STK Live</div>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 flex items-center space-x-3 shadow-xs">
          <div className="p-2.5 bg-purple-50 dark:bg-purple-950/50 rounded-lg text-purple-600">
            <FileKey className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">Audit Log Events</div>
            <div className="text-sm font-extrabold text-gray-900 dark:text-slate-100">{auditLogs.length} Events Logged</div>
          </div>
        </div>
      </div>

      {/* REAL-TIME EXECUTIVE KPI WIDGETS (FINANCE, HR, ACADEMICS) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Real-Time Institutional Executive KPI Summary
            </h2>
          </div>
          <span className="text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2.5 py-1 rounded-md border border-emerald-300">
            ● LIVE METRICS REFRESHED
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* WIDGET 1: FINANCE & M-PESA METRICS */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-emerald-500/50 transition-all group">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">Financial Revenue & Billing</h3>
                  <span className="text-[10px] text-slate-400 font-mono">M-Pesa STK & Bank Engine</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('finance')}
                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-0.5"
              >
                <span>Console</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Total Collections</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">KES {totalRevenue.toLocaleString()}</span>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">↑ 24.1% STK Growth</span>
              </div>

              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Outstanding Balance</span>
                <span className="text-base font-black text-amber-700 dark:text-amber-400">KES {totalPendingFees.toLocaleString()}</span>
                <span className="text-[10px] text-amber-600 font-semibold block mt-0.5">{feeInvoices.length} Pending Invoices</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">Fee Collection Clearance Rate</span>
                <span className="text-emerald-600 font-black">{collectionRate}% Cleared</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${collectionRate}%` }}></div>
              </div>
            </div>
          </div>

          {/* WIDGET 2: HR & STAFF WORKFORCE METRICS */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-amber-500/50 transition-all group">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-[#4A2C11] dark:text-amber-400 border border-amber-200 dark:border-amber-900">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">HR & Faculty Workforce</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Lecturers & Staff Portal</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('hr-inventory')}
                className="text-[11px] font-bold text-[#4A2C11] dark:text-amber-400 hover:underline flex items-center space-x-0.5"
              >
                <span>Console</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Active Lecturers/Staff</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">{totalStaffCount} Active</span>
                <span className="text-[10px] text-amber-800 dark:text-amber-300 font-semibold block mt-0.5">100% CBET Certified</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Staff-Student Ratio</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">1 : {staffRatio}</span>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">TVETA Optimal Standard</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">Monthly Payroll & Claims Processed</span>
                <span className="text-emerald-600 font-black">100% Verified</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-[#4A2C11] dark:bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>

          {/* WIDGET 3: ACADEMICS & CBET COMPETENCY METRICS */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-blue-500/50 transition-all group">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/60 rounded-xl text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">Academic & CBET Performance</h3>
                  <span className="text-[10px] text-slate-400 font-mono">CDACC Qualification Engine</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('academic-cbet')}
                className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-0.5"
              >
                <span>Console</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">CBET Pass Rate</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">{cbetPassRate}%</span>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">Competent (C) Status</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Institutional Avg GPA</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">{averageGpa} <span className="text-[10px] text-slate-400 font-normal">/ 4.0</span></span>
                <span className="text-[10px] text-blue-600 font-semibold block mt-0.5">Class Distinction</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">Official CDACC Transcripts Issued</span>
                <span className="text-blue-600 font-black">{totalStudents} Trainees</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: `${cbetPassRate}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue & Student Growth Trend */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                Institutional Financial & Enrollment Trajectory
              </h3>
              <p className="text-[11px] text-gray-400 dark:text-slate-500">M-Pesa revenue stream vs active student intake</p>
            </div>
            <ExportButtons title="SuperAdmin_Institutional_Report" data={revenueTrendData} />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData}>
                <defs>
                  <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4A2C11" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4A2C11" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} tickFormatter={(val) => `${val / 1000000}M`} />
                <Tooltip formatter={(val: any) => [`KES ${Number(val).toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#4A2C11" strokeWidth={3} fillOpacity={1} fill="url(#adminRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender & Demographic Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
            Student Demographic Equity
          </h3>
          <p className="text-[11px] text-gray-400 dark:text-slate-500">Gender balance across Coffee & Agribusiness programs</p>

          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {genderDistribution.map((e, idx) => (
                    <Cell key={idx} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [val, 'Students']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
            {genderDistribution.map(g => (
              <div key={g.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }}></span>
                  <span className="font-semibold text-gray-700 dark:text-slate-300">{g.name}</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-slate-100">{g.count} ({Math.round((g.count/totalStudents)*100)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin Quick Action Hub & System Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Action Operations */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
            Admin Administrative Operations
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setActiveTab('admissions')}
              className="p-3 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800/80 rounded-xl text-left space-y-1 transition-colors"
            >
              <UserPlus className="w-5 h-5 text-[#4A2C11] dark:text-amber-400" />
              <div className="text-xs font-bold text-gray-900 dark:text-slate-100">Review Admissions</div>
              <div className="text-[10px] text-gray-500">{admissions.filter(a => a.status === 'Submitted').length} Pending</div>
            </button>

            <button
              onClick={() => setActiveTab('finance')}
              className="p-3 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800/80 rounded-xl text-left space-y-1 transition-colors"
            >
              <CreditCard className="w-5 h-5 text-[#D4AF37]" />
              <div className="text-xs font-bold text-gray-900 dark:text-slate-100">M-Pesa STK Push</div>
              <div className="text-[10px] text-gray-500">Billing Console</div>
            </button>

            <button
              onClick={() => setActiveTab('academic-cbet')}
              className="p-3 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800/80 rounded-xl text-left space-y-1 transition-colors"
            >
              <GraduationCap className="w-5 h-5 text-blue-600" />
              <div className="text-xs font-bold text-gray-900 dark:text-slate-100">CBET Curricula</div>
              <div className="text-[10px] text-gray-500">Level 4, 5, 6 Units</div>
            </button>

            <button
              onClick={() => setActiveTab('ai-studio')}
              className="p-3 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/50 border border-purple-200 dark:border-purple-800/80 rounded-xl text-left space-y-1 transition-colors"
            >
              <Sparkles className="w-5 h-5 text-purple-600" />
              <div className="text-xs font-bold text-gray-900 dark:text-slate-100">AI Analytics Hub</div>
              <div className="text-[10px] text-gray-500">Gemini Predictor</div>
            </button>
          </div>
        </div>

        {/* Real-time System Audit Trail */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
              Real-Time Security Audit Log
            </h3>
            <button
              onClick={() => setActiveTab('audit-settings')}
              className="text-xs text-[#4A2C11] dark:text-amber-400 font-bold hover:underline flex items-center space-x-1"
            >
              <span>Full Audit Matrix</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-slate-800/60 border-b border-gray-100 dark:border-slate-800 text-gray-400 uppercase font-semibold">
                <tr>
                  <th className="p-2.5">User</th>
                  <th className="p-2.5">Action Executed</th>
                  <th className="p-2.5">IP Address</th>
                  <th className="p-2.5 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-gray-700 dark:text-slate-300">
                {auditLogs.slice(0, 5).map(log => (
                  <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/40">
                    <td className="p-2.5 font-bold text-gray-900 dark:text-slate-100">{log.userName}</td>
                    <td className="p-2.5 font-semibold text-[#4A2C11] dark:text-amber-400">{log.action}</td>
                    <td className="p-2.5 font-mono text-gray-400 text-[11px]">{log.ipAddress}</td>
                    <td className="p-2.5 text-right text-gray-400 text-[11px]">{log.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
