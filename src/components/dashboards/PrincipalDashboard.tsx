import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatsCard } from '../common/StatsCard';
import { ExportButtons } from '../common/ExportButtons';
import {
  Award,
  TrendingUp,
  Target,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  GraduationCap,
  Briefcase,
  FileText,
  Building2,
  Users,
  Check,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export const PrincipalDashboard: React.FC = () => {
  const { students, feeInvoices, transactions, setActiveTab, addAuditLog } = useApp();

  const [approvals, setApprovals] = useState([
    { id: 'app-1', title: 'Coffee Nursery Seedlings Budget Approval (KES 450,000)', department: 'Coffee Tech', status: 'Pending' },
    { id: 'app-2', title: 'TVET Semester 2 CBET Examination Results Sign-off', department: 'Academics', status: 'Pending' },
    { id: 'app-3', title: 'September 2026 Diploma Graduation Candidate List', department: 'Registrar', status: 'Pending' }
  ]);

  const handleApprove = (id: string, title: string) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'Approved' } : a));
    addAuditLog(`Executive Sign-off Approved: ${title}`, 'Principal Office');
  };

  const totalRevenue = transactions.reduce((acc, t) => acc + t.amount, 0);

  const strategicGoals = [
    { name: 'SCA Specialty Coffee Processing Lab Certification', progress: 92, targetDate: 'Q3 2026' },
    { name: 'TVETA TVET Accreditation for Level 6 Agribusiness', progress: 100, targetDate: 'Completed' },
    { name: 'M-Pesa STK Push Automated Fee Reconciliation', progress: 85, targetDate: 'Q3 2026' },
    { name: 'Kenya Coffee Cooperatives Industry Placement Grant', progress: 68, targetDate: 'Q4 2026' }
  ];

  const departmentComparison = [
    { dept: 'Coffee Tech', students: 420, revenue: 4200000, passRate: 94 },
    { dept: 'Agribusiness', students: 380, revenue: 3800000, passRate: 91 },
    { dept: 'Crop Science', students: 290, revenue: 2600000, passRate: 88 },
    { dept: 'Animal Prod.', students: 240, revenue: 2200000, passRate: 86 }
  ];

  return (
    <div className="space-y-6">
      {/* Executive Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-[#2E7D32] via-emerald-900 to-[#6F4E37] p-6 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-amber-400 text-slate-950 font-bold rounded-full text-[10px] uppercase tracking-wider">
              Principal Executive Suite
            </span>
            <span className="text-xs text-emerald-200">Dr. Evans Mwangi • VBIT School Principal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Institutional Performance & Strategic Governance
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
            Executive overview monitoring institutional KPIs, academic pass rates, revenue targets, coffee industry partnerships, and TVET accreditation metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('admissions')}
            className="px-4 py-2 bg-white text-[#2E7D32] font-bold text-xs rounded-lg shadow-sm hover:bg-emerald-50 transition-colors"
          >
            Review Admissions
          </button>
          <button
            onClick={() => setActiveTab('finance')}
            className="px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm hover:bg-amber-300 transition-colors"
          >
            Financial Snapshot
          </button>
        </div>
      </div>

      {/* Strategic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Enrollment"
          value={students.length.toLocaleString()}
          subtitle="98% Seat Occupancy"
          trend="+14.2% YoY Growth"
          isPositive={true}
        />

        <StatsCard
          title="Graduate Employment Rate"
          value="92.4%"
          subtitle="Placed in Agribusiness & Exporters"
          trend="Top 5% TVET Kenya"
          isPositive={true}
        />

        <StatsCard
          title="CBET Exam Pass Rate"
          value="89.6%"
          subtitle="Level 4 - Level 6 Candidates"
          trend="+3.2% vs 2025"
          isPositive={true}
        />

        <StatsCard
          title="Fee Revenue Target"
          value={`KES ${(totalRevenue / 1000000).toFixed(1)}M`}
          subtitle="82% Annual Revenue Goal Met"
          trend="M-Pesa STK Active"
          isPositive={true}
        />
      </div>

      {/* Main Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Strategic Goals & Department Comparison Chart */}
        <div className="lg:col-span-8 space-y-6">
          {/* Department Comparison Chart */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  Departmental Enrollment & Pass Rate Metrics
                </h3>
                <p className="text-[11px] text-gray-400 dark:text-slate-500">Comparing Coffee Technology vs Agribusiness & Crop Science</p>
              </div>
              <ExportButtons title="Executive_Department_Performance" data={departmentComparison} />
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentComparison}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="dept" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val: any, name: any) => [name === 'revenue' ? `KES ${val.toLocaleString()}` : val, name]} />
                  <Bar dataKey="students" fill="#2E7D32" radius={[4, 4, 0, 0]} name="Students" />
                  <Bar dataKey="passRate" fill="#D4AF37" radius={[4, 4, 0, 0]} name="Pass Rate (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Strategic Goals Progress */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-[#2E7D32]" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  Institutional Strategic Objectives (2026 Target)
                </h3>
              </div>
              <span className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400">4 Core Goals Active</span>
            </div>

            <div className="space-y-3.5">
              {strategicGoals.map((goal, idx) => (
                <div key={idx} className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-100 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-900 dark:text-slate-100">{goal.name}</span>
                    <span className="font-semibold text-gray-500">{goal.progress}% ({goal.targetDate})</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#2E7D32] h-full rounded-full transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Pending Executive Sign-offs & Meetings */}
        <div className="lg:col-span-4 space-y-6">
          {/* Executive Approvals Queue */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                Pending Executive Sign-Offs
              </h3>
              <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[10px] rounded-full">
                {approvals.filter(a => a.status === 'Pending').length} Action Required
              </span>
            </div>

            <div className="space-y-3">
              {approvals.map(app => (
                <div key={app.id} className="p-3.5 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-gray-900 dark:text-slate-100 leading-snug">{app.title}</div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-gray-500">Dept: {app.department}</span>
                    {app.status === 'Approved' ? (
                      <span className="flex items-center space-x-1 text-green-600 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approved</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApprove(app.id, app.title)}
                        className="px-3 py-1 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold rounded-md text-[10px] transition-colors"
                      >
                        Sign & Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Academic Calendar & Meetings */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 text-[#6F4E37]">
              <Calendar className="w-5 h-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                Upcoming Executive Agenda
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg border border-emerald-200 dark:border-emerald-800/60">
                <div className="font-bold text-gray-900 dark:text-slate-100">TVETA Accreditation Board Audit</div>
                <div className="text-[11px] text-emerald-800 dark:text-emerald-300">Tomorrow @ 10:00 AM • Main Boardroom</div>
              </div>

              <div className="p-2.5 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-800">
                <div className="font-bold text-gray-900 dark:text-slate-100">Kenya Coffee Cooperative Exporters MoU</div>
                <div className="text-[11px] text-gray-500">Friday @ 02:00 PM • Coffee Processing Lab</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
