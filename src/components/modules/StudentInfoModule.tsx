import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent, generateVBITRegNo } from '../../utils/studentHelper';
import { apiFetch } from '../../utils/apiClient';
import { Student, CBETLevel } from '../../types';
import { ExportButtons } from '../common/ExportButtons';
import { QRCodeScannerModal } from '../common/QRCodeScannerModal';
import { DatabaseSyncBar } from '../common/DatabaseSyncBar';
import {
  Users,
  Search,
  Plus,
  QrCode,
  X,
  Printer,
  ShieldCheck,
  Camera,
  Download,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Edit3,
  Trash2
} from 'lucide-react';

const PAGE_SIZE = 20;

export const StudentInfoModule: React.FC = () => {
  const {
    students,
    addStudent,
    updateStudent,
    deleteStudent,
    vbitCourses,
    activeRole,
    activeUser,
    hasPermission,
    uploadDocumentFile
  } = useApp();

  const isStudent = activeRole === 'Student';
  const canEdit = hasPermission('students', 'canEdit');
  const canDelete = hasPermission('students', 'canDelete');
  const myStudent = getActiveStudent(activeUser, students);

  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedCohortFilter, setSelectedCohortFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedStudentForID, setSelectedStudentForID] = useState<Student | null>(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [newStatus, setNewStatus] = useState<Student['status']>('Active');
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [exportingDpaId, setExportingDpaId] = useState<string | null>(null);

  const handleScanSuccess = (student: Student) => {
    setSelectedStudentForID(student);
    setSearchQuery(student.regNo);
  };

  // New Student Form State
  const defaultProgram = vbitCourses.length > 0 ? vbitCourses[0].title : 'Mixology';
  const [newProgram, setNewProgram] = useState(defaultProgram);
  const [newRegNo, setNewRegNo] = useState(() => generateVBITRegNo(defaultProgram, students));
  const [newCohort, setNewCohort] = useState('Jan 2026 Cohort');
  const [customCohortText, setCustomCohortText] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newGender, setNewGender] = useState<'Male' | 'Female'>('Female');
  const [newNationalId, setNewNationalId] = useState('');
  const [newPhone, setNewPhone] = useState('+254 7');
  const [newEmail, setNewEmail] = useState('');
  const [newCbetLevel, setNewCbetLevel] = useState<CBETLevel>('Level 6 (Diploma)');
  const [newGuardianName, setNewGuardianName] = useState('');
  const [newGuardianPhone, setNewGuardianPhone] = useState('+254 7');
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('');

  useEffect(() => {
    if (!newProgram && vbitCourses.length > 0) {
      setNewProgram(vbitCourses[0].title);
    }
  }, [vbitCourses, newProgram]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Photo size must be under 4 MB.' });
      return;
    }

    setIsUploadingPhoto(true);
    setFeedback(null);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const dataUrl = reader.result as string;
        const publicUrl = await uploadDocumentFile(dataUrl, file.name, 'student-photo');
        setNewPhotoUrl(publicUrl);
        setFeedback({ type: 'success', text: `Photo "${file.name}" uploaded to server storage.` });
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message || 'Failed to upload photo to server.' });
      } finally {
        setIsUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Auto-update Reg No whenever program or students list changes (create mode only)
  useEffect(() => {
    if (!editingStudent && newProgram) {
      const generated = generateVBITRegNo(newProgram, students);
      setNewRegNo(generated);
    }
  }, [newProgram, students, editingStudent]);

  const openCreateModal = () => {
    setFeedback(null);
    setEditingStudent(null);
    const prog = vbitCourses[0]?.title || '';
    setNewProgram(prog);
    setNewRegNo(prog ? generateVBITRegNo(prog, students) : '');
    setNewCohort('Jan 2026 Cohort');
    setCustomCohortText('');
    setNewFullName('');
    setNewGender('Female');
    setNewNationalId('');
    setNewPhone('+254 7');
    setNewEmail('');
    setNewCbetLevel('Level 6 (Diploma)');
    setNewGuardianName('');
    setNewGuardianPhone('+254 7');
    setNewPhotoUrl('');
    setNewStatus('Active');
    setIsRegisterModalOpen(true);
  };

  const openEditModal = (st: Student) => {
    setFeedback(null);
    setEditingStudent(st);
    setNewProgram(st.program);
    setNewRegNo(st.regNo);
    const presetCohorts = ['Jan 2026 Cohort', 'May 2026 Cohort', 'Sept 2026 Cohort', 'Cohort 1 - 2026', 'Cohort 2 - 2026'];
    if (st.cohort && presetCohorts.includes(st.cohort)) {
      setNewCohort(st.cohort);
      setCustomCohortText('');
    } else {
      setNewCohort('Custom');
      setCustomCohortText(st.cohort || '');
    }
    setNewFullName(st.fullName);
    setNewGender(st.gender === 'Male' ? 'Male' : 'Female');
    setNewNationalId(st.nationalId);
    setNewPhone(st.phone);
    setNewEmail(st.email);
    setNewCbetLevel(st.cbetLevel);
    setNewGuardianName(st.guardianName || '');
    setNewGuardianPhone(st.guardianPhone || '');
    setNewPhotoUrl(st.photoUrl || '');
    setNewStatus(st.status);
    setIsRegisterModalOpen(true);
  };

  const handleConfirmDeleteStudent = async () => {
    if (!deletingStudent) return;
    setIsSubmitting(true);
    try {
      await deleteStudent(deletingStudent.id);
      setFeedback({ type: 'success', text: `Deleted student ${deletingStudent.fullName} (${deletingStudent.regNo}) from database.` });
      setDeletingStudent(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete student.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedLevel, selectedCohortFilter, searchQuery]);

  const baseStudents = isStudent ? [myStudent] : students;

  const filteredStudents = baseStudents.filter(s => {
    const matchesLevel = selectedLevel === 'All' || s.cbetLevel === selectedLevel;
    const matchesCohort = selectedCohortFilter === 'All' || s.cohort === selectedCohortFilter;
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.regNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nationalId.includes(searchQuery) ||
      (s.cohort && s.cohort.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesLevel && matchesCohort && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!newFullName.trim() || !newNationalId.trim()) {
      setFeedback({ type: 'error', text: 'Full Name and National ID / Passport Number are required.' });
      return;
    }

    const finalCohort = newCohort === 'Custom' ? (customCohortText || '2026 Cohort') : newCohort;
    const selectedCourseObj = vbitCourses.find(c => c.title === newProgram);
    const totalFeeAmount = selectedCourseObj ? selectedCourseObj.totalFee : 60000;
    const sanitizedSlug = newFullName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '.');

    const newStd: Student = {
      id: '',
      regNo: newRegNo || generateVBITRegNo(newProgram, students),
      fullName: newFullName.trim(),
      cohort: finalCohort,
      gender: newGender,
      nationalId: newNationalId.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim() || `${sanitizedSlug}@student.vatc.ac.ke`,
      dateOfBirth: '2004-01-01',
      cbetLevel: newCbetLevel,
      program: newProgram,
      department: 'Coffee Technology & Agronomy',
      semester: 'Year 1 - Semester 1',
      status: 'Active',
      totalFees: totalFeeAmount,
      paidFees: 0,
      feeBalance: totalFeeAmount,
      gpa: 0,
      photoUrl: newPhotoUrl.trim(),
      guardianName: newGuardianName.trim() || 'Parent / Guardian',
      guardianPhone: newGuardianPhone.trim(),
      medicalConditions: 'None',
      admissionDate: new Date().toISOString().slice(0, 10),
      qrCodeData: `VATC-STD-${Date.now()}-${newRegNo}`
    };

    setIsSubmitting(true);
    try {
      if (editingStudent) {
        await updateStudent({
          ...editingStudent,
          regNo: newRegNo.trim() || editingStudent.regNo,
          fullName: newFullName.trim(),
          cohort: finalCohort,
          gender: newGender,
          nationalId: newNationalId.trim(),
          phone: newPhone.trim(),
          email: newEmail.trim() || editingStudent.email,
          cbetLevel: newCbetLevel,
          program: newProgram,
          status: newStatus,
          photoUrl: newPhotoUrl.trim(),
          guardianName: newGuardianName.trim(),
          guardianPhone: newGuardianPhone.trim(),
        });
        setIsRegisterModalOpen(false);
        setEditingStudent(null);
        setFeedback({
          type: 'success',
          text: `Updated student ${newFullName.trim()} directly in database.`
        });
      } else {
        const res = await addStudent(newStd);
        if (res.success && res.student) {
          setIsRegisterModalOpen(false);
          setNewFullName('');
          setNewNationalId('');
          setNewEmail('');
          setFeedback({
            type: 'success',
            text: `Student ${res.student.fullName} registered under ${finalCohort} (${res.student.regNo}) with initial fee invoice posted to Ledger.`
          });
        } else {
          setFeedback({ type: 'error', text: res.message || 'Registration failed.' });
        }
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save student record.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDpaExport = async (student: Student) => {
    setExportingDpaId(student.id);
    setFeedback(null);
    try {
      const data = await apiFetch(`/api/students/${student.id}/dpa-export`);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VATC_DPA2019_${student.regNo.replace(/\//g, '_')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setFeedback({ type: 'success', text: `Exported Kenya DPA 2019 subject package for ${student.fullName}.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to export DPA 2019 data.' });
    } finally {
      setExportingDpaId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Users className="w-4 h-4" />
            <span>VATC Student Information System (SIS)</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Student Management & Digital ID Cards
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all border border-amber-300"
          >
            <Camera className="w-4 h-4 text-slate-950" />
            <span>Scan ID Camera</span>
          </button>
          <ExportButtons title="VATC_Students_List" data={filteredStudents} />
          {!isStudent && canEdit && (
            <button
              onClick={openCreateModal}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Register Student</span>
            </button>
          )}
        </div>
      </div>

      {/* Database Sync Bar */}
      <DatabaseSyncBar moduleTitle="Student SIS & Registration" />

      {feedback && !isRegisterModalOpen && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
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

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, reg no, cohort, ID..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center space-x-1 border-r border-slate-200 dark:border-slate-800 pr-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Cohort:</span>
            <select
              value={selectedCohortFilter}
              onChange={(e) => setSelectedCohortFilter(e.target.value)}
              className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg focus:outline-none"
            >
              <option value="All">All Cohorts</option>
              {Array.from(new Set(students.map(s => s.cohort).filter(Boolean))).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-1.5 overflow-x-auto">
            {['All', 'Level 4 (Artisan Certificate)', 'Level 5 (Craft Certificate)', 'Level 6 (Diploma)'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedLevel === lvl
                    ? 'bg-emerald-800 text-white shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {lvl.replace(/\s\(.*\)/, '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Student Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="p-3.5">Student Info</th>
                <th className="p-3.5">Registration No</th>
                <th className="p-3.5">Cohort</th>
                <th className="p-3.5">CBET Level & Program</th>
                <th className="p-3.5">Fee Balance</th>
                <th className="p-3.5">GPA</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-medium">
                    No registered students found matching current filters.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center space-x-3">
                        {st.photoUrl ? (
                          <img
                            src={st.photoUrl}
                            alt={st.fullName}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-[10px] font-bold shrink-0">
                            {(st.fullName || 'ST').split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-900 dark:text-slate-100">{st.fullName}</div>
                          <div className="text-[10px] text-slate-400">ID: {st.nationalId} • {st.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-emerald-800 dark:text-emerald-400">
                      {st.regNo}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300/40">
                        {st.cohort || '2026 Cohort'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{st.cbetLevel}</div>
                      <div className="text-[10px] text-slate-400">{st.program}</div>
                    </td>
                    <td className="p-3.5 font-bold">
                      {st.feeBalance === 0 ? (
                        <span className="text-emerald-600 dark:text-emerald-400">Cleared (KES 0)</span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-400">KES {st.feeBalance.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="p-3.5 font-bold font-mono">
                      {(st.gpa || 0).toFixed(2)}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        {st.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center space-x-1.5">
                        {!isStudent && canEdit && (
                          <button
                            onClick={() => openEditModal(st)}
                            title="Edit Student Record"
                            className="inline-flex items-center space-x-1 px-2 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-lg border border-blue-200 dark:border-blue-800 transition-all cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}
                        {!isStudent && canDelete && (
                          <button
                            onClick={() => setDeletingStudent(st)}
                            title="Delete Student Record"
                            className="inline-flex items-center space-x-1 px-2 py-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 rounded-lg border border-rose-200 dark:border-rose-800 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDpaExport(st)}
                          disabled={exportingDpaId === st.id}
                          title="Export Subject Data (Kenya DPA 2019)"
                          className="inline-flex items-center space-x-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>{exportingDpaId === st.id ? '...' : 'DPA'}</span>
                        </button>
                        <button
                          onClick={() => setSelectedStudentForID(st)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 rounded-lg border border-amber-200 dark:border-amber-800 transition-all cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>ID</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {filteredStudents.length > PAGE_SIZE && (
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredStudents.length)} of {filteredStudents.length} students
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold">Page {currentPage} / {totalPages}</span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Digital Student ID Card Modal */}
      {selectedStudentForID && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setSelectedStudentForID(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-4">
              <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-700 dark:text-emerald-400">
                Official Digital Identity
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                VATC Student ID Card
              </h3>
            </div>

            {/* High-Fidelity Printable ID Card */}
            <div className="bg-gradient-to-br from-[#4A2C11] via-slate-900 to-emerald-950 text-white rounded-2xl p-5 border-2 border-amber-400/50 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 font-extrabold flex items-center justify-center text-xs">
                    VATC
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">VIBIT AGRICULTURAL TRAINING COLLEGE</div>
                    <div className="text-[9px] text-amber-300">TVETA Accredited Institution • Kenya</div>
                  </div>
                </div>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="flex items-center space-x-4">
                {selectedStudentForID.photoUrl ? (
                  <img
                    src={selectedStudentForID.photoUrl}
                    alt={selectedStudentForID.fullName}
                    className="w-20 h-20 rounded-xl object-cover border-2 border-amber-400 shadow-md shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-amber-500/20 text-amber-200 border-2 border-amber-400 shadow-md shrink-0 flex items-center justify-center font-extrabold text-xl">
                    {(selectedStudentForID.fullName || 'ST').split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')}
                  </div>
                )}
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-bold truncate text-amber-200">{selectedStudentForID.fullName}</div>
                  <div className="text-[11px] font-mono text-emerald-300 font-semibold">{selectedStudentForID.regNo}</div>
                  <div className="text-[10px] text-slate-300 line-clamp-1">{selectedStudentForID.cbetLevel}</div>
                  <div className="text-[9px] text-slate-400">National ID: {selectedStudentForID.nationalId}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div className="space-y-0.5 text-[9px] text-slate-300">
                  <div>Guardian: {selectedStudentForID.guardianName}</div>
                  <div>Phone: {selectedStudentForID.phone}</div>
                </div>

                {/* Real Scan-Ready QR Code */}
                <div className="w-16 h-16 bg-white p-1 rounded-lg flex items-center justify-center shadow-inner shrink-0">
                  <QRCodeSVG
                    value={selectedStudentForID.qrCodeData || `Name: ${selectedStudentForID.fullName} | RegNo: ${selectedStudentForID.regNo}`}
                    size={56}
                    level="M"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end space-x-3">
              <button
                onClick={() => window.print()}
                className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md w-full justify-center"
              >
                <Printer className="w-4 h-4" />
                <span>Print Digital Student ID</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Register Student Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsRegisterModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
              {editingStudent ? `Edit Student: ${editingStudent.fullName}` : 'Register New VATC Student'}
            </h3>

            <div className="mb-4">
              <DatabaseSyncBar compact moduleTitle="Student Registration Database Sync" />
            </div>

            {feedback && (
              <div
                className={`mb-3 p-2.5 rounded-xl border text-xs font-bold flex items-center space-x-2 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Select VATC Course *</label>
                <select
                  value={newProgram}
                  onChange={e => setNewProgram(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-emerald-800 dark:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {vbitCourses.map(c => (
                    <option key={c.id} value={c.title}>
                      {c.title} ({c.code || 'VATC'}) • {c.duration} - KES {c.totalFee.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold">Admission / Reg Number (Auto-Generated)</label>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                    VATC/&lt;COURSE&gt;/001/2026 Format
                  </span>
                </div>
                <input
                  type="text"
                  value={newRegNo}
                  onChange={e => setNewRegNo(e.target.value)}
                  className="w-full p-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-emerald-700 dark:text-emerald-400 font-bold"
                  placeholder="e.g. VATC/MC/001/2026"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Student Cohort *</label>
                  <select
                    value={newCohort}
                    onChange={e => setNewCohort(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                  >
                    <option value="Jan 2026 Cohort">Jan 2026 Cohort</option>
                    <option value="May 2026 Cohort">May 2026 Cohort</option>
                    <option value="Sept 2026 Cohort">Sept 2026 Cohort</option>
                    <option value="Cohort 1 - 2026">Cohort 1 - 2026</option>
                    <option value="Cohort 2 - 2026">Cohort 2 - 2026</option>
                    <option value="Custom">Custom Cohort Name...</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Full Student Name *</label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={e => setNewFullName(e.target.value)}
                    placeholder="e.g. Mercy Chebet Ngetich"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              {newCohort === 'Custom' && (
                <div>
                  <label className="block font-semibold mb-1">Enter Custom Cohort Name</label>
                  <input
                    type="text"
                    value={customCohortText}
                    onChange={e => setCustomCohortText(e.target.value)}
                    placeholder="e.g. Weekend Intensive Cohort 3"
                    className="w-full p-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-xl focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">National ID / Passport *</label>
                  <input
                    type="text"
                    required
                    value={newNationalId}
                    onChange={e => setNewNationalId(e.target.value)}
                    placeholder="39012938"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Gender</label>
                  <select
                    value={newGender}
                    onChange={e => setNewGender(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    placeholder="name@student.vatc.ac.ke"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">CBET Level</label>
                  <select
                    value={newCbetLevel}
                    onChange={e => setNewCbetLevel(e.target.value as CBETLevel)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Level 6 (Diploma)">Level 6 (Diploma)</option>
                    <option value="Level 5 (Craft Certificate)">Level 5 (Craft Certificate)</option>
                    <option value="Level 4 (Artisan Certificate)">Level 4 (Artisan Certificate)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={newGuardianName}
                    onChange={e => setNewGuardianName(e.target.value)}
                    placeholder="Peter Ngetich"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Guardian Phone</label>
                <input
                  type="text"
                  value={newGuardianPhone}
                  onChange={e => setNewGuardianPhone(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              {/* Student Photo Upload & Live Preview Section */}
              <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-emerald-900 dark:text-emerald-300">
                    Student Passport Photo *
                  </label>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium flex items-center space-x-1">
                    {isUploadingPhoto && <Loader2 className="w-3 h-3 animate-spin" />}
                    <span>{isUploadingPhoto ? 'Uploading to server...' : 'Saved via Server Storage API'}</span>
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="relative group">
                    {newPhotoUrl ? (
                      <img
                        src={newPhotoUrl}
                        alt="Student Preview"
                        className="w-14 h-14 rounded-xl object-cover border-2 border-emerald-600 dark:border-emerald-400 shadow-xs"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border-2 border-dashed border-emerald-600/50 flex items-center justify-center text-[10px] font-bold text-center px-1">
                        No Photo
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Upload local photo file:
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingPhoto}
                        onChange={handlePhotoUpload}
                        className="w-full text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-semibold file:bg-emerald-800 file:text-white hover:file:bg-emerald-900 cursor-pointer"
                      />
                    </div>

                    <div>
                      <input
                        type="text"
                        value={newPhotoUrl}
                        onChange={e => setNewPhotoUrl(e.target.value)}
                        placeholder="Or paste photo URL (https://...)"
                        className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {editingStudent && (
                <div>
                  <label className="block font-semibold mb-1">Enrollment Status</label>
                  <select
                    value={newStatus}
                    onChange={e => setNewStatus(e.target.value as Student['status'])}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Expelled">Expelled</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Transferred">Transferred</option>
                    <option value="Alumni">Alumni</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isUploadingPhoto}
                className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all mt-4 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting
                  ? 'Saving to Database...'
                  : editingStudent
                  ? 'Save Student Changes'
                  : 'Complete Registration'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Student Modal */}
      {deletingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-rose-300 dark:border-rose-800 shadow-2xl space-y-4">
            <div className="flex items-center space-x-2 text-rose-600 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Student Deletion</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to permanently remove <b>{deletingStudent.fullName}</b> (<span className="font-mono">{deletingStudent.regNo}</span>) from the database? Unpaid fee invoices and enrollments linked to this student will also be cleaned up.
            </p>
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteStudent}
                disabled={isSubmitting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Deleting...' : 'Delete Student'}
              </button>
            </div>
          </div>
        </div>
      )}

      <QRCodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        students={students}
        title="Student Identity Verification Scanner"
      />
    </div>
  );
};
