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
  const {
    students,
    activeUser,
    vbitCourses,
    teachers,
    attendance,
    logoutUser,
    markAttendance,
    triggerMpesaPayment,
    confirmSandboxMpesa,
    setActiveTab,
  } = useApp();

  const student = getActiveStudent(activeUser, students);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [checkInFeedback, setCheckInFeedback] = useState<string | null>(null);

  const handleSelfCheckIn = async (scannedStudent: Student) => {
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
      verifiedBy: 'QR Code Scanner' as const,
    };

    await markAttendance(newRecord);
    setCheckInFeedback(`Check-in verified for ${scannedStudent.fullName} (${scannedStudent.regNo}) at ${newRecord.time}.`);
    setTimeout(() => setCheckInFeedback(null), 5000);
  };

  const [phone, setPhone] = useState(student.phone || '');
  const [payAmount, setPayAmount] = useState(student.feeBalance > 0 ? String(student.feeBalance) : '');
  const [payStatus, setPayStatus] = useState<string | null>(null);
  const [pendingCheckoutId, setPendingCheckoutId] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  const handleSTKPush = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);
    setPayStatus('Initiating M-Pesa STK Push on phone...');
    setPendingCheckoutId(null);

    const res = await triggerMpesaPayment(phone, Number(payAmount), student.id, student.regNo);
    setIsPaying(false);
    if (res.success) {
      setPayStatus(res.message || `STK Push sent (${res.checkoutRequestId || res.receipt || 'Pending confirmation'})`);
      if (res.checkoutRequestId) {
        setPendingCheckoutId(res.checkoutRequestId);
      }
    } else {
      setPayStatus(res.message);
    }
  };

  const handleConfirmSandbox = async () => {
    if (!pendingCheckoutId) return;
    setIsPaying(true);
    const res = await confirmSandboxMpesa(pendingCheckoutId, 'success');
    setIsPaying(false);
    setPayStatus(res.message);
    if (res.success) {
      setPendingCheckoutId(null);
    }
  };

  const studentAtt = attendance.filter((a) => a.studentId === student.id || a.regNo === student.regNo);
  const presentSessions = studentAtt.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const attRate =
    studentAtt.length > 0
      ? Math.round((presentSessions / studentAtt.length) * 100)
      : 0;

  // Filter courses strictly assigned to this student
  const filteredAssignedCourses = vbitCourses.filter(
    (c) =>
      (student.assignedCourses && student.assignedCourses.includes(c.title)) ||
      (student.program && c.title.toLowerCase() === student.program.toLowerCase())
  );

  const myCourses = filteredAssignedCourses.map((c) => {
    const assignedLecturer = teachers.find((t) => t.assignedCourses.includes(c.title))?.fullName || 'Unassigned';
    return {
      code: c.code,
      name: c.title,
      credits: c.credits || 4,
      attendance: `${attRate}%`,
      lecturer: assignedLecturer,
    };
  });

  return (
    <div className="space-y-6">
      {checkInFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{checkInFeedback}</span>
          </div>
          <button onClick={() => setCheckInFeedback(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Student Welcome Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-amber-950 to-stone-900 p-6 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-amber-400 text-slate-950 font-bold rounded-full text-[10px] uppercase tracking-wider">
              Student Portal • {student.cbetLevel}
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
              <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">VATC DIGITAL ID</div>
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
          title="Cumulative GPA"
          value={`${student.gpa} / 4.0`}
          subtitle={student.program}
          trend={student.status}
          isPositive={true}
        />

        <StatsCard
          title="Class Attendance"
          value={`${attRate}%`}
          subtitle={`${studentAtt.length} Recorded Sessions`}
          trend={studentAtt.length === 0 ? 'No Roll Calls Yet' : attRate >= 75 ? 'Eligible for TVET Exams' : 'Below 75% Threshold'}
          isPositive={attRate >= 75 || studentAtt.length === 0}
        />

        <StatsCard
          title="Fee Balance"
          value={`KES ${student.feeBalance.toLocaleString()}`}
          subtitle={`Paid KES ${student.paidFees.toLocaleString()}`}
          trend="M-Pesa STK Ready"
          isPositive={student.feeBalance === 0}
        />

        <StatsCard
          title="Practical Sessions"
          value={`${presentSessions} Sessions`}
          subtitle="Verified Attendance & Lab Check-ins"
          trend={`${myCourses.length} Enrolled Units`}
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
              {myCourses.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-gray-200 dark:border-slate-700">
                  No enrolled units assigned to your student record yet. Contact the Academic Registrar.
                </div>
              ) : (
                myCourses.map((c, idx) => (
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
                ))
              )}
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
                  placeholder="e.g. +2547XXXXXXXX"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-slate-300">Amount (KES)</label>
                <input
                  type="number"
                  min={1}
                  value={payAmount}
                  onChange={e => setPayAmount(e.target.value)}
                  placeholder="Enter amount in KES"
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
              <div className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs font-bold text-[#4A2C11] dark:text-amber-300 rounded-lg space-y-2">
                <div>{payStatus}</div>
                {pendingCheckoutId && (
                  <button
                    type="button"
                    onClick={handleConfirmSandbox}
                    disabled={isPaying}
                    className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold"
                  >
                    Simulate Sandbox M-Pesa PIN Confirmation
                  </button>
                )}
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
