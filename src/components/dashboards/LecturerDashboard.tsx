import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatsCard } from '../common/StatsCard';
import { QRCodeScannerModal } from '../common/QRCodeScannerModal';
import {
  BookOpen,
  Users,
  FileCheck,
  Calendar,
  Clock,
  Video,
  PlusCircle,
  MessageSquare,
  Coffee,
  CheckCircle2,
  Sparkles,
  Send,
  Upload,
  Camera
} from 'lucide-react';
import { Student } from '../../types';

export const LecturerDashboard: React.FC = () => {
  const { students, attendance, markAttendance, setActiveTab, addAuditLog } = useApp();

  const [activeUnit, setActiveUnit] = useState('COF-301');
  const [selectedStudentForGrade, setSelectedStudentForGrade] = useState<string | null>(null);
  const [gradeInput, setGradeInput] = useState('85');
  const [gradeSuccess, setGradeSuccess] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleCameraScanSuccess = (student: Student) => {
    const newRecord = {
      id: `att-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      regNo: student.regNo,
      unitCode: activeUnit,
      unitTitle: 'Live Class Roll Call',
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Present' as const,
      verifiedBy: 'Lecturer Camera Scanner' as const
    };

    markAttendance(newRecord);
    alert(`✅ CLASS ROLL CALL SUCCESSFUL!\n\nStudent: ${student.fullName}\nReg No: ${student.regNo}\nUnit: ${activeUnit}\nTime: ${newRecord.time}\n\nStatus: Marked PRESENT in class roll call.`);
  };

  const [todayClasses] = useState([
    { code: 'COF-301', name: 'Coffee Processing & Wet Mill Tech', time: '09:00 AM - 11:30 AM', venue: 'Wet Mill Processing Lab', studentsCount: 42, type: 'Practical Lab' },
    { code: 'AGB-202', name: 'Agribusiness Financial Accounting & M-Pesa', time: '01:00 PM - 03:00 PM', venue: 'Lecture Hall B', studentsCount: 58, type: 'Theory' },
    { code: 'SCA-101', name: 'SCA Sensory Evaluation & Cupping', time: '03:30 PM - 05:00 PM', venue: 'Cupping Laboratory 1', studentsCount: 28, type: 'Specialty Lab' }
  ]);

  const [assignmentsToGrade, setAssignmentsToGrade] = useState([
    { id: 'asg-1', studentName: 'Sarah Ouma', unit: 'COF-301', title: 'Fermentation pH & Brix Curve Report', status: 'Pending Grade', score: '78' },
    { id: 'asg-2', studentName: 'John Mutua', unit: 'SCA-101', title: 'Cupping Form Evaluation & Fragrance Scores', status: 'Pending Grade', score: '88' },
    { id: 'asg-3', studentName: 'Emily Wambui', unit: 'AGB-202', title: 'Smallholder Coffee Cooperative Cashflow', status: 'Pending Grade', score: '82' }
  ]);

  const handleGradeSubmit = (id: string) => {
    setAssignmentsToGrade(prev => prev.filter(a => a.id !== id));
    setGradeSuccess(true);
    addAuditLog(`Lecturer Graded Assignment ${id}`, 'LMS Trainer Engine');
    setTimeout(() => setGradeSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* LMS Lecturer Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-amber-950 to-stone-900 p-6 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-amber-500 text-white font-bold rounded-full text-[10px] uppercase tracking-wider">
              LMS Trainer Portal
            </span>
            <span className="text-xs text-amber-200">Senior Lecturer: Dr. Evans Mwangi</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Academic & Practicals Learning Management System
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Manage CBET unit notes, record biometric/QR attendance, grade Coffee Technology assignments, and conduct SCA sensory cupping lab sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded-lg shadow-md transition-colors border border-amber-300"
          >
            <Camera className="w-4 h-4 text-slate-950 animate-pulse" />
            <span>Scan Class Roll Call</span>
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className="flex items-center space-x-2 px-4 py-2 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Biometric Attendance</span>
          </button>
          <button
            onClick={() => setActiveTab('lms')}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
          >
            <Upload className="w-4 h-4 text-amber-400" />
            <span>Upload Notes / Quiz</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Units Teaching"
          value="4 Units"
          subtitle="Coffee Processing, Agribusiness, SCA"
          trend="128 Lecture Hrs"
          isPositive={true}
        />

        <StatsCard
          title="Assigned Students"
          value={students.length.toString()}
          subtitle="Across Diploma & Craft Certificate"
          trend="94% Attendance"
          isPositive={true}
        />

        <StatsCard
          title="Assignments Pending"
          value={`${assignmentsToGrade.length} Papers`}
          subtitle="Requires Evaluation & Feeback"
          trend="Grade Deadline: Fri"
          isPositive={false}
        />

        <StatsCard
          title="Practical Sessions"
          value="28 Labs Done"
          subtitle="Coffee Wet Mill & Nursery Practicals"
          trend="100% Safety Passed"
          isPositive={true}
        />
      </div>

      {/* Main LMS Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Timetable & Classes */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-[#4A2C11] dark:text-amber-400" />
                <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  Today's Teaching Schedule & Practicals
                </h2>
              </div>
              <span className="text-xs font-semibold text-gray-500">Wednesday, July 22</span>
            </div>

            <div className="space-y-3">
              {todayClasses.map((cls, idx) => (
                <div key={idx} className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 bg-[#4A2C11] text-white text-[10px] font-bold rounded">
                        {cls.code}
                      </span>
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-100">{cls.name}</span>
                    </div>
                    <div className="text-xs text-gray-500 flex items-center space-x-3">
                      <span>⏰ {cls.time}</span>
                      <span>📍 {cls.venue}</span>
                      <span>👥 {cls.studentsCount} Students</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => setActiveTab('attendance')}
                      className="px-3 py-1.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold text-xs rounded-lg transition-colors"
                    >
                      Take Roll Call
                    </button>
                    <button
                      onClick={() => setActiveTab('lms')}
                      className="px-3 py-1.5 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-800 dark:text-slate-200 font-semibold text-xs rounded-lg transition-colors"
                    >
                      Open Unit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lecturer Quick Course Notes Upload */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
              Recent Course Material & Practical Handouts
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800/80 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-900 dark:text-slate-100">SCA Cupping Scorecard Standard</div>
                  <div className="text-[10px] text-amber-800 dark:text-amber-300">PDF • 2.4 MB • COF-301</div>
                </div>
                <BookOpen className="w-5 h-5 text-[#4A2C11]" />
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800/80 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-900 dark:text-slate-100">Coffee Nursery Soil pH Guide</div>
                  <div className="text-[10px] text-amber-800 dark:text-amber-300">PPTX • 5.1 MB • AGB-202</div>
                </div>
                <Coffee className="w-5 h-5 text-[#D4AF37]" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Assignments Grading Queue */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                Pending Assignment Submissions
              </h3>
              {gradeSuccess && (
                <span className="text-xs text-[#4A2C11] dark:text-amber-400 font-bold">Grade Saved!</span>
              )}
            </div>

            <div className="space-y-3">
              {assignmentsToGrade.map(asg => (
                <div key={asg.id} className="p-3.5 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-gray-900 dark:text-slate-100">{asg.studentName}</span>
                    <span className="px-1.5 py-0.5 bg-amber-100 text-[#4A2C11] rounded text-[10px]">{asg.unit}</span>
                  </div>
                  <div className="text-xs text-gray-600 dark:text-slate-400">{asg.title}</div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-slate-700">
                    <span className="text-[11px] font-bold text-gray-500">Score: {asg.score}%</span>
                    <button
                      onClick={() => handleGradeSubmit(asg.id)}
                      className="px-3 py-1 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-md text-[10px] transition-colors"
                    >
                      Approve & Post Grade
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <QRCodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleCameraScanSuccess}
        students={students}
        title="Classroom Roll Call Camera Scanner"
      />
    </div>
  );
};
