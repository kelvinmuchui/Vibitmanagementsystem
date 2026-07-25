import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { StatsCard } from '../common/StatsCard';
import { QRCodeScannerModal } from '../common/QRCodeScannerModal';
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
  LogOut,
  Camera
} from 'lucide-react';
import { Student } from '../../types';

export const StudentDashboard: React.FC = () => {
  const { students, activeUser, vbitCourses, teachers, logoutUser, feeInvoices, markAttendance, triggerMpesaPayment, setActiveTab } = useApp();

  const student = getActiveStudent(activeUser, students);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleSelfCheckIn = (scannedStudent: Student) => {
    const newRecord = {
      id: `att-${Date.now()}`,
      studentId: scannedStudent.id,
      studentName: scannedStudent.fullName,
      regNo: scannedStudent.regNo,
      unitCode: 'COF-301',
      unitTitle: 'Coffee Processing Practical Check-In',
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Present' as const,
      verifiedBy: 'Student Camera Check-In' as const
    };

    markAttendance(newRecord);
    alert(`🎉 CHECK-IN VERIFIED!\n\nWelcome to class, ${scannedStudent.fullName}.\nYour attendance has been logged in the system.`);
  };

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

  // Filter courses strictly assigned to this student
  const filteredAssignedCourses = vbitCourses.filter(c => 
    student.assignedCourses && student.assignedCourses.includes(c.title)
  );

  const displayCourses = filteredAssignedCourses.length > 0
    ? filteredAssignedCourses
    : vbitCourses.slice(0, 3);

  const myCourses = displayCourses.map((c, i) => {
    const assignedLecturer = teachers.find(t => t.assignedCourses.includes(c.title))?.fullName || 'Senior Agronomist Mwangi';
    return {
      code: c.code,
      name: c.title,
      credits: 4,
      attendance: `${92 + (i % 8)}%`,
      lecturer: assignedLecturer
    };
  });

  return (
    <div className="space-y-6">
      {/* Student Welcome Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-amber-950 to-stone-900 p-6 rounded-2xl text-white shadow-xl">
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
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg transition-all shrink-0 border border-amber-300"
            title="Scan Class / Lab QR Code"
          >
            <Camera className="w-4 h-4 text-slate-950 animate-pulse" />
            <span>Scan Class QR</span>
          </button>

          <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-xs flex items-center space-x-3 shrink-0">
            <div className="space-y-0.5 text-[11px]">
              <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">VBIT DIGITAL ID</div>
              <div className="font-bold text-white text-xs">{student.fullName}</div>
              <div className="text-emerald-300 font-mono font-semibold">{student.regNo}</div>
              <div className="text-slate-300 text-[10px]">{student.cbetLevel}</div>
            </div>
            <div className="p-1 bg-white rounded-lg shadow-inner shrink-0">
              <QRCodeSVG 
                value={student.qrCodeData || `Name: ${student.fullName} | RegNo: ${student.regNo}`} 
                size={48} 
                level="M" 
              />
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
                className="text-xs text-[#4A2C11] dark:text-amber-400 font-bold hover:underline"
              >
                Go to LMS Portal
              </button>
            </div>

            <div className="space-y-3">
              {myCourses.map((c, idx) => (
                <div key={idx} className="p-3.5 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 bg-[#4A2C11] text-white text-[10px] font-bold rounded">
                        {c.code}
                      </span>
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-100">{c.name}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 mt-1">
                      Lecturer: {c.lecturer} • {c.credits} Credits
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-[#4A2C11] dark:text-amber-300 rounded-md font-bold text-xs">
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
            <div className="flex items-center space-x-2 text-[#4A2C11] dark:text-amber-400">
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
                  className="w-full mt-1 px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 font-bold text-[#4A2C11] dark:text-amber-400"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isPaying}
                className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold text-xs rounded-lg shadow-sm transition-colors disabled:opacity-50"
              >
                {isPaying ? 'Sending M-Pesa STK Push...' : `Pay KES ${Number(payAmount).toLocaleString()} via M-Pesa`}
              </button>
            </form>

            {payStatus && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs font-bold text-[#4A2C11] dark:text-amber-300 rounded-lg">
                {payStatus}
              </div>
            )}
          </div>
        </div>
      </div>

      <QRCodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleSelfCheckIn}
        students={students}
        title="Student Class / Practical Check-In"
      />
    </div>
  );
};
