import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { StatsCard } from '../common/StatsCard';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  Clock,
  Award,
  CreditCard,
  QrCode,
  Coffee,
  CheckCircle2,
  Download,
  PhoneCall,
  Sparkles,
  FileText,
  LogOut
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { students, activeUser, logoutUser, feeInvoices, triggerMpesaPayment, setActiveTab } = useApp();

  const student = getActiveStudent(activeUser, students);

  const [phone, setPhone] = useState(student.phone || '0722000000');
  const [payAmount, setPayAmount] = useState('5000');
  const [payStatus, setPayStatus] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  const handleSTKPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);
    setPayStatus('Initiating M-Pesa STK Push on phone...');

    const res = await triggerMpesaPayment(phone, Number(payAmount), student.id, student.regNo);
    setIsPaying(false);
    if (res.success) {
      setPayStatus(`Success! Receipt: ${res.receipt}`);
    } else {
      setPayStatus(res.message);
    }
  };

  const myCourses = [
    { code: 'COF-301', name: 'Coffee Processing & Wet Mill Technology', credits: 4, attendance: '96%', lecturer: 'Dr. Evans Mwangi' },
    { code: 'AGB-202', name: 'Agribusiness Financial Accounting & M-Pesa', credits: 3, attendance: '92%', lecturer: 'Prof. Mary Njuguna' },
    { code: 'SCA-101', name: 'SCA Specialty Coffee Sensory & Cupping', credits: 4, attendance: '100%', lecturer: 'Chief Agronomist Kimani' },
    { code: 'CRP-104', name: 'Post-Harvest Losses & Agronomy', credits: 3, attendance: '88%', lecturer: 'Dr. Samuel Otieno' }
  ];

  return (
    <div className="space-y-6">
      {/* Student Welcome Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-emerald-950 to-amber-950 p-6 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-amber-400 text-slate-950 font-bold rounded-full text-[10px] uppercase tracking-wider">
              Student Portal • Year 2 Semester 2
            </span>
            <span className="text-xs text-amber-200">Reg: {student.regNo}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {student.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            {student.program} ({student.cbetLevel}). View your daily timetable, submit CBET assignments, pay fees via M-Pesa, and check SCA coffee cupping practical hours.
          </p>
        </div>

        {/* Digital ID Preview Card & Logout */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-xs space-y-2 shrink-0">
            <div className="flex items-center justify-between border-b border-white/20 pb-1.5 font-bold">
              <span>VBIT DIGITAL STUDENT ID</span>
              <QrCode className="w-4 h-4 text-amber-300" />
            </div>
            <div className="space-y-0.5 text-[11px]">
              <div className="font-bold text-white">{student.fullName}</div>
              <div className="text-amber-300 font-mono">{student.regNo}</div>
              <div className="text-slate-300">{student.cbetLevel}</div>
            </div>
          </div>

          <button
            onClick={logoutUser}
            className="flex items-center space-x-2 px-4 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all shrink-0 cursor-pointer"
            title="Log Out of Account"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Cumulative Distinction"
          value={`${student.gpa} / 4.0`}
          subtitle="Top 5% Merit List"
          trend="Level 6 Distinction"
          isPositive={true}
        />

        <StatsCard
          title="Class Attendance"
          value="96.2%"
          subtitle="Eligible for TVET Exams"
          trend="100% Practical Hours"
          isPositive={true}
        />

        <StatsCard
          title="Fee Balance"
          value={`KES ${student.feeBalance.toLocaleString()}`}
          subtitle={`Paid KES ${student.paidFees.toLocaleString()}`}
          trend="M-Pesa STK Ready"
          isPositive={false}
        />

        <StatsCard
          title="Coffee Lab Hours"
          value="120 / 150 Hrs"
          subtitle="Wet Mill & Cupping Practicals"
          trend="SCA Certified"
          isPositive={true}
        />
      </div>

      {/* Student Portal Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Enrolled Courses & Timetable */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                My Enrolled Units & Attendance ({myCourses.length})
              </h2>
              <button
                onClick={() => setActiveTab('lms')}
                className="text-xs text-[#2E7D32] dark:text-emerald-400 font-bold hover:underline"
              >
                Go to LMS Portal
              </button>
            </div>

            <div className="space-y-3">
              {myCourses.map((c, idx) => (
                <div key={idx} className="p-3.5 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 bg-[#2E7D32] text-white text-[10px] font-bold rounded">
                        {c.code}
                      </span>
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-100">{c.name}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 mt-1">
                      Lecturer: {c.lecturer} • {c.credits} Credits
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 rounded-md font-bold text-xs">
                      {c.attendance} Att.
                    </span>
                    <button
                      onClick={() => setActiveTab('lms')}
                      className="px-3 py-1 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-800 dark:text-slate-200 font-semibold text-xs rounded-md"
                    >
                      View Notes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Express M-Pesa Payment Box */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 text-[#2E7D32]">
              <CreditCard className="w-5 h-5" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                M-Pesa Express Fee Payment
              </h3>
            </div>

            <p className="text-xs text-gray-500">
              Enter your Safaricom M-Pesa phone number to receive an instant STK push prompt on your device.
            </p>

            <form onSubmit={handleSTKPush} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-slate-300">Phone Number (Safaricom)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 font-mono"
                  placeholder="0722000000"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-slate-300">Amount (KES)</label>
                <input
                  type="number"
                  value={payAmount}
                  onChange={e => setPayAmount(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 font-bold text-[#2E7D32]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isPaying}
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors disabled:opacity-50"
              >
                {isPaying ? 'Sending M-Pesa STK Push...' : `Pay KES ${Number(payAmount).toLocaleString()} via M-Pesa`}
              </button>
            </form>

            {payStatus && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-[#2E7D32] dark:text-emerald-300 rounded-lg">
                {payStatus}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
