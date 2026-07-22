import React from 'react';
import { useApp } from '../../context/AppContext';
import { StatsCard } from '../common/StatsCard';
import { ExportButtons } from '../common/ExportButtons';
import {
  Coffee,
  CreditCard,
  Sparkles,
  ArrowUpRight,
  MoreVertical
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
  const { students, nurseryBatches, transactions, setActiveTab, setIsCommandPaletteOpen } = useApp();

  const totalStudents = students.length;
  const totalFeesCollected = transactions.reduce((acc, t) => acc + t.amount, 0);

  // Chart Data
  const enrollmentByLevelData = [
    { name: 'Level 4 (Artisan)', count: 240, color: '#2E7D32' },
    { name: 'Level 5 (Craft)', count: 480, color: '#6F4E37' },
    { name: 'Level 6 (Diploma)', count: 720, color: '#D4AF37' }
  ];

  const monthlyRevenueData = [
    { month: 'Jan', revenue: 1250000 },
    { month: 'Feb', revenue: 1890000 },
    { month: 'Mar', revenue: 2100000 },
    { month: 'Apr', revenue: 1950000 },
    { month: 'May', revenue: 2840000 },
    { month: 'Jun', revenue: 3200000 },
    { month: 'Jul', revenue: 3850000 }
  ];

  const admissionsWorkflow = [
    { name: 'Sarah Ouma', program: 'Level 6 Agribusiness', status: 'Verification', statusBg: 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300', docs: [true, true, false], initials: 'SO', avatarBg: 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300' },
    { name: 'John Mutua', program: 'Coffee Technology', status: 'Enrolled', statusBg: 'bg-green-100 text-green-700 dark:bg-green-950/80 dark:text-green-300', docs: [true, true, true], initials: 'JM', avatarBg: 'bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-300' },
    { name: 'Emily Wambui', program: 'Animal Production', status: 'Interviewed', statusBg: 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300', docs: [true, false, false], initials: 'EW', avatarBg: 'bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-300' }
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 shrink-0">
        <StatsCard
          title="Total Students"
          value={totalStudents.toLocaleString()}
          trend="+12%"
          isPositive={true}
        />

        <StatsCard
          title="Fee Collection"
          value={`KSh ${(totalFeesCollected / 1000000).toFixed(1)}M`}
          trend="82% Target"
          isPositive={true}
        />

        <StatsCard
          title="Agri-Output (MT)"
          value="4.85"
          trend="Harvest Season"
          isPositive={true}
        />

        <StatsCard
          title="Active Courses"
          value="32"
          trend="TVET L4-L6"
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
                View All Applications
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-slate-800/60 text-[10px] text-gray-400 dark:text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3">Student Name</th>
                    <th className="px-6 py-3">Program</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Documents</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-gray-100 dark:divide-slate-800 text-gray-700 dark:text-slate-300">
                  {admissionsWorkflow.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full ${item.avatarBg} flex items-center justify-center text-[10px] font-bold shrink-0`}>
                            {item.initials}
                          </div>
                          <span className="font-semibold text-gray-900 dark:text-slate-100">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-slate-400 text-xs">{item.program}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.statusBg}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-1">
                          {item.docs.map((docReady, dIdx) => (
                            <div
                              key={dIdx}
                              className={`w-2 h-2 rounded-full ${docReady ? 'bg-green-500' : 'bg-gray-200 dark:bg-slate-700'}`}
                            ></div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200">
                          <MoreVertical className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-slate-100">
                  Fee Collection & M-Pesa Revenue Stream
                </h3>
                <p className="text-[11px] text-gray-400 dark:text-slate-500">Real-time STK push transaction log</p>
              </div>
              <ExportButtons title="Revenue_Report" data={monthlyRevenueData} />
            </div>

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
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} tickFormatter={(val) => `${val / 1000000}M`} />
                  <Tooltip formatter={(value: any) => [`KES ${Number(value).toLocaleString()}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#2E7D32" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Coffee Lab Status & Agri-Forecast AI Banner */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
            <h2 className="font-bold text-gray-800 dark:text-slate-100 flex items-center">
              <Coffee className="w-5 h-5 text-[#6F4E37] mr-2 shrink-0" />
              Coffee Lab Status
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900 dark:text-slate-100">Roasting Batch #104</span>
                  <span className="text-[10px] text-gray-500 uppercase">Kenya AA Premium</span>
                </div>
                <span className="text-xs font-bold text-[#D4AF37]">75% Complete</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900 dark:text-slate-100">Wet Mill Intake</span>
                  <span className="text-[10px] text-gray-500 uppercase">Daily Yield Report</span>
                </div>
                <span className="text-xs font-bold text-green-600 dark:text-green-400">Stabilizing</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900 dark:text-slate-100">Grading Lab</span>
                  <span className="text-[10px] text-gray-500 uppercase">Cupping Session C</span>
                </div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Scheduled</span>
              </div>
            </div>
          </div>

          <div className="bg-[#2E7D32] rounded-xl shadow-lg p-5 text-white flex flex-col justify-between flex-1 min-h-[220px]">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-lg leading-tight">Agri-Forecast AI</h3>
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <p className="text-sm opacity-90 mb-4">
                Predicted yield for the upcoming quarter is up 15%. Recommend scaling Wet Mill capacity for peak harvest.
              </p>
            </div>
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full bg-white text-[#2E7D32] py-2.5 rounded-lg text-sm font-bold shadow-xs hover:bg-gray-50 transition-colors"
            >
              Generate Full Report
            </button>
          </div>

          {/* Donut Chart CBET Levels */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-gray-800 dark:text-slate-100 mb-1">
              Enrollment by CBET Level
            </h3>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 mb-2">Level 4, 5 & 6 distribution</p>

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

