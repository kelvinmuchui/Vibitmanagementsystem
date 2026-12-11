import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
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
  X,
  Search,
  BookMarked,
  AlertTriangle,
  Printer,
  Award,
  Sliders,
  Edit3,
  Trash2
} from 'lucide-react';
import { Teacher, VBITCourse } from '../../types';

interface CbetUnit {
  id: string;
  unitCode: string;
  title: string;
  courseCode: string;
  cbetLevel: string;
  creditHours: number;
  catMax: number;
  practicalMax: number;
  examMax: number;
  passThreshold: number;
}

export const AcademicCBETModule: React.FC = () => {
  const {
    vbitCourses,
    students,
    teachers,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    updateTeacherCourses,
    assignStudentCourse,
    addVBITCourse,
    updateVBITCourse,
    deleteVBITCourse,
    hasPermission
  } = useApp();

  const canEdit = hasPermission('academic-cbet', 'canEdit');
  const canDelete = hasPermission('academic-cbet', 'canDelete');

  const [activeTab, setActiveTab] = useState<'courses' | 'units' | 'teachers' | 'students' | 'calendar' | 'transcripts'>('courses');
  const [courseSearch, setCourseSearch] = useState('');
  const [transcriptStudentId, setTranscriptStudentId] = useState(students[0]?.id || '');
  const [transcriptData, setTranscriptData] = useState<{ student: any; results: any[]; summary: any } | null>(null);
  const [transcriptLoading, setTranscriptLoading] = useState(false);

  const [units, setUnits] = useState<CbetUnit[]>([]);
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [uCode, setUCode] = useState('');
  const [uTitle, setUTitle] = useState('');
  const [uCourseCode, setUCourseCode] = useState(vbitCourses[0]?.code || 'CFT-600');
  const [uLevel, setULevel] = useState('Level 6 (Diploma)');
  const [uCatMax, setUCatMax] = useState(30);
  const [uPracticalMax, setUPracticalMax] = useState(40);
  const [uExamMax, setUExamMax] = useState(30);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'course' | 'teacher' | 'unit'; id: string; label: string } | null>(null);

  // Assign Course Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [selectedCourseTitle, setSelectedCourseTitle] = useState(vbitCourses[0]?.title || '');

  // Add / Edit Teacher Modal State
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherPhone, setNewTeacherPhone] = useState('+254 7');
  const [newTeacherDept, setNewTeacherDept] = useState('Coffee Technology & Agronomy');
  const [newTeacherQual, setNewTeacherQual] = useState('');
  const [newTeacherStatus, setNewTeacherStatus] = useState<'Active' | 'On Leave'>('Active');
  const [newTeacherCourses, setNewTeacherCourses] = useState<string[]>([]);

  // Edit Teacher Courses Modal State
  const [editTeacherModalOpen, setEditTeacherModalOpen] = useState(false);
  const [activeTeacherForEdit, setActiveTeacherForEdit] = useState<Teacher | null>(null);
  const [editCoursesList, setEditCoursesList] = useState<string[]>([]);

  // Add / Edit Course Modal State
  const [newCourseModalOpen, setNewCourseModalOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [cCode, setCCode] = useState('');
  const [cTitle, CSetTitle] = useState('');
  const [cDuration, setCDuration] = useState('8 weeks');
  const [cTuition, setCTuition] = useState(50000);
  const [cMaterials, setCMaterials] = useState(10000);
  const [cDesc, setCDesc] = useState('');

  useEffect(() => {
    apiFetch('/api/academics/units')
      .then((res) => {
        if (res.success && Array.isArray(res.units)) {
          setUnits(res.units);
        }
      })
      .catch(() => {
        // ignore if unauthorized
      });
  }, []);

  useEffect(() => {
    if (!transcriptStudentId && students.length > 0) {
      setTranscriptStudentId(students[0].id);
    }
  }, [students, transcriptStudentId]);

  useEffect(() => {
    if (activeTab === 'transcripts' && transcriptStudentId) {
      setTranscriptLoading(true);
      apiFetch(`/api/academics/transcript/${transcriptStudentId}`)
        .then((res) => {
          if (res.success) {
            setTranscriptData({
              student: res.student,
              results: res.results || [],
              summary: res.summary || { unitsAssessed: 0, competentCount: 0, nycCount: 0, gpa: 0, graduationEligible: false },
            });
          }
        })
        .catch(() => {
          setTranscriptData(null);
        })
        .finally(() => setTranscriptLoading(false));
    }
  }, [activeTab, transcriptStudentId]);

  const filteredCourses = vbitCourses.filter(c =>
    c.title.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.code.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.description.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const targetId = selectedStudentId || students[0]?.id;
    const targetCourse = selectedCourseTitle || vbitCourses[0]?.title;
    if (!targetId || !targetCourse) return;
    try {
      await assignStudentCourse(targetId, targetCourse);
      setAssignModalOpen(false);
      setFeedback({ type: 'success', text: `Assigned "${targetCourse}" to student record in database.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to assign course.' });
    }
  };

  const openNewTeacherModal = () => {
    setEditingTeacherId(null);
    setNewTeacherName('');
    setNewTeacherEmail('');
    setNewTeacherPhone('+254 7');
    setNewTeacherDept('Coffee Technology & Agronomy');
    setNewTeacherQual('');
    setNewTeacherStatus('Active');
    setNewTeacherCourses([]);
    setTeacherModalOpen(true);
  };

  const openEditTeacherModal = (t: Teacher) => {
    setEditingTeacherId(t.id);
    setNewTeacherName(t.fullName);
    setNewTeacherEmail(t.email);
    setNewTeacherPhone(t.phone);
    setNewTeacherDept(t.department || 'Coffee Technology & Agronomy');
    setNewTeacherQual(t.qualification || '');
    setNewTeacherStatus(t.status || 'Active');
    setNewTeacherCourses([...(t.assignedCourses || [])]);
    setTeacherModalOpen(true);
  };

  const handleAddTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!newTeacherName || !newTeacherEmail) return;

    try {
      if (editingTeacherId) {
        await updateTeacher({
          id: editingTeacherId,
          fullName: newTeacherName,
          email: newTeacherEmail,
          phone: newTeacherPhone,
          department: newTeacherDept,
          qualification: newTeacherQual || 'Lecturer / Trainer',
          assignedCourses: newTeacherCourses,
          status: newTeacherStatus,
        });
        setFeedback({ type: 'success', text: `Updated trainer ${newTeacherName} in database.` });
      } else {
        const newTch: Teacher = {
          id: `tch-${Date.now()}`,
          fullName: newTeacherName,
          email: newTeacherEmail,
          phone: newTeacherPhone,
          department: newTeacherDept,
          qualification: newTeacherQual || 'Lecturer / Trainer',
          assignedCourses: newTeacherCourses,
          status: newTeacherStatus,
          joinedDate: new Date().toISOString().slice(0, 10)
        };
        await addTeacher(newTch);
        setFeedback({ type: 'success', text: `Registered trainer ${newTeacherName} directly to database.` });
      }
      setTeacherModalOpen(false);
      setEditingTeacherId(null);
      setNewTeacherName('');
      setNewTeacherEmail('');
      setNewTeacherCourses([]);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save trainer.' });
    }
  };

  const handleSaveTeacherCourses = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeacherForEdit) return;
    setFeedback(null);
    try {
      await updateTeacherCourses(activeTeacherForEdit.id, editCoursesList);
      setEditTeacherModalOpen(false);
      setActiveTeacherForEdit(null);
      setFeedback({ type: 'success', text: 'Updated trainer course assignments in database.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update course assignments.' });
    }
  };

  const toggleCourseSelectionForNewTeacher = (courseTitle: string) => {
    setNewTeacherCourses(prev =>
      prev.includes(courseTitle) ? prev.filter(c => c !== courseTitle) : [...prev, courseTitle]
    );
  };

  const toggleCourseSelectionForEditTeacher = (courseTitle: string) => {
    setEditCoursesList(prev =>
      prev.includes(courseTitle) ? prev.filter(c => c !== courseTitle) : [...prev, courseTitle]
    );
  };

  const openCreateCourseModal = () => {
    setEditingCourseId(null);
    setCCode('');
    CSetTitle('');
    setCDuration('8 weeks');
    setCTuition(50000);
    setCMaterials(10000);
    setCDesc('');
    setNewCourseModalOpen(true);
  };

  const openEditCourseModal = (c: VBITCourse) => {
    setEditingCourseId(c.id);
    setCCode(c.code);
    CSetTitle(c.title);
    setCDuration(c.duration);
    setCTuition(c.tuitionFee);
    setCMaterials(c.materialsFee);
    setCDesc(c.description);
    setNewCourseModalOpen(true);
  };

  const handleCreateCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode || !cTitle) return;
    setFeedback(null);

    try {
      if (editingCourseId) {
        await updateVBITCourse({
          id: editingCourseId,
          code: cCode.toUpperCase(),
          title: cTitle,
          duration: cDuration,
          tuitionFee: Number(cTuition),
          materialsFee: Number(cMaterials),
          totalFee: Number(cTuition) + Number(cMaterials),
          description: cDesc || 'Professional VATC Training Program',
        });
        setFeedback({ type: 'success', text: `Updated course ${cCode.toUpperCase()} - ${cTitle}.` });
      } else {
        const newC: VBITCourse = {
          id: `crs-${Date.now()}`,
          code: cCode.toUpperCase(),
          title: cTitle,
          duration: cDuration,
          tuitionFee: Number(cTuition),
          materialsFee: Number(cMaterials),
          totalFee: Number(cTuition) + Number(cMaterials),
          description: cDesc || 'Professional VATC Training Program',
          assignedTeachers: [],
          requirements: ['One ream printing papers', 'Laboratory apron / practical kit']
        };
        await addVBITCourse(newC);
        setFeedback({ type: 'success', text: `Created VATC course ${newC.code} - ${newC.title}.` });
      }
      setNewCourseModalOpen(false);
      setEditingCourseId(null);
      setCCode('');
      CSetTitle('');
      setCDesc('');
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save course.' });
    }
  };

  const openCreateUnitModal = () => {
    setEditingUnitId(null);
    setUCode('');
    setUTitle('');
    setUCourseCode(vbitCourses[0]?.code || 'CFT-600');
    setULevel('Level 6 (Diploma)');
    setUCatMax(30);
    setUPracticalMax(40);
    setUExamMax(30);
    setUnitModalOpen(true);
  };

  const openEditUnitModal = (u: CbetUnit) => {
    setEditingUnitId(u.id);
    setUCode(u.unitCode);
    setUTitle(u.title);
    setUCourseCode(u.courseCode);
    setULevel(u.cbetLevel);
    setUCatMax(u.catMax);
    setUPracticalMax(u.practicalMax);
    setUExamMax(u.examMax);
    setUnitModalOpen(true);
  };

  const handleCreateUnitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const sum = Number(uCatMax) + Number(uPracticalMax) + Number(uExamMax);
    if (sum !== 100) {
      setFeedback({ type: 'error', text: `CAT + Practical + Final Exam weights must equal 100 (currently ${sum}).` });
      return;
    }
    try {
      const endpoint = editingUnitId ? `/api/academics/units/${editingUnitId}` : '/api/academics/units';
      const method = editingUnitId ? 'PUT' : 'POST';
      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify({
          unitCode: uCode.toUpperCase().trim(),
          title: uTitle.trim(),
          courseCode: uCourseCode,
          cbetLevel: uLevel,
          catMax: Number(uCatMax),
          practicalMax: Number(uPracticalMax),
          examMax: Number(uExamMax),
          passThreshold: 50,
        }),
      });
      if (res.success && res.unit) {
        setUnits(prev => {
          const exists = prev.some(u => u.id === res.unit.id || u.unitCode === res.unit.unitCode);
          return exists ? prev.map(u => (u.id === res.unit.id || u.unitCode === res.unit.unitCode ? res.unit : u)) : [res.unit, ...prev];
        });
        setUnitModalOpen(false);
        setEditingUnitId(null);
        setUCode('');
        setUTitle('');
        setFeedback({ type: 'success', text: `Saved CBET unit ${res.unit.unitCode} (${uCatMax}/${uPracticalMax}/${uExamMax}).` });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save CBET unit.' });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setFeedback(null);
    try {
      if (deleteTarget.kind === 'course') {
        await deleteVBITCourse(deleteTarget.id);
      } else if (deleteTarget.kind === 'teacher') {
        await deleteTeacher(deleteTarget.id);
      } else if (deleteTarget.kind === 'unit') {
        await apiFetch(`/api/academics/units/${deleteTarget.id}`, { method: 'DELETE' });
        setUnits(prev => prev.filter(u => u.id !== deleteTarget.id));
      }
      setFeedback({ type: 'success', text: `Deleted ${deleteTarget.label} from database.` });
      setDeleteTarget(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Delete operation failed.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>VATC Academic, CBET & Competency Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Official Course Catalog, CBET Units & Trainer Assignment
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Assign students to programs • Assign trainers to multiple courses • Configure TVETA unit weights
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

          <ExportButtons title="VATC_Course_Directory" data={vbitCourses} />
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-2">
        {[
          { id: 'courses', label: `Official VATC Courses (${vbitCourses.length})`, icon: BookMarked },
          { id: 'units', label: `CBET Units & Weights (${units.length})`, icon: Sliders },
          { id: 'teachers', label: `Trainers & Assignments (${teachers.length})`, icon: GraduationCap },
          { id: 'students', label: `Enrolled Students (${students.length})`, icon: Users },
          { id: 'calendar', label: 'Timetable & Lab Scheduler', icon: Calendar },
          { id: 'transcripts', label: 'CDACC Transcripts', icon: Award },
        ].map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-2 ${
                active
                  ? 'bg-[#2E7D32] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: COURSES CATALOG */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={courseSearch}
                onChange={e => setCourseSearch(e.target.value)}
                placeholder="Search VATC courses..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
              />
            </div>

            {canEdit && (
              <button
                onClick={openCreateCourseModal}
                className="w-full sm:w-auto px-3.5 py-2 bg-emerald-100 hover:bg-emerald-200 dark:bg-slate-800 text-[#2E7D32] dark:text-emerald-400 font-bold text-xs rounded-xl transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Custom VATC Course</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map(c => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 flex flex-col justify-between hover:border-emerald-500 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-mono font-bold text-[11px] rounded-lg">
                      {c.code}
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{c.duration}</span>
                      </span>
                      {canEdit && (
                        <button
                          onClick={() => openEditCourseModal(c)}
                          title="Edit Course"
                          className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-lg cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setDeleteTarget({ kind: 'course', id: c.id, label: `course ${c.title}` })}
                          title="Delete Course"
                          className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 leading-snug">{c.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{c.description}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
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

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Assigned Trainers:</span>
                    <div className="flex flex-wrap gap-1">
                      {c.assignedTeachers.length > 0 ? (
                        c.assignedTeachers.map((tch, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-200 rounded text-[10px] font-semibold"
                          >
                            {tch}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No trainer assigned yet</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedCourseTitle(c.title);
                      setAssignModalOpen(true);
                    }}
                    className="w-full py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-1 cursor-pointer"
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

      {/* TAB: CBET UNITS & WEIGHTS */}
      {activeTab === 'units' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Configurable CBET Units & Assessment Weights
              </h3>
              <p className="text-xs text-slate-500">CAT + Practical + Final Exam weights must sum to 100%</p>
            </div>
            {canEdit && (
              <button
                onClick={openCreateUnitModal}
                className="px-3.5 py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add / Configure Unit</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase font-bold">
                <tr>
                  <th className="p-3">Unit Code</th>
                  <th className="p-3">Unit Title</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">CBET Level</th>
                  <th className="p-3 text-center">CAT / Practical / Exam</th>
                  <th className="p-3 text-right">Pass Mark</th>
                  {(canEdit || canDelete) && <th className="p-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {units.map(u => (
                  <tr key={u.id || u.unitCode} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">{u.unitCode}</td>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{u.title}</td>
                    <td className="p-3 font-mono">{u.courseCode}</td>
                    <td className="p-3">{u.cbetLevel}</td>
                    <td className="p-3 text-center font-mono font-bold">
                      {u.catMax} / {u.practicalMax} / {u.examMax}
                    </td>
                    <td className="p-3 text-right font-bold">{u.passThreshold}%</td>
                    {(canEdit || canDelete) && (
                      <td className="p-3 text-right space-x-1">
                        {canEdit && (
                          <button
                            onClick={() => openEditUnitModal(u)}
                            className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-lg cursor-pointer"
                            title="Edit Unit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => setDeleteTarget({ kind: 'unit', id: u.id, label: `unit ${u.unitCode}` })}
                            className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg cursor-pointer"
                            title="Delete Unit"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CALENDAR */}
      {activeTab === 'calendar' && (
        <IntelligentCalendarScheduler vbitCourses={vbitCourses} teachers={teachers} students={students} />
      )}

      {/* TAB: TEACHERS */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Institutional Trainers & Lecturers
              </h3>
              <p className="text-xs text-slate-500">Assign each trainer to one or multiple courses across VATC departments</p>
            </div>
            {canEdit && (
              <button
                onClick={openNewTeacherModal}
                className="px-4 py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Register New Trainer</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teachers.map(t => (
              <div
                key={t.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-800 text-white font-extrabold text-base flex items-center justify-center shadow-xs">
                      {t.fullName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">{t.fullName}</h4>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">{t.department}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{t.email} • {t.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 text-[10px] font-bold rounded-full">
                      {t.status}
                    </span>
                    {canEdit && (
                      <button
                        onClick={() => openEditTeacherModal(t)}
                        title="Edit Trainer Profile"
                        className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setDeleteTarget({ kind: 'teacher', id: t.id, label: `trainer ${t.fullName}` })}
                        title="Delete Trainer"
                        className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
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
                            className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 border border-emerald-300 rounded-lg text-xs font-bold flex items-center space-x-1"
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

      {/* TAB: STUDENTS */}
      {activeTab === 'students' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              Student Course Enrollment Registry
            </h3>
            <button
              onClick={() => setAssignModalOpen(true)}
              className="px-3.5 py-1.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Assign Course</span>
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
                      <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-bold rounded-lg text-xs border border-emerald-300 inline-block">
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
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 font-bold rounded-lg text-[11px]"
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

      {/* TAB: CDACC LIVE TRANSCRIPTS */}
      {activeTab === 'transcripts' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Award className="w-5 h-5 text-emerald-600" />
                <span>VATC / CDACC Academic Transcript & Competency Verification</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Live official transcript generated directly from recorded CBET exam assessments and fee clearance status
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <select
                value={transcriptStudentId}
                onChange={e => setTranscriptStudentId(e.target.value)}
                className="p-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.regNo})
                  </option>
                ))}
              </select>

              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl flex items-center space-x-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Transcript</span>
              </button>
            </div>
          </div>

          {transcriptLoading ? (
            <div className="p-8 text-center text-xs text-slate-500">Loading official transcript from database...</div>
          ) : transcriptData ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200">
                  <span className="text-[11px] text-emerald-800 font-bold block">Student</span>
                  <span className="text-sm font-extrabold">{transcriptData.student.fullName}</span>
                  <span className="text-xs font-mono text-emerald-700 block mt-0.5">{transcriptData.student.regNo}</span>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 font-bold block">Enrolled Program</span>
                  <span className="text-xs font-extrabold text-[#2E7D32] block mt-1">{transcriptData.student.program}</span>
                  <span className="text-[10px] text-slate-400 block">{transcriptData.student.cbetLevel}</span>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 font-bold block">Recorded GPA</span>
                  <span className="text-2xl font-black">{Number(transcriptData.summary.gpa || 0).toFixed(2)} <span className="text-xs text-emerald-600">/ 4.00</span></span>
                  <span className="text-[10px] text-slate-500 block">
                    {transcriptData.summary.competentCount} / {transcriptData.summary.unitsAssessed} Units Competent
                  </span>
                </div>

                <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/30 flex flex-col justify-between">
                  <span className="text-[11px] text-emerald-700 font-bold block">Graduation Clearance</span>
                  <span className={`text-xs font-black px-2.5 py-1 rounded-lg text-center ${
                    transcriptData.summary.graduationEligible
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-200 text-amber-950'
                  }`}>
                    {transcriptData.summary.graduationEligible ? 'ELIGIBLE FOR GRADUATION' : 'IN PROGRESS / PENDING'}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1">
                    Fee Balance: KES {Number(transcriptData.student.feeBalance || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 font-extrabold uppercase">
                    <tr>
                      <th className="p-3">Unit Code</th>
                      <th className="p-3">Competency Unit Title</th>
                      <th className="p-3 text-center">CAT</th>
                      <th className="p-3 text-center">Practical</th>
                      <th className="p-3 text-center">Exam</th>
                      <th className="p-3 text-center">Total</th>
                      <th className="p-3 text-right">CDACC Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {transcriptData.results.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-slate-400">
                          No recorded examination scores for this student yet. Enter marks under Examinations & CBET.
                        </td>
                      </tr>
                    ) : (
                      transcriptData.results.map((u: any) => (
                        <tr key={u.id}>
                          <td className="p-3 font-mono font-bold text-[#2E7D32]">{u.unitCode}</td>
                          <td className="p-3 font-bold">{u.unitTitle}</td>
                          <td className="p-3 text-center">{u.catScore}</td>
                          <td className="p-3 text-center">{u.practicalScore}</td>
                          <td className="p-3 text-center">{u.finalExamScore}</td>
                          <td className="p-3 text-center font-extrabold text-emerald-600">{u.totalScore}%</td>
                          <td className="p-3 text-right font-bold">{u.cbetGrade}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">Select a student to load transcript.</div>
          )}
        </div>
      )}

      {/* ASSIGN COURSE MODAL */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative">
            <button onClick={() => setAssignModalOpen(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">Assign Course to Student</h3>
            <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Select Student</label>
                <select
                  value={selectedStudentId || students[0]?.id || ''}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.regNo})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">VATC Course</label>
                <select
                  value={selectedCourseTitle || vbitCourses[0]?.title || ''}
                  onChange={e => setSelectedCourseTitle(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  {vbitCourses.map(c => (
                    <option key={c.id} value={c.title}>
                      {c.title} ({c.duration} - KES {c.totalFee.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#2E7D32] text-white font-bold rounded-xl">
                Confirm & Save Assignment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT TEACHER MODAL */}
      {teacherModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative my-8">
            <button onClick={() => setTeacherModalOpen(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">
              {editingTeacherId ? 'Edit Trainer / Lecturer' : 'Register New Trainer / Lecturer'}
            </h3>
            <form onSubmit={handleAddTeacherSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Full Name & Title</label>
                <input
                  type="text"
                  required
                  value={newTeacherName}
                  onChange={e => setNewTeacherName(e.target.value)}
                  placeholder="e.g. Dr. Kelvin Muichu"
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newTeacherEmail}
                    onChange={e => setNewTeacherEmail(e.target.value)}
                    placeholder="trainer@vatc.ac.ke"
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Phone</label>
                  <input
                    type="text"
                    value={newTeacherPhone}
                    onChange={e => setNewTeacherPhone(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Department</label>
                  <input
                    type="text"
                    value={newTeacherDept}
                    onChange={e => setNewTeacherDept(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Status</label>
                  <select
                    value={newTeacherStatus}
                    onChange={e => setNewTeacherStatus(e.target.value as 'Active' | 'On Leave')}
                    className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Qualifications</label>
                <input
                  type="text"
                  value={newTeacherQual}
                  onChange={e => setNewTeacherQual(e.target.value)}
                  placeholder="e.g. MSc Agronomy / Q-Grader"
                  className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Assign Courses</label>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl max-h-40 overflow-y-auto space-y-1.5 border">
                  {vbitCourses.map(c => (
                    <label key={c.id} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newTeacherCourses.includes(c.title)}
                        onChange={() => toggleCourseSelectionForNewTeacher(c.title)}
                      />
                      <span className="font-semibold">{c.title}</span>
                    </label>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#2E7D32] text-white font-bold rounded-xl cursor-pointer">
                {editingTeacherId ? 'Save Trainer Changes' : 'Register Trainer & Save Assignments'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TEACHER COURSES MODAL */}
      {editTeacherModalOpen && activeTeacherForEdit && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border shadow-2xl p-6 space-y-4 relative">
            <button onClick={() => setEditTeacherModalOpen(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">Courses Assigned to {activeTeacherForEdit.fullName}</h3>
            <form onSubmit={handleSaveTeacherCourses} className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl max-h-56 overflow-y-auto space-y-2 border">
                {vbitCourses.map(c => {
                  const isChecked = editCoursesList.includes(c.title);
                  return (
                    <label key={c.id} className="flex items-center justify-between p-2 rounded-lg cursor-pointer">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCourseSelectionForEditTeacher(c.title)}
                        />
                        <span className="font-bold">{c.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{c.code}</span>
                    </label>
                  );
                })}
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#2E7D32] text-white font-bold rounded-xl">
                Save Trainer Course Assignments
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT VATC COURSE MODAL */}
      {newCourseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border shadow-2xl p-6 space-y-4 relative">
            <button onClick={() => setNewCourseModalOpen(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">
              {editingCourseId ? 'Edit VATC Course' : 'Add New VATC Course'}
            </h3>
            <form onSubmit={handleCreateCourseSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Course Code</label>
                  <input type="text" required value={cCode} onChange={e => setCCode(e.target.value)} placeholder="BAR-102" className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Duration</label>
                  <input type="text" required value={cDuration} onChange={e => setCDuration(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Course Title</label>
                <input type="text" required value={cTitle} onChange={e => CSetTitle(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Tuition Fee (KES)</label>
                  <input type="number" required value={cTuition} onChange={e => setCTuition(Number(e.target.value))} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Materials Fee (KES)</label>
                  <input type="number" required value={cMaterials} onChange={e => setCMaterials(Number(e.target.value))} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea rows={2} value={cDesc} onChange={e => setCDesc(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#2E7D32] text-white font-bold rounded-xl cursor-pointer">
                {editingCourseId ? 'Save Course Changes' : 'Create VATC Course'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT CBET UNIT MODAL */}
      {unitModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border shadow-2xl p-6 space-y-4 relative">
            <button onClick={() => setUnitModalOpen(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">
              {editingUnitId ? 'Edit CBET Competency Unit' : 'Configure CBET Competency Unit'}
            </h3>
            <form onSubmit={handleCreateUnitSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Unit Code *</label>
                  <input type="text" required value={uCode} onChange={e => setUCode(e.target.value)} placeholder="CFT-602" className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 font-mono" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Parent Course</label>
                  <select value={uCourseCode} onChange={e => setUCourseCode(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800">
                    {vbitCourses.map(c => (
                      <option key={c.id} value={c.code}>{c.code} - {c.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Unit Title *</label>
                <input type="text" required value={uTitle} onChange={e => setUTitle(e.target.value)} placeholder="Specialty Coffee Sensory Evaluation" className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
              </div>
              <div>
                <label className="block font-bold mb-1">CBET Level</label>
                <select value={uLevel} onChange={e => setULevel(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800">
                  <option value="Level 6 (Diploma)">Level 6 (Diploma)</option>
                  <option value="Level 5 (Craft Certificate)">Level 5 (Craft Certificate)</option>
                  <option value="Level 4 (Artisan Certificate)">Level 4 (Artisan Certificate)</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold mb-1">CAT Max</label>
                  <input type="number" min={0} max={100} value={uCatMax} onChange={e => setUCatMax(Number(e.target.value))} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Practical Max</label>
                  <input type="number" min={0} max={100} value={uPracticalMax} onChange={e => setUPracticalMax(Number(e.target.value))} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Exam Max</label>
                  <input type="number" min={0} max={100} value={uExamMax} onChange={e => setUExamMax(Number(e.target.value))} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#2E7D32] text-white font-bold rounded-xl cursor-pointer">
                {editingUnitId ? 'Save CBET Unit Changes' : 'Save CBET Unit Weights'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-rose-300 dark:border-rose-800 shadow-2xl space-y-4">
            <div className="flex items-center space-x-2 text-rose-600 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Deletion</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Permanently delete <b>{deleteTarget.label}</b> from the VATC database? This action will be recorded in the security audit log.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
