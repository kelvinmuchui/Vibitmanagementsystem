import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import { StatsCard } from '../common/StatsCard';
import { QRCodeScannerModal } from '../common/QRCodeScannerModal';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Upload,
  Camera
} from 'lucide-react';
import { Student } from '../../types';

interface TimetableRecord {
  id: string;
  courseCode: string;
  courseTitle: string;
  lecturerName: string;
  venueLab: string;
  dayOfWeek: string;
  timeSlot: string;
  status?: string;
}

export const LecturerDashboard: React.FC = () => {
  const {
    students,
    attendance,
    vbitCourses,
    courseNotes,
    courseAssessments,
    examResults,
    activeUser,
    markAttendance,
    setActiveTab,
  } = useApp();

  const [activeUnit] = useState(vbitCourses[0]?.code || 'GENERAL');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [rollCallFeedback, setRollCallFeedback] = useState<string | null>(null);
  const [timetables, setTimetables] = useState<TimetableRecord[]>([]);

  useEffect(() => {
    apiFetch('/api/academics/timetables')
      .then((res) => {
        if (res.success && Array.isArray(res.timetables)) {
          setTimetables(res.timetables);
        }
      })
      .catch(() => {
        // leave empty if unauthenticated or unavailable
      });
  }, []);

  const handleCameraScanSuccess = async (student: Student) => {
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
      verifiedBy: 'QR Code Scanner' as const,
    };

    await markAttendance(newRecord);
    setRollCallFeedback(`Marked PRESENT: ${student.fullName} (${student.regNo}) for ${activeUnit} at ${newRecord.time}.`);
    setTimeout(() => setRollCallFeedback(null), 5000);
  };

  const todayName = new Date().toLocaleDateString('en-KE', { weekday: 'long' });
  const todayLabel = new Date().toLocaleDateString('en-KE', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const todayTimetables = timetables.filter((t) => t.dayOfWeek === todayName);
  const displayedClasses = todayTimetables.length > 0 ? todayTimetables : timetables.slice(0, 5);

  const attPresent = attendance.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const overallAttPct = attendance.length > 0 ? `${Math.round((attPresent / attendance.length) * 100)}%` : '0%';

  return (
    <div className="space-y-6">
      {rollCallFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{rollCallFeedback}</span>
          </div>
          <button onClick={() => setRollCallFeedback(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* LMS Lecturer Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-amber-950 to-stone-900 p-6 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-amber-500 text-white font-bold rounded-full text-[10px] uppercase tracking-wider">
              LMS Trainer Portal
            </span>
            <span className="text-xs text-amber-200">{activeUser.role}: {activeUser.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Academic & Practicals Learning Management System
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Manage CBET unit notes, record biometric/QR attendance, grade Coffee Technology assessments, and conduct SCA sensory cupping lab sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded-lg shadow-md transition-colors border border-amber-300"
          >
            <Camera className="w-4 h-4 text-slate-950" />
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
          title="Active Courses"
          value={`${vbitCourses.length} Courses`}
          subtitle="Coffee Processing, Agribusiness, SCA"
          trend="CBET Catalog"
          isPositive={true}
        />

        <StatsCard
          title="Enrolled Trainees"
          value={students.length.toString()}
          subtitle="Active Database Students"
          trend={`${overallAttPct} Attendance`}
          isPositive={true}
        />

        <StatsCard
          title="Published Assessments"
          value={`${courseAssessments.length} Active`}
          subtitle={`${examResults.length} Graded Exam Results`}
          trend="LMS & Exams"
          isPositive={true}
        />

        <StatsCard
          title="Published Course Notes"
          value={`${courseNotes.length} Files`}
          subtitle="LMS Resources & Handouts"
          trend={`${attendance.length} Roll Calls`}
          isPositive={true}
        />
      </div>

      {/* Main LMS Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scheduled Timetable Classes */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-[#4A2C11] dark:text-amber-400" />
                <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  {todayTimetables.length > 0 ? "Today's Scheduled Classes" : 'Scheduled Timetable Sessions'}
                </h2>
              </div>
              <span className="text-xs font-semibold text-gray-500">{todayLabel}</span>
            </div>

            <div className="space-y-3">
              {displayedClasses.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-gray-200 dark:border-slate-700 space-y-2">
                  <p>No timetable sessions scheduled in the database yet.</p>
                  <button
                    onClick={() => setActiveTab('academic-cbet')}
                    className="px-3 py-1.5 bg-[#4A2C11] text-white font-bold rounded-lg text-xs"
                  >
                    Open Timetable Scheduler
                  </button>
                </div>
              ) : (
                displayedClasses.map((cls) => (
                  <div key={cls.id} className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 bg-[#4A2C11] text-white text-[10px] font-bold rounded">
                          {cls.courseCode}
                        </span>
                        <span className="text-xs font-bold text-gray-900 dark:text-slate-100">{cls.courseTitle}</span>
                      </div>
                      <div className="text-xs text-gray-500 flex flex-wrap items-center gap-3">
                        <span>{cls.dayOfWeek} • {cls.timeSlot}</span>
                        <span>Venue: {cls.venueLab}</span>
                        <span>Trainer: {cls.lecturerName}</span>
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
                ))
              )}
            </div>
          </div>

          {/* Live Uploaded Course Materials */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                Published Course Material & Practical Handouts
              </h3>
              <button
                onClick={() => setActiveTab('lms')}
                className="text-xs font-bold text-[#4A2C11] dark:text-amber-400 hover:underline"
              >
                Manage in LMS
              </button>
            </div>

            {courseNotes.length === 0 ? (
              <div className="p-5 text-center text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-gray-200 dark:border-slate-700">
                No course notes uploaded yet. Upload notes or practical handouts in the LMS Portal.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {courseNotes.slice(0, 4).map((note) => (
                  <div key={note.id} className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800/80 flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-gray-900 dark:text-slate-100 truncate">{note.title}</div>
                      <div className="text-[10px] text-amber-800 dark:text-amber-300 truncate">
                        {note.fileType} • {note.courseTitle} • {note.module}
                      </div>
                    </div>
                    <BookOpen className="w-5 h-5 text-[#4A2C11] dark:text-amber-400 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Active LMS Assessments & Exam Portal Link */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                LMS Assessments & CATs ({courseAssessments.length})
              </h3>
              <button
                onClick={() => setActiveTab('examinations')}
                className="text-xs text-[#4A2C11] dark:text-amber-400 font-bold hover:underline"
              >
                Enter Grades
              </button>
            </div>

            {courseAssessments.length === 0 ? (
              <div className="p-5 text-center text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-gray-200 dark:border-slate-700 space-y-2">
                <p>No CATs, quizzes, or practical assessments published yet.</p>
                <button
                  onClick={() => setActiveTab('lms')}
                  className="px-3 py-1.5 bg-[#4A2C11] text-white font-bold rounded-lg text-xs"
                >
                  Create Assessment
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {courseAssessments.slice(0, 5).map((asm) => (
                  <div key={asm.id} className="p-3.5 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-gray-900 dark:text-slate-100 truncate">{asm.title}</span>
                      <span className="px-1.5 py-0.5 bg-amber-100 text-[#4A2C11] rounded text-[10px] shrink-0">{asm.type}</span>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-slate-400 truncate">{asm.courseTitle}</div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-slate-700">
                      <span className="text-[11px] font-bold text-gray-500">Max: {asm.totalScore} • Due {asm.dueDate}</span>
                      <button
                        onClick={() => setActiveTab('examinations')}
                        className="px-3 py-1 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-md text-[10px] transition-colors"
                      >
                        Record Marks
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
