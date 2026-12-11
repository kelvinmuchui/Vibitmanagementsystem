import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import { ExportButtons } from '../common/ExportButtons';
import {
  Target,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Building2,
  CreditCard,
  ArrowUpRight,
  Activity
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export const PrincipalDashboard: React.FC = () => {
  const {
    students,
    admissions,
    feeInvoices,
    transactions,
    teachers,
    examResults,
    vbitCourses,
    cuppingRecords,
    nurseryBatches,
    financeOverview,
    activeUser,
    setActiveTab,
    refreshAllData,
    refreshFinanceOverview,
  } = useApp();

  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [timetables, setTimetables] = useState<any[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const loadExecutiveExtras = async () => {
    try {
      const [leaveRes, ttRes] = await Promise.all([
        apiFetch('/api/operations/hr/leave').catch(() => ({ leaveRequests: [] })),
        apiFetch('/api/academics/timetables').catch(() => ({ timetables: [] })),
      ]);
      setLeaveRequests(Array.isArray(leaveRes.leaveRequests) ? leaveRes.leaveRequests : []);
      setTimetables(Array.isArray(ttRes.timetables) ? ttRes.timetables : []);
    } catch {
      // ignore initial auth load gaps
    }
  };

  useEffect(() => {
    loadExecutiveExtras();
  }, []);

  const pendingApprovals = useMemo(() => {
    const items: Array<{ id: string; sourceId: string; kind: 'admission' | 'journal' | 'leave'; title: string; department: string }> = [];

    admissions
      .filter((a) => a.status === 'Submitted' || a.status === 'Under Review')
      .forEach((a) => {
        items.push({
          id: `adm-${a.id}`,
          sourceId: a.id,
          kind: 'admission',
          title: `Admission Review: ${a.applicantName} (${a.appliedProgram})`,
          department: 'Admissions',
        });
      });

    (financeOverview?.journalEntries || [])
      .filter((j: any) => j.status === 'draft')
      .forEach((j: any) => {
        items.push({
          id: `jv-${j.id}`,
          sourceId: j.id,
          kind: 'journal',
          title: `Post Draft Journal ${j.jvNo}: ${j.particulars} (KES ${Number(j.amount || 0).toLocaleString()})`,
          department: 'Finance',
        });
      });

    leaveRequests
      .filter((l) => l.status === 'Pending')
      .forEach((l) => {
        items.push({
          id: `lve-${l.id}`,
          sourceId: l.id,
          kind: 'leave',
          title: `Staff Leave (${l.days}d ${l.type}): ${l.staffName}`,
          department: 'HR',
        });
      });

    return items;
  }, [admissions, financeOverview, leaveRequests]);

  const handleApproveItem = async (item: { sourceId: string; kind: 'admission' | 'journal' | 'leave'; title: string }) => {
    try {
      if (item.kind === 'admission') {
        await apiFetch(`/api/admissions/${item.sourceId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'Accepted' }),
        });
        await refreshAllData();
      } else if (item.kind === 'journal') {
        await apiFetch(`/api/finance/journals/${item.sourceId}/post`, { method: 'POST' });
        await refreshFinanceOverview();
      } else if (item.kind === 'leave') {
        await apiFetch(`/api/operations/hr/leave/${item.sourceId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'Approved' }),
        });
        await loadExecutiveExtras();
      }
      setActionNotice(`Approved: ${item.title}`);
      setTimeout(() => setActionNotice(null), 5000);
    } catch (err: any) {
      setActionNotice(err.message || 'Approval action failed');
    }
  };

  const totalRevenue =
    financeOverview?.incomeStatement.totalRevenue ??
    transactions.filter((t) => t.status === 'Completed').reduce((acc, t) => acc + t.amount, 0);
  const totalPendingFees =
    financeOverview?.receivablesSummary.outstandingReceivables ??
    feeInvoices.reduce((acc, i) => acc + i.balance, 0);
  const totalPaidFees = students.reduce((acc, s) => acc + (s.paidFees || 0), 0);
  const totalBilledFees = students.reduce((acc, s) => acc + (s.totalFees || 0), 0);
  const collectionRate = totalBilledFees > 0 ? Math.min(100, Math.round((totalPaidFees / totalBilledFees) * 100)) : 0;

  const totalStaffCount = teachers ? teachers.length : 0;
  const staffRatio = totalStaffCount > 0 ? (students.length / totalStaffCount).toFixed(1) : '0';

  const averageGpa =
    students.length > 0
      ? (students.reduce((acc, s) => acc + (s.gpa || 0), 0) / students.length).toFixed(2)
      : '0.00';

  const cbetCompetentCount = examResults ? examResults.filter((e) => e.cbetGrade === 'Competent (C)').length : 0;
  const cbetTotalExams = examResults ? examResults.length : 0;
  const cbetPassRate = cbetTotalExams > 0 ? Math.round((cbetCompetentCount / cbetTotalExams) * 100) : 0;

  const activeTeachersPct =
    totalStaffCount > 0
      ? Math.round((teachers.filter((t) => t.assignedCourses && t.assignedCourses.length > 0).length / totalStaffCount) * 100)
      : 0;

  // Live Institutional Milestones computed directly from real DB records
  const institutionalProgress = [
    {
      name: 'Fee Collection Clearance vs. Total Billed',
      progress: collectionRate,
      detail: `KES ${totalPaidFees.toLocaleString()} / KES ${totalBilledFees.toLocaleString()}`,
    },
    {
      name: 'CBET Competency Assessment Pass Rate',
      progress: cbetPassRate,
      detail: `${cbetCompetentCount} / ${cbetTotalExams} Competent`,
    },
    {
      name: 'Trainer Course Assignment Coverage',
      progress: activeTeachersPct,
      detail: `${totalStaffCount} Lecturers • ${vbitCourses.length} Courses`,
    },
    {
      name: 'Coffee Lab & Nursery Operations Logged',
      progress: Math.min(100, (cuppingRecords.length + nurseryBatches.length) * 10),
      detail: `${cuppingRecords.length} Cupping Lots • ${nurseryBatches.length} Batches`,
    },
  ];

  const deptBuckets: Record<string, { students: number; revenue: number }> = {};
  students.forEach((s) => {
    const key = s.department || 'General Agriculture';
    if (!deptBuckets[key]) deptBuckets[key] = { students: 0, revenue: 0 };
    deptBuckets[key].students += 1;
    deptBuckets[key].revenue += s.paidFees || 0;
  });

  const departmentComparison = Object.entries(deptBuckets).map(([dept, stats]) => ({
    dept,
    students: stats.students,
    revenue: stats.revenue,
    passRate: cbetPassRate,
  }));

  return (
    <div className="space-y-6">
      {actionNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <span>{actionNotice}</span>
          <button onClick={() => setActionNotice(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Executive Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-[#4A2C11] via-amber-950 to-stone-900 p-6 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-amber-400 text-slate-950 font-bold rounded-full text-[10px] uppercase tracking-wider">
              Principal Executive Suite
            </span>
            <span className="text-xs text-amber-200">{activeUser.name} • VATC Principal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Institutional Performance & Strategic Governance
          </h1>
          <p className="text-xs sm:text-sm text-amber-100 max-w-2xl">
            Executive overview monitoring institutional KPIs, academic pass rates, revenue targets, coffee industry partnerships, and TVET accreditation metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('admissions')}
            className="px-4 py-2 bg-white text-[#4A2C11] font-bold text-xs rounded-lg shadow-sm hover:bg-amber-50 transition-colors"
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

      {/* REAL-TIME PRINCIPAL EXECUTIVE KPI WIDGETS (FINANCE, HR, ACADEMICS) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Executive Real-Time Institutional KPI Console
            </h2>
          </div>
          <span className="text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 px-2.5 py-1 rounded-md border border-amber-300">
            ● EXECUTIVE DATABASE LIVE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* WIDGET 1: FINANCE PERFORMANCE */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-emerald-500/50 transition-all">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">Finance & Fee Revenue</h3>
                  <span className="text-[10px] text-slate-400 font-mono">M-Pesa STK & Fee Collections</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('finance')}
                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-0.5"
              >
                <span>View</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Total Revenue</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">KES {totalRevenue.toLocaleString()}</span>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">GL Posted Revenue</span>
              </div>

              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Outstanding Balance</span>
                <span className="text-base font-black text-amber-700 dark:text-amber-400">KES {totalPendingFees.toLocaleString()}</span>
                <span className="text-[10px] text-amber-600 font-semibold block mt-0.5">{feeInvoices.length} Invoices</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">Collection Clearance Efficiency</span>
                <span className="text-emerald-600 font-black">{collectionRate}% Cleared</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${collectionRate}%` }}></div>
              </div>
            </div>
          </div>

          {/* WIDGET 2: HR & STAFF FACULTY METRICS */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-amber-500/50 transition-all">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-[#4A2C11] dark:text-amber-400 border border-amber-200 dark:border-amber-900">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">HR & Staff Workforce</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Academic & Support Staff</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('hr-inventory')}
                className="text-[11px] font-bold text-[#4A2C11] dark:text-amber-400 hover:underline flex items-center space-x-0.5"
              >
                <span>View</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Active Faculty</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">{totalStaffCount} Lecturers</span>
                <span className="text-[10px] text-amber-800 dark:text-amber-300 font-semibold block mt-0.5">{leaveRequests.filter((l) => l.status === 'Pending').length} Leave Pending</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Student-Staff Ratio</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">1 : {staffRatio}</span>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">{students.length} Active Trainees</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">Faculty Course Allocation Rate</span>
                <span className="text-emerald-600 font-black">{activeTeachersPct}% Assigned</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-[#4A2C11] dark:bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${activeTeachersPct}%` }}></div>
              </div>
            </div>
          </div>

          {/* WIDGET 3: ACADEMIC & CBET PASS RATES */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-blue-500/50 transition-all">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/60 rounded-xl text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">Academics & CBET Metrics</h3>
                  <span className="text-[10px] text-slate-400 font-mono">CDACC & TVETA Standards</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('academic-cbet')}
                className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-0.5"
              >
                <span>View</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-900/40">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">CBET Pass Rate</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">{cbetPassRate}%</span>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">{cbetCompetentCount} / {cbetTotalExams} Competent</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Institutional GPA</span>
                <span className="text-base font-black text-slate-900 dark:text-slate-100">{averageGpa} <span className="text-[10px] text-slate-400 font-normal">/ 4.0</span></span>
                <span className="text-[10px] text-blue-600 font-semibold block mt-0.5">{students.length} Trainees</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">CBET Exam Competency Rate</span>
                <span className="text-blue-600 font-black">{cbetPassRate}% Competent</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: `${cbetPassRate}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Institutional Metrics & Department Comparison Chart */}
        <div className="lg:col-span-8 space-y-6">
          {/* Department Comparison Chart */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  Departmental Enrollment & Pass Rate Metrics
                </h3>
                <p className="text-[11px] text-gray-400 dark:text-slate-500">Computed from registered VATC students and graded examinations</p>
              </div>
              <ExportButtons title="Executive_Department_Performance" data={departmentComparison} />
            </div>

            {departmentComparison.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-gray-500 dark:text-slate-400 border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
                No department student enrollments recorded yet.
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentComparison}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="dept" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val: any, name: any) => [name === 'revenue' ? `KES ${val.toLocaleString()}` : val, name]} />
                    <Bar dataKey="students" fill="#4A2C11" radius={[4, 4, 0, 0]} name="Students" />
                    <Bar dataKey="passRate" fill="#D4AF37" radius={[4, 4, 0, 0]} name="Pass Rate (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Live Institutional Progress */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-[#4A2C11]" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  Institutional Operational Progress (Live Database)
                </h3>
              </div>
              <span className="text-xs font-bold text-[#4A2C11] dark:text-amber-400">Real-Time Tracking</span>
            </div>

            <div className="space-y-3.5">
              {institutionalProgress.map((goal, idx) => (
                <div key={idx} className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-100 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-900 dark:text-slate-100">{goal.name}</span>
                    <span className="font-semibold text-gray-500">{goal.progress}% ({goal.detail})</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#4A2C11] h-full rounded-full transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Pending Executive Sign-offs & Scheduled Timetables */}
        <div className="lg:col-span-4 space-y-6">
          {/* Live Executive Approvals Queue */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                Pending Executive Sign-Offs
              </h3>
              <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[10px] rounded-full">
                {pendingApprovals.length} Action Required
              </span>
            </div>

            {pendingApprovals.length === 0 ? (
              <div className="p-5 text-center text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-gray-200 dark:border-slate-700 flex flex-col items-center space-y-1">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>All admissions, draft journals, and staff leave requests are up to date.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingApprovals.slice(0, 5).map((app) => (
                  <div key={app.id} className="p-3.5 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-bold text-gray-900 dark:text-slate-100 leading-snug">{app.title}</div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-gray-500">Dept: {app.department}</span>
                      <button
                        onClick={() => handleApproveItem(app)}
                        className="px-3 py-1 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-md text-[10px] transition-colors"
                      >
                        Sign & Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Academic Timetable Sessions */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#4A2C11]">
                <Calendar className="w-5 h-5" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                  Upcoming Scheduled Sessions
                </h3>
              </div>
              <button
                onClick={() => setActiveTab('academic-cbet')}
                className="text-[11px] font-bold text-[#4A2C11] dark:text-amber-400 hover:underline"
              >
                Timetable
              </button>
            </div>

            {timetables.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/40 rounded-lg">
                No timetable sessions scheduled yet.
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                {timetables.slice(0, 3).map((tt) => (
                  <div key={tt.id} className="p-2.5 bg-amber-50 dark:bg-amber-950/40 rounded-lg border border-amber-200 dark:border-amber-800/60">
                    <div className="font-bold text-gray-900 dark:text-slate-100">{tt.courseCode}: {tt.courseTitle}</div>
                    <div className="text-[11px] text-amber-800 dark:text-amber-300">
                      {tt.dayOfWeek} @ {tt.timeSlot} • {tt.venueLab}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
