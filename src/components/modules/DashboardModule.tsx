import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StatsCard } from '../common/StatsCard';
import { ExportButtons } from '../common/ExportButtons';
import {
  Coffee,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

export const DashboardModule: React.FC = () => {
  const {
    students,
    admissions,
    vbitCourses,
    nurseryBatches,
    cuppingRecords,
    agriFarmRecords,
    transactions,
    financeOverview,
    setActiveTab,
    setIsCommandPaletteOpen
  } = useApp();

  const totalStudents = students.length;
  const completedTxns = transactions.filter((t) => t.status === 'Completed');
  const totalFeesCollected =
    financeOverview?.incomeStatement?.totalRevenue ??
    completedTxns.reduce((acc, t) => acc + Number(t.amount || 0), 0);

  const totalBilledFees = students.reduce((acc, s) => acc + (Number(s.totalFees) || 0), 0);
  const totalPaidFees = students.reduce((acc, s) => acc + (Number(s.paidFees) || 0), 0);
  const collectionPct = totalBilledFees > 0 ? Math.round((totalPaidFees / totalBilledFees) * 100) : 0;

  const totalFarmYieldKg = agriFarmRecords.reduce((acc, f) => acc + (Number(f.estimatedYieldKg) || 0), 0);
  const totalYieldMt = (totalFarmYieldKg / 1000).toFixed(2);

  // Live CBET Level distribution from enrolled students
  const enrollmentByLevelData = useMemo(() => {
    const l4 = students.filter((s) => String(s.cbetLevel || '').includes('Level 4')).length;
    const l5 = students.filter((s) => String(s.cbetLevel || '').includes('Level 5')).length;
    const l6 = students.filter((s) => String(s.cbetLevel || '').includes('Level 6')).length;
    const other = Math.max(0, students.length - l4 - l5 - l6);
    const base = [
      { name: 'Level 4 (Artisan)', count: l4, color: '#2E7D32' },
      { name: 'Level 5 (Craft)', count: l5, color: '#6F4E37' },
      { name: 'Level 6 (Diploma)', count: l6, color: '#D4AF37' }
    ];
    if (other > 0) base.push({ name: 'Other Levels', count: other, color: '#3b82f6' });
    return base;
  }, [students]);

  // Live revenue trajectory from financeOverview or completed transactions
  const monthlyRevenueData = useMemo(() => {
    if (financeOverview?.monthlyData && financeOverview.monthlyData.length > 0) {
      return financeOverview.monthlyData.map((m: any) => ({
        month: m.month || m.label,
        revenue: Number(m.revenue ?? m.inflows ?? 0),
      }));
    }
    const grouped = new Map<string, number>();
    completedTxns.forEach((t) => {
      const monthKey = (t.date || '').slice(0, 7) || 'Current';
      grouped.set(monthKey, (grouped.get(monthKey) || 0) + Number(t.amount || 0));
    });
    return Array.from(grouped.entries()).map(([month, revenue]) => ({ month, revenue }));
  }, [financeOverview, completedTxns]);

  const recentAdmissions = admissions.slice(0, 5);

  const avgSca =
    cuppingRecords.length > 0
      ? (cuppingRecords.reduce((acc, r) => acc + Number(r.scaTotalScore || 0), 0) / cuppingRecords.length).toFixed(1)
      : null;

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 shrink-0">
        <StatsCard
          title="Total Students"
          value={totalStudents.toLocaleString()}
          trend={`${admissions.filter((a) => a.status === 'Submitted' || a.status === 'Under Review').length} Pending Apps`}
          isPositive={true}
        />

        <StatsCard
          title="Revenue Posted"
          value={`KES ${totalFeesCollected.toLocaleString()}`}
          trend={`${collectionPct}% Fees Cleared`}
          isPositive={true}
        />

        <StatsCard
          title="Agri-Output (MT)"
          value={totalYieldMt}
          trend={`${agriFarmRecords.length} Demo Plots`}
          isPositive={true}
        />

        <StatsCard
          title="Active Courses"
          value={String(vbitCourses.length)}
          trend="VATC Catalog"
          isPositive={true}
        />
      </div>

      {/* Main Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Admissions Workflow */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col flex-1">
            <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-bold text-gray-800 dark:text-slate-100">Recent Admissions Workflow</h2>
              <button
                onClick={() => setActiveTab('admissions')}
                className="text-xs text-[#2E7D32] dark:text-emerald-400 font-bold hover:underline"
              >
                View All Applications ({admissions.length})
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-slate-800/60 text-[10px] text-gray-400 dark:text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3">Applicant Name</th>
                    <th className="px-6 py-3">Program</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">KCSE / Level</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-gray-100 dark:divide-slate-800 text-gray-700 dark:text-slate-300">
                  {recentAdmissions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-xs text-gray-500 dark:text-slate-400">
                        No admission applications recorded in the database yet. Submit an application from the Admissions module.
                      </td>
                    </tr>
                  ) : (
                    recentAdmissions.map((item) => {
                      const initials = (item.applicantName || 'AP')
                        .split(' ')
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((w) => w[0].toUpperCase())
                        .join('');
                      const statusBg =
                        item.status === 'Approved'
                          ? 'bg-green-100 text-green-700 dark:bg-green-950/80 dark:text-green-300'
                          : item.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300';
                      return (
                        <tr key={item.id} className="hover:bg-gray-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center text-[10px] font-bold shrink-0">
                                {initials}
                              </div>
                              <span className="font-semibold text-gray-900 dark:text-slate-100">{item.applicantName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-slate-400 text-xs">{item.appliedProgram}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${statusBg}`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-500">
                            {item.kcseGrade || 'N/A'} • {item.cbetLevel}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => setActiveTab('admissions')}
                              className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400 hover:underline inline-flex items-center space-x-1"
                            >
                              <span>Open</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-slate-100">
                  Fee Collection & Posted Revenue Stream
                </h3>
                <p className="text-[11px] text-gray-400 dark:text-slate-500">
                  Derived directly from General Ledger & completed payment receipts
                </p>
              </div>
              <ExportButtons title="Revenue_Report" data={monthlyRevenueData} />
            </div>

            {monthlyRevenueData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-xs text-gray-500 dark:text-slate-400 border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
                No revenue transactions posted yet. Post a fee payment or journal entry in Finance to see live cashflow trends.
              </div>
            ) : (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyRevenueData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#2E7D32" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value: any) => [`KES ${Number(value).toLocaleString()}`, 'Revenue']} />
                    <Area type="monotone" dataKey="revenue" stroke="#2E7D32" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Right: Coffee Lab Status & Agri-Forecast AI Banner */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-800 dark:text-slate-100 flex items-center">
                <Coffee className="w-5 h-5 text-[#6F4E37] mr-2 shrink-0" />
                Coffee Lab & Nursery Status
              </h2>
              <button
                onClick={() => setActiveTab('coffee-agri')}
                className="text-xs font-bold text-[#6F4E37] dark:text-amber-400 hover:underline"
              >
                Open Lab
              </button>
            </div>
            <div className="space-y-3">
              {cuppingRecords.length === 0 && nurseryBatches.length === 0 ? (
                <div className="p-4 text-center text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                  No cupping lots or nursery batches logged yet.
                </div>
              ) : (
                <>
                  {cuppingRecords.slice(0, 2).map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-900 dark:text-slate-100">{c.lotNumber}</span>
                        <span className="text-[10px] text-gray-500 uppercase">{c.parchmentGrade} • {c.farmBlock}</span>
                      </div>
                      <span className="text-xs font-bold text-[#D4AF37]">SCA {c.scaTotalScore}</span>
                    </div>
                  ))}
                  {nurseryBatches.slice(0, 2).map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-900 dark:text-slate-100">{b.batchCode} ({b.variety})</span>
                        <span className="text-[10px] text-gray-500 uppercase">{b.pottedCount.toLocaleString()} Seedlings</span>
                      </div>
                      <span className="text-xs font-bold text-green-600 dark:text-green-400">{b.status}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="bg-[#2E7D32] rounded-xl shadow-lg p-5 text-white flex flex-col justify-between flex-1 min-h-[200px]">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-lg leading-tight">Agri-Forecast AI</h3>
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <p className="text-sm opacity-90 mb-4">
                {cuppingRecords.length > 0 || agriFarmRecords.length > 0
                  ? `Tracking ${agriFarmRecords.length} farm plots (${totalYieldMt} MT est. yield) and ${cuppingRecords.length} cupping lots${avgSca ? ` averaging ${avgSca} SCA points` : ''}.`
                  : 'Open the AI Intelligence Hub to analyze live crop plots, cupping scorecards, and trainee retention metrics.'}
              </p>
            </div>
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full bg-white text-[#2E7D32] py-2.5 rounded-lg text-sm font-bold shadow-xs hover:bg-gray-50 transition-colors"
            >
              Open AI Intelligence Hub
            </button>
          </div>

          {/* Donut Chart CBET Levels */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-gray-800 dark:text-slate-100 mb-1">
              Enrollment by CBET Level
            </h3>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 mb-2">Live distribution across registered trainees</p>

            {totalStudents === 0 ? (
              <div className="h-40 flex items-center justify-center text-xs text-gray-500 dark:text-slate-400 border border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
                No students registered yet.
              </div>
            ) : (
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={enrollmentByLevelData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={60}
                      paddingAngle={4}
                      dataKey="count"
                    >
                      {enrollmentByLevelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [value, 'Students']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="space-y-1.5 mt-2">
              {enrollmentByLevelData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                    <span className="text-gray-600 dark:text-slate-300 font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-gray-900 dark:text-slate-100">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

