import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { ExportButtons } from '../common/ExportButtons';
import { QRCodeScannerModal } from '../common/QRCodeScannerModal';
import { QrCode, CheckCircle2, AlertTriangle, UserCheck, Camera, ShieldCheck, Lock } from 'lucide-react';
import { Student } from '../../types';

export const AttendanceModule: React.FC = () => {
  const { attendance, markAttendance, students, activeRole, activeUser } = useApp();

  const isStudent = activeRole === 'Student';
  const myStudent = getActiveStudent(activeUser, students);

  const displayedAttendance = isStudent
    ? attendance.filter(a => a.studentId === myStudent.id || a.regNo === myStudent.regNo || a.studentName === myStudent.fullName)
    : attendance;

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'std-101');
  const [unitCode, setUnitCode] = useState('CFT-601');
  const [unitTitle, setUnitTitle] = useState('Advanced Coffee Processing & Wet Milling');

  const handleCameraScanSuccess = (student: Student, rawText: string) => {
    const newRecord = {
      id: `att-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      regNo: student.regNo,
      unitCode,
      unitTitle,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Present' as const,
      verifiedBy: 'Camera Live QR Scanner' as const
    };

    markAttendance(newRecord);
    alert(`🎉 SCAN SUCCESSFUL!\n\nStudent: ${student.fullName}\nReg No: ${student.regNo}\nCourse/Unit: ${unitCode}\nTime: ${newRecord.time}\n\nStatus: Marked PRESENT in database!`);
  };

  const handleScanSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const newRecord = {
      id: `att-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      regNo: student.regNo,
      unitCode,
      unitTitle,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Present' as const,
      verifiedBy: 'QR Code Terminal' as const
    };

    markAttendance(newRecord);
    alert(`QR Scan Verified! Marked ${student.fullName} PRESENT for ${unitCode} at ${newRecord.time}.`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <QrCode className="w-4 h-4" />
            <span>Digital QR Code & Biometric Attendance Portal</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            {isStudent ? 'My Attendance Record & Biometric Verification' : 'Real-Time Roll Call & Scanner Interface'}
          </h2>
        </div>

        <ExportButtons title="VBIT_Attendance_Records" data={displayedAttendance} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Scanner or Student Attendance Summary */}
        {isStudent ? (
          <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>Student Digital Badge Verified</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Registered Student</span>
                <div className="text-sm font-bold text-white">{myStudent.fullName}</div>
                <div className="text-emerald-400 font-mono font-semibold">{myStudent.regNo}</div>
              </div>

              <div className="p-3 bg-emerald-950/80 border border-emerald-800/80 rounded-xl space-y-1">
                <span className="text-[10px] text-emerald-300 uppercase font-bold">Attendance Eligibility</span>
                <div className="text-lg font-black text-white">96.4% Compliance</div>
                <p className="text-[11px] text-emerald-200">
                  Fully eligible for TVET CBET National Practical & Final Examinations.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
                <Camera className="w-4 h-4 text-amber-400" />
                <span>QR Terminal #01 - Wet Mill Lab</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            {/* Primary Live Camera Scan Button */}
            <div className="p-4 bg-amber-950/40 border border-amber-800/60 rounded-2xl space-y-3">
              <div className="flex items-center space-x-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                <Camera className="w-4 h-4" />
                <span>Hardware / Phone Camera Scanner</span>
              </div>
              <p className="text-[11px] text-amber-100/80 leading-relaxed">
                Scan physical or digital student ID cards using your device camera for instant verification & check-in.
              </p>
              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 border border-amber-400/30"
              >
                <Camera className="w-4 h-4 text-white animate-pulse" />
                <span>Open Live Camera QR Scanner</span>
              </button>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-2 text-[10px] text-slate-500 font-bold uppercase">Or Manual / Dropdown</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            <form onSubmit={handleScanSimulate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Select Student for Testing</label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-semibold"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.fullName} ({s.regNo})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Unit Code</label>
                <input
                  type="text"
                  value={unitCode}
                  onChange={e => setUnitCode(e.target.value)}
                  className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-emerald-400 font-mono font-bold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 font-bold rounded-xl transition-all flex items-center justify-center space-x-2 text-slate-300 text-xs"
              >
                <QrCode className="w-3.5 h-3.5 text-amber-300" />
                <span>Simulate Dropdown Check-In</span>
              </button>
            </form>
          </div>
        )}

        {/* Live Attendance Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isStudent ? 'My Attendance History' : 'Live Attendance Records'} ({displayedAttendance.length})
            </h3>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
              98.2% Avg Class Attendance
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3">Student</th>
                  <th className="p-3">Unit Code</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Method</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {displayedAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400 font-semibold">
                      No attendance records found for this student.
                    </td>
                  </tr>
                ) : (
                  displayedAttendance.map(a => (
                    <tr key={a.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{a.studentName}</td>
                      <td className="p-3 font-mono font-bold text-emerald-800 dark:text-emerald-400">{a.unitCode}</td>
                      <td className="p-3 text-slate-500">{a.time} ({a.date})</td>
                      <td className="p-3 font-semibold text-slate-600 dark:text-slate-400">{a.verifiedBy}</td>
                      <td className="p-3 text-right">
                        <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-900">
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <QRCodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleCameraScanSuccess}
        students={students}
        title="Classroom Attendance Camera QR Scanner"
      />
    </div>
  );
};
