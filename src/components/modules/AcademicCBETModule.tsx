import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ExportButtons } from '../common/ExportButtons';
import { IntelligentCalendarScheduler } from '../common/IntelligentCalendarScheduler';
import {
  BookOpen,
  Calendar,
  Users,
  GraduationCap,
  Plus,
  CheckCircle2,
  UserCheck,
  FileText,
  DollarSign,
  X,
  Search,
  BookMarked,
  Sparkles,
  ShieldCheck,
  Building2,
  ListChecks,
  AlertCircle,
  Tag,
  Printer,
  Award,
  FileSpreadsheet
} from 'lucide-react';
import { Teacher, VBITCourse } from '../../types';

export const AcademicCBETModule: React.FC = () => {
  const {
    vbitCourses,
    students,
    teachers,
    addTeacher,
    updateTeacherCourses,
    assignStudentCourse,
    addVBITCourse
  } = useApp();

  const [activeTab, setActiveTab] = useState<'courses' | 'teachers' | 'students' | 'calendar' | 'transcripts'>('courses');
  const [courseSearch, setCourseSearch] = useState('');
  const [transcriptStudentId, setTranscriptStudentId] = useState(students[0]?.id || 'std-101');

  // Assign Course Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [selectedCourseTitle, setSelectedCourseTitle] = useState(vbitCourses[0]?.title || '');
  const [assignSuccessMsg, setAssignSuccessMsg] = useState<string | null>(null);

  // Add Teacher Modal State
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherPhone, setNewTeacherPhone] = useState('+254 7');
  const [newTeacherDept, setNewTeacherDept] = useState('Coffee Technology & Agronomy');
  const [newTeacherQual, setNewTeacherQual] = useState('');
  const [newTeacherCourses, setNewTeacherCourses] = useState<string[]>([]);

  // Edit Teacher Courses Modal State
  const [editTeacherModalOpen, setEditTeacherModalOpen] = useState(false);
  const [activeTeacherForEdit, setActiveTeacherForEdit] = useState<Teacher | null>(null);
  const [editCoursesList, setEditCoursesList] = useState<string[]>([]);

  // Add New Course Modal State
  const [newCourseModalOpen, setNewCourseModalOpen] = useState(false);
  const [cCode, setCCode] = useState('');
  const [cTitle, CSetTitle] = useState('');
  const [cDuration, setCDuration] = useState('8 weeks');
  const [cTuition, setCTuition] = useState(50000);
  const [cMaterials, setCMaterials] = useState(10000);
  const [cDesc, setCDesc] = useState('');

  const filteredCourses = vbitCourses.filter(c =>
    c.title.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.code.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.description.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseTitle) return;
    assignStudentCourse(selectedStudentId, selectedCourseTitle);
    setAssignSuccessMsg(`Successfully assigned "${selectedCourseTitle}" to student!`);
    setTimeout(() => {
      setAssignSuccessMsg(null);
      setAssignModalOpen(false);
    }, 1500);
  };

  const handleAddTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName || !newTeacherEmail) return;

    const newTch: Teacher = {
      id: `tch-${Date.now()}`,
      fullName: newTeacherName,
      email: newTeacherEmail,
      phone: newTeacherPhone,
      department: newTeacherDept,
      qualification: newTeacherQual || 'Lecturer / Trainer',
      assignedCourses: newTeacherCourses,
      status: 'Active',
      joinedDate: new Date().toISOString().slice(0, 10)
    };

    addTeacher(newTch);
    setTeacherModalOpen(false);
    setNewTeacherName('');
    setNewTeacherEmail('');
    setNewTeacherCourses([]);
  };

  const handleSaveTeacherCourses = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeacherForEdit) return;
    updateTeacherCourses(activeTeacherForEdit.id, editCoursesList);
    setEditTeacherModalOpen(false);
    setActiveTeacherForEdit(null);
  };

  const toggleCourseSelectionForNewTeacher = (courseTitle: string) => {
    setNewTeacherCourses(prev =>
      prev.includes(courseTitle)
        ? prev.filter(c => c !== courseTitle)
        : [...prev, courseTitle]
    );
  };

  const toggleCourseSelectionForEditTeacher = (courseTitle: string) => {
    setEditCoursesList(prev =>
      prev.includes(courseTitle)
        ? prev.filter(c => c !== courseTitle)
        : [...prev, courseTitle]
    );
  };

  const handleCreateCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode || !cTitle) return;

    const newC: VBITCourse = {
      id: `crs-${Date.now()}`,
      code: cCode,
      title: cTitle,
      duration: cDuration,
      tuitionFee: Number(cTuition),
      materialsFee: Number(cMaterials),
      totalFee: Number(cTuition) + Number(cMaterials),
      description: cDesc || 'Professional VBIT Training Program',
      assignedTeachers: [],
      requirements: ['One ream printing papers', 'One ream full scaps']
    };

    addVBITCourse(newC);
    setNewCourseModalOpen(false);
    setCCode('');
    CSetTitle('');
    setCDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>VBIT Institution Academic & Course Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Official Course Catalog & Teacher Assignment Portal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Assign students 1 course • Assign teachers multiple courses • TVETA Fee Structure Compliant
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setAssignModalOpen(true)}
            className="px-3.5 py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
          >
            <UserCheck className="w-4 h-4" />
            <span>Assign Course to Student</span>
          </button>

          <ExportButtons title="VBIT_Course_Directory" data={vbitCourses} />
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'courses'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BookMarked className="w-4 h-4" />
          <span>Official VBIT Courses ({vbitCourses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('teachers')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'teachers'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Teachers & Multi-Course Assignment ({teachers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'students'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Enrolled Students & Course Badges ({students.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'calendar'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4 text-amber-300" />
          <span>Intelligent Timetable & Lab Slot Finder</span>
        </button>

        <button
          onClick={() => setActiveTab('transcripts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'transcripts'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4 text-emerald-300" />
          <span>CDACC Transcripts & TVET Qualification</span>
        </button>
      </div>

      {/* TAB 4: INTELLIGENT TIMETABLE & CALENDAR */}
      {activeTab === 'calendar' && (
        <IntelligentCalendarScheduler
          vbitCourses={vbitCourses}
          teachers={teachers}
          students={students}
        />
      )}

      {/* TAB 1: COURSES CATALOG */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={courseSearch}
                onChange={e => setCourseSearch(e.target.value)}
                placeholder="Search VBIT courses..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              onClick={() => setNewCourseModalOpen(true)}
              className="w-full sm:w-auto px-3.5 py-2 bg-emerald-100 hover:bg-emerald-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#2E7D32] dark:text-emerald-400 font-bold text-xs rounded-xl transition-colors flex items-center justify-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom VBIT Course</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map(c => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 flex flex-col justify-between hover:border-emerald-500 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-mono font-bold text-[11px] rounded-lg">
                      {c.code}
                    </span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{c.duration}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                    {c.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {/* Fee Breakdown */}
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-1">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Tuition Fee:</span>
                      <span className="font-semibold">KES {c.tuitionFee.toLocaleString()}</span>
                    </div>
                    {c.materialsFee > 0 && (
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Materials & Practical Kit:</span>
                        <span className="font-semibold">KES {c.materialsFee.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700 font-bold text-[#2E7D32] dark:text-emerald-400">
                      <span>Total Fee Structure:</span>
                      <span>KES {c.totalFee.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Assigned Teachers */}
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Assigned Teachers:</span>
                    <div className="flex flex-wrap gap-1">
                      {c.assignedTeachers.length > 0 ? (
                        c.assignedTeachers.map((tch, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded text-[10px] font-semibold"
                          >
                            {tch}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No teacher assigned yet</span>
                      )}
                    </div>
                  </div>

                  {/* Requirements List */}
                  {c.requirements && c.requirements.length > 0 && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Key Requirements:</span>
                      <ul className="list-disc list-inside space-y-0.5 text-[10px]">
                        {c.requirements.map((req, rIdx) => (
                          <li key={rIdx}>{req}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setSelectedCourseTitle(c.title);
                      setAssignModalOpen(true);
                    }}
                    className="w-full py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Assign Student to this Course</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TEACHERS & MULTI-COURSE ASSIGNMENT */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Institutional Trainers & Lecturers
              </h3>
              <p className="text-xs text-slate-500">
                Assign each teacher one or MULTIPLE courses across VBIT departments
              </p>
            </div>

            <button
              onClick={() => setTeacherModalOpen(true)}
              className="px-4 py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Register New Teacher</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teachers.map(t => (
              <div
                key={t.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-800 text-white font-extrabold text-base flex items-center justify-center border border-emerald-900 shadow-xs">
                      {t.fullName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                        {t.fullName}
                      </h4>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                        {t.department}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">{t.email} • {t.phone}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 text-[10px] font-bold rounded-full">
                    {t.status}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-2">
                  <div className="font-semibold text-slate-700 dark:text-slate-300">Qualification:</div>
                  <p className="text-slate-500 text-[11px]">{t.qualification}</p>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase text-slate-500">
                        Assigned Courses ({t.assignedCourses.length}):
                      </span>
                      <button
                        onClick={() => {
                          setActiveTeacherForEdit(t);
                          setEditCoursesList([...t.assignedCourses]);
                          setEditTeacherModalOpen(true);
                        }}
                        className="text-[11px] font-bold text-[#2E7D32] hover:underline"
                      >
                        Manage Assigned Courses
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {t.assignedCourses.length > 0 ? (
                        t.assignedCourses.map((crsName, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 rounded-lg text-xs font-bold flex items-center space-x-1"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>{crsName}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No courses currently assigned</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ENROLLED STUDENTS & COURSE BADGES */}
      {activeTab === 'students' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              Student Course Enrollment Registry
            </h3>
            <button
              onClick={() => setAssignModalOpen(true)}
              className="px-3.5 py-1.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center space-x-1"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Change / Assign Course</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3 rounded-l-xl">Reg No & Name</th>
                  <th className="p-3">Assigned Course</th>
                  <th className="p-3">Level</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3 text-right rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {students.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3">
                      <div className="font-extrabold text-slate-900 dark:text-slate-100">{s.fullName}</div>
                      <div className="font-mono text-[10px] text-slate-400">{s.regNo}</div>
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-bold rounded-lg text-xs border border-emerald-300 dark:border-emerald-800 inline-block">
                        {s.program}
                      </span>
                    </td>
                    <td className="p-3 font-semibold">{s.cbetLevel}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-500">{s.phone}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedStudentId(s.id);
                          setAssignModalOpen(true);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-lg text-[11px] transition-colors"
                      >
                        Re-assign Course
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: CDACC TRANSCRIPTS & TVET QUALIFICATION */}
      {activeTab === 'transcripts' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                  <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>CDACC Official TVET Academic Transcript & Competency Auditor</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Verify TVETA & CDACC unit competencies, practical lab marks, and print official qualification transcripts
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Select Student:</label>
                  <select
                    value={transcriptStudentId}
                    onChange={e => setTranscriptStudentId(e.target.value)}
                    className="p-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-slate-100"
                  >
                    {students.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.regNo}) - {s.program}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Official Transcript</span>
                </button>
              </div>
            </div>

            {/* Selected Student Banner */}
            {(() => {
              const activeStudent = students.find(s => s.id === transcriptStudentId) || students[0];
              if (!activeStudent) return null;

              const units = [
                { code: 'VBIT-CU-01', title: 'Coffee Agronomy & Soil Chemistry', cat: 28, practical: 38, exam: 27, total: 93, status: 'COMPETENT' },
                { code: 'VBIT-CU-02', title: 'Sensory Evaluation & Coffee Cupping', cat: 29, practical: 39, exam: 28, total: 96, status: 'COMPETENT' },
                { code: 'VBIT-CU-03', title: 'Coffee Processing & Dry Milling Machinery', cat: 27, practical: 36, exam: 26, total: 89, status: 'COMPETENT' },
                { code: 'VBIT-CU-04', title: 'Agri-Business & Export Logistics Management', cat: 26, practical: 35, exam: 25, total: 86, status: 'COMPETENT' },
                { code: 'VBIT-BU-01', title: 'Digital Literacy & Farm Accounting Systems', cat: 30, practical: 40, exam: 29, total: 99, status: 'COMPETENT' },
              ];

              return (
                <div className="space-y-6">
                  {/* Summary Metric Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/50">
                      <span className="text-[11px] text-emerald-800 dark:text-emerald-400 font-bold block">Student Name & Reg</span>
                      <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{activeStudent.fullName}</span>
                      <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 block mt-0.5">{activeStudent.regNo}</span>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block">Enrolled TVET Program</span>
                      <span className="text-xs font-extrabold text-[#2E7D32] dark:text-emerald-400 block mt-1">{activeStudent.program}</span>
                      <span className="text-[10px] text-slate-400 block">{activeStudent.cbetLevel}</span>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block">Cumulative Grade Point Average</span>
                      <span className="text-2xl font-black text-slate-900 dark:text-slate-100">3.92 <span className="text-xs text-emerald-600 font-bold">/ 4.00</span></span>
                      <span className="text-[10px] text-emerald-600 font-semibold block">Class Distinction</span>
                    </div>

                    <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/30 flex flex-col justify-between">
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold block">CDACC Overall Competency</span>
                      <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 bg-emerald-200 dark:bg-emerald-900/80 px-2.5 py-1 rounded-lg text-center border border-emerald-400">
                        ✓ FULLY COMPETENT
                      </span>
                      <span className="text-[10px] text-slate-500 mt-1">TVETA Seal Ref: #CDACC-2026-994</span>
                    </div>
                  </div>

                  {/* CBET Skills Competency Matrix Bar */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      CBET Core Unit Competency Mastery Matrix
                    </h4>
                    
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-slate-700 dark:text-slate-300">Practical Coffee Cupping & Lab Testing (40% Weight)</span>
                          <span className="text-emerald-600 font-extrabold">97% Mastery</span>
                        </div>
                        <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: '97%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-slate-700 dark:text-slate-300">Dry Milling Machinery Maintenance & Safety (30% Weight)</span>
                          <span className="text-emerald-600 font-extrabold">91% Mastery</span>
                        </div>
                        <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: '91%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-slate-700 dark:text-slate-300">Agribusiness Accounting & Export Regulations (30% Weight)</span>
                          <span className="text-emerald-600 font-extrabold">88% Mastery</span>
                        </div>
                        <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-600 rounded-full" style={{ width: '88%' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CDACC Official Units Grade Table */}
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold uppercase">
                        <tr>
                          <th className="p-3">Unit Code</th>
                          <th className="p-3">Competency Unit Title</th>
                          <th className="p-3 text-center">CAT (30)</th>
                          <th className="p-3 text-center">Practical (40)</th>
                          <th className="p-3 text-center">Exam (30)</th>
                          <th className="p-3 text-center">Total Score</th>
                          <th className="p-3 text-right">CDACC Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                        {units.map((u, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 font-medium">
                            <td className="p-3 font-mono font-bold text-[#2E7D32] dark:text-emerald-400">{u.code}</td>
                            <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{u.title}</td>
                            <td className="p-3 text-center font-semibold">{u.cat} / 30</td>
                            <td className="p-3 text-center font-semibold">{u.practical} / 40</td>
                            <td className="p-3 text-center font-semibold">{u.exam} / 30</td>
                            <td className="p-3 text-center font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">{u.total}%</td>
                            <td className="p-3 text-right font-black">
                              <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-md border border-emerald-300 text-[10px]">
                                {u.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative">
            <button
              onClick={() => setAssignModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-[#2E7D32]">
              <UserCheck className="w-5 h-5" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Assign Course to Student
              </h3>
            </div>

            {assignSuccessMsg && (
              <div className="p-3 bg-emerald-50 text-[#2E7D32] border border-emerald-200 rounded-xl text-xs font-bold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{assignSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.regNo}) - Current: {s.program}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assign Official VBIT Course (Each student assigned 1 course)
                </label>
                <select
                  value={selectedCourseTitle}
                  onChange={e => setSelectedCourseTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                >
                  {vbitCourses.map(c => (
                    <option key={c.id} value={c.title}>
                      {c.title} ({c.duration} - KES {c.totalFee.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Confirm & Save Course Assignment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD TEACHER MODAL */}
      {teacherModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative my-8">
            <button
              onClick={() => setTeacherModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-[#2E7D32]">
              <GraduationCap className="w-5 h-5" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Register New Trainer / Lecturer
              </h3>
            </div>

            <form onSubmit={handleAddTeacherSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name & Title</label>
                <input
                  type="text"
                  required
                  value={newTeacherName}
                  onChange={e => setNewTeacherName(e.target.value)}
                  placeholder="e.g. Dr. Kelvin Muichu / Q-Grader Mary"
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newTeacherEmail}
                    onChange={e => setNewTeacherEmail(e.target.value)}
                    placeholder="email@vbit.ac.ke"
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                  <input
                    type="text"
                    value={newTeacherPhone}
                    onChange={e => setNewTeacherPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Qualifications</label>
                <input
                  type="text"
                  value={newTeacherQual}
                  onChange={e => setNewTeacherQual(e.target.value)}
                  placeholder="e.g. MSc Agronomy / Certified Master Roaster"
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assign Courses (Select 1 or MULTIPLE courses)
                </label>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl max-h-40 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-slate-700">
                  {vbitCourses.map(c => (
                    <label key={c.id} className="flex items-center space-x-2 text-xs cursor-pointer text-slate-800 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={newTeacherCourses.includes(c.title)}
                        onChange={() => toggleCourseSelectionForNewTeacher(c.title)}
                        className="rounded text-[#2E7D32] focus:ring-[#2E7D32]"
                      />
                      <span className="font-semibold">{c.title}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Register Teacher & Assign Selected Courses
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TEACHER COURSES MODAL */}
      {editTeacherModalOpen && activeTeacherForEdit && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative my-8">
            <button
              onClick={() => setEditTeacherModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-[#2E7D32]">
              <BookOpen className="w-5 h-5" />
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Manage Multi-Course Assignment
                </h3>
                <p className="text-xs text-slate-500">{activeTeacherForEdit.fullName}</p>
              </div>
            </div>

            <form onSubmit={handleSaveTeacherCourses} className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Check all courses that <b>{activeTeacherForEdit.fullName}</b> is qualified to teach. Teachers can be assigned more than 1 course.
              </p>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl max-h-56 overflow-y-auto space-y-2 border border-slate-200 dark:border-slate-700">
                {vbitCourses.map(c => {
                  const isChecked = editCoursesList.includes(c.title);
                  return (
                    <label
                      key={c.id}
                      className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCourseSelectionForEditTeacher(c.title)}
                          className="rounded text-[#2E7D32] focus:ring-[#2E7D32]"
                        />
                        <span className="font-bold text-slate-900 dark:text-slate-100">{c.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{c.code}</span>
                    </label>
                  );
                })}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Save Teacher Course Assignments
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE CUSTOM VBIT COURSE MODAL */}
      {newCourseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative">
            <button
              onClick={() => setNewCourseModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-[#2E7D32]">
              <Plus className="w-5 h-5" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Add New VBIT Course
              </h3>
            </div>

            <form onSubmit={handleCreateCourseSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={cCode}
                    onChange={e => setCCode(e.target.value)}
                    placeholder="e.g. BAR-102"
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Duration</label>
                  <input
                    type="text"
                    required
                    value={cDuration}
                    onChange={e => setCDuration(e.target.value)}
                    placeholder="e.g. 12 weeks / 1 year"
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={cTitle}
                  onChange={e => CSetTitle(e.target.value)}
                  placeholder="e.g. Advanced Cold Brew Crafting"
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Tuition Fee (KES)</label>
                  <input
                    type="number"
                    required
                    value={cTuition}
                    onChange={e => setCTuition(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Materials Fee (KES)</label>
                  <input
                    type="number"
                    required
                    value={cMaterials}
                    onChange={e => setCMaterials(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={cDesc}
                  onChange={e => setCDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Create VBIT Course
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
