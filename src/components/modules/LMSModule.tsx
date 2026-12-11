import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CourseNote, CourseAssessment, AssessmentQuestion } from '../../types';
import {
  Video,
  FileText,
  CheckCircle2,
  Play,
  Download,
  HelpCircle,
  Plus,
  UserCheck,
  X,
  PenTool,
  Clock,
  AlertTriangle,
  Upload,
  Trash2,
} from 'lucide-react';

export const LMSModule: React.FC = () => {
  const {
    vbitCourses,
    courseNotes,
    addCourseNote,
    deleteCourseNote,
    courseAssessments,
    addCourseAssessment,
    deleteCourseAssessment,
    activeRole,
    activeUser,
    uploadDocumentFile,
    hasPermission,
  } = useApp();
  const canDelete = activeRole !== 'Student' && hasPermission('lms', 'canDelete');
  const [deletingItem, setDeletingItem] = useState<{ kind: 'note' | 'assessment'; id: string; title: string } | null>(null);

  const [selectedCourseTitle, setSelectedCourseTitle] = useState<string>(vbitCourses[0]?.title || 'Coffee Barista skills');
  const [activeTab, setActiveTab] = useState<'lessons' | 'notes' | 'assessments'>('lessons');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [uploadingNoteFile, setUploadingNoteFile] = useState(false);

  // Teacher Add Note Modal State
  const [addNoteModalOpen, setAddNoteModalOpen] = useState(false);
  const [noteCourse, setNoteCourse] = useState(vbitCourses[0]?.title || '');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteModule, setNoteModule] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteAttachmentUrl, setNoteAttachmentUrl] = useState('');
  const [noteFileType, setNoteFileType] = useState<'PDF' | 'Video' | 'Document' | 'Slide Deck'>('PDF');
  const [noteAuthorName, setNoteAuthorName] = useState(activeUser?.name || 'Assigned Trainer');

  // Teacher Create Assessment Modal State
  const [addAssessmentModalOpen, setAddAssessmentModalOpen] = useState(false);
  const [asmCourse, setAsmCourse] = useState(vbitCourses[0]?.title || '');
  const [asmTitle, setAsmTitle] = useState('');
  const [asmType, setAsmType] = useState<'CAT' | 'Practical Assessment' | 'Quiz' | 'Final Exam'>('CAT');
  const [asmTotalScore, setAsmTotalScore] = useState(30);
  const [asmDueDate, setAsmDueDate] = useState('2026-08-15');
  const [asmInstructions, setAsmInstructions] = useState('');
  const [asmTrainerName, setAsmTrainerName] = useState(activeUser?.name || 'Assigned Trainer');
  const [asmQuestions, setAsmQuestions] = useState<AssessmentQuestion[]>([]);

  // Question Creator State
  const [qText, setQText] = useState('');
  const [qType, setQType] = useState<'multiple-choice' | 'short-answer' | 'practical'>('multiple-choice');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qOpt4, setQOpt4] = useState('');
  const [qCorrect, setQCorrect] = useState('');
  const [qMarks, setQMarks] = useState(10);

  // Take / View Assessment Modal State
  const [selectedAsmForAttempt, setSelectedAsmForAttempt] = useState<CourseAssessment | null>(null);
  const [studentAnswers, setStudentAnswers] = useState<Record<string, string>>({});
  const [asmSubmitted, setAsmSubmitted] = useState(false);
  const [calculatedScore, setCalculatedScore] = useState<number | null>(null);

  const selectedCourse = vbitCourses.find(c => c.title === selectedCourseTitle) || vbitCourses[0];
  const notesForCourse = courseNotes.filter(n => n.courseTitle === selectedCourseTitle);
  const assessmentsForCourse = courseAssessments.filter(a => a.courseTitle === selectedCourseTitle);

  const handleNoteFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Attachment size must be under 4 MB.' });
      return;
    }
    setUploadingNoteFile(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const publicUrl = await uploadDocumentFile(reader.result as string, file.name, 'lms-note');
        setNoteAttachmentUrl(publicUrl);
        setFeedback({ type: 'success', text: `Uploaded handout "${file.name}" to server storage.` });
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message || 'Failed to upload handout file.' });
      } finally {
        setUploadingNoteFile(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!noteTitle || !noteContent) return;

    const newNote: CourseNote = {
      id: `nte-${Date.now()}`,
      courseTitle: noteCourse,
      unitCode: selectedCourse?.code || 'VATC-101',
      title: noteTitle,
      moduleTopic: noteModule || 'General Module Notes',
      authorName: noteAuthorName,
      authorEmail: activeUser?.email || 'trainer@vatc.ac.ke',
      content: noteContent,
      attachmentUrl: noteAttachmentUrl || undefined,
      fileType: noteFileType,
      createdDate: new Date().toISOString().slice(0, 10)
    };

    try {
      await addCourseNote(newNote);
      setAddNoteModalOpen(false);
      setNoteTitle('');
      setNoteContent('');
      setNoteModule('');
      setNoteAttachmentUrl('');
      setFeedback({ type: 'success', text: `Published LMS note "${noteTitle}" to ${noteCourse}.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to publish course note.' });
    }
  };

  const handleAddQuestionToAsm = () => {
    if (!qText) return;
    const optionsArray = qType === 'multiple-choice' ? [qOpt1, qOpt2, qOpt3, qOpt4].filter(Boolean) : undefined;
    const newQ: AssessmentQuestion = {
      id: `q-${Date.now()}`,
      questionText: qText,
      type: qType,
      options: optionsArray,
      correctAnswer: qCorrect || (optionsArray ? optionsArray[0] : undefined),
      marks: Number(qMarks)
    };
    setAsmQuestions(prev => [...prev, newQ]);
    setQText('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQOpt4('');
    setQCorrect('');
  };

  const handleCreateAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!asmTitle) return;

    const targetCourseObj = vbitCourses.find(c => c.title === asmCourse) || selectedCourse;
    const newAsm: CourseAssessment = {
      id: `asm-${Date.now()}`,
      courseTitle: asmCourse,
      unitCode: targetCourseObj?.code || 'VATC-101',
      title: asmTitle,
      type: asmType,
      totalScore: Number(asmTotalScore),
      dueDate: asmDueDate,
      instructions: asmInstructions || 'Answer all questions according to TVET competency guidelines.',
      trainerName: asmTrainerName || activeUser?.name || 'Assigned Trainer',
      trainerEmail: activeUser?.email || 'trainer@vatc.ac.ke',
      createdDate: new Date().toISOString().slice(0, 10),
      questions: asmQuestions,
      submissionsCount: 0
    };

    try {
      await addCourseAssessment(newAsm);
      setAddAssessmentModalOpen(false);
      setAsmTitle('');
      setAsmInstructions('');
      setAsmQuestions([]);
      setFeedback({ type: 'success', text: `Published assessment "${asmTitle}" for ${asmCourse}.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to create assessment.' });
    }
  };

  const handleConfirmDeleteLms = async () => {
    if (!deletingItem) return;
    try {
      if (deletingItem.kind === 'note') {
        await deleteCourseNote(deletingItem.id);
      } else {
        await deleteCourseAssessment(deletingItem.id);
      }
      setFeedback({ type: 'success', text: `Deleted ${deletingItem.kind} "${deletingItem.title}".` });
      setDeletingItem(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete item.' });
    }
  };

  const handleAnswerChange = (qId: string, value: string) => {
    setStudentAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const handleSubmitStudentAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsmForAttempt) return;

    let score = 0;
    if (selectedAsmForAttempt.questions && selectedAsmForAttempt.questions.length > 0) {
      selectedAsmForAttempt.questions.forEach(q => {
        if (q.type === 'multiple-choice' && q.correctAnswer) {
          if (studentAnswers[q.id]?.trim() === q.correctAnswer?.trim()) {
            score += q.marks;
          }
        } else if (studentAnswers[q.id]?.trim().length > 3) {
          score += Math.round(q.marks * 0.85);
        }
      });
    } else {
      score = Math.round(selectedAsmForAttempt.totalScore * 0.9);
    }

    setCalculatedScore(score);
    setAsmSubmitted(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Video className="w-4 h-4" />
            <span>VATC Learning Management & Assessment System</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            E-Learning Portal, Notes Library & CAT Assessments
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Assigned trainers publish handouts & assessments • Students access enrolled course resources
          </p>
        </div>

        {activeRole !== 'Student' && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setFeedback(null);
                setNoteCourse(selectedCourseTitle);
                setAddNoteModalOpen(true);
              }}
              className="px-3.5 py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Teacher Note</span>
            </button>

            <button
              onClick={() => {
                setFeedback(null);
                setAsmCourse(selectedCourseTitle);
                setAddAssessmentModalOpen(true);
              }}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
            >
              <PenTool className="w-4 h-4" />
              <span>Create Assessment</span>
            </button>
          </div>
        )}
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

      {/* Main Course Selector Bar */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg border border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Selected VATC Course:</span>
          <select
            value={selectedCourseTitle}
            onChange={e => setSelectedCourseTitle(e.target.value)}
            className="block w-full md:w-80 mt-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-extrabold text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {vbitCourses.map(c => (
              <option key={c.id} value={c.title}>
                {c.title} ({c.code})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-4 text-xs">
          <div>
            <div className="text-[10px] text-slate-400">Duration:</div>
            <div className="font-bold text-white">{selectedCourse?.duration}</div>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <div>
            <div className="text-[10px] text-slate-400">Tuition Fee:</div>
            <div className="font-bold text-emerald-400">KES {selectedCourse?.totalFee.toLocaleString()}</div>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <div>
            <div className="text-[10px] text-slate-400">Notes & CATs:</div>
            <div className="font-bold text-amber-300">
              {notesForCourse.length} Notes • {assessmentsForCourse.length} CATs
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('lessons')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'lessons'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Play className="w-4 h-4" />
          <span>Course Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'notes'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Teacher Notes & Handouts ({notesForCourse.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('assessments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'assessments'
              ? 'bg-[#2E7D32] text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Assessments & CATs ({assessmentsForCourse.length})</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-950 rounded-2xl p-6 text-white space-y-4 shadow-xl border border-slate-800">
            <div className="aspect-video bg-gradient-to-tr from-[#4A2C11] via-slate-900 to-emerald-950 rounded-xl flex items-center justify-center relative border border-slate-800">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg mx-auto">
                  <Play className="w-6 h-6 fill-current ml-1" />
                </div>
                <div className="text-xs font-semibold text-amber-200">
                  Practical Curriculum: {selectedCourse?.title}
                </div>
                <div className="text-[10px] text-slate-400">CBET Practical Lab & Handout Repository</div>
              </div>
            </div>

            <div>
              <span className="text-xs font-mono text-emerald-400">{selectedCourse?.code}</span>
              <h3 className="text-base font-bold text-white">{selectedCourse?.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{selectedCourse?.description}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Assigned Course Trainers
            </h4>

            {selectedCourse?.assignedTeachers.length ? (
              <div className="space-y-2">
                {selectedCourse.assignedTeachers.map((tchName, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center space-x-2 text-xs">
                    <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white font-bold flex items-center justify-center text-xs">
                      {tchName[0]}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">{tchName}</div>
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Assigned Instructor</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No trainer assigned to this course yet.</p>
            )}

            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 text-xs text-emerald-900 dark:text-emerald-300">
              <b>VATC Course Scoping:</b> Trainers can upload handouts and create CATs for their assigned courses only.
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TEACHER NOTES */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          {notesForCourse.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {notesForCourse.map(note => (
                <div
                  key={note.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold rounded-md">
                        {note.fileType}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{note.createdDate}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug">{note.title}</h4>
                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      Topic: {note.moduleTopic}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border">
                      {note.content}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500 font-medium">By: {note.authorName}</span>
                    <div className="flex items-center space-x-2">
                      {note.attachmentUrl && (
                        <a
                          href={note.attachmentUrl}
                          download={`${note.title.replace(/[^a-z0-9]/gi, '_')}`}
                          className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-[#2E7D32] font-bold text-xs rounded-lg flex items-center space-x-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </a>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeletingItem({ kind: 'note', id: note.id, title: note.title })}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer"
                          title="Delete Note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
              <FileText className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs font-bold">No notes uploaded for "{selectedCourseTitle}" yet.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ASSESSMENTS & CATS */}
      {activeTab === 'assessments' && (
        <div className="space-y-4">
          {assessmentsForCourse.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assessmentsForCourse.map(asm => (
                <div
                  key={asm.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 text-[10px] font-bold rounded-md">
                        {asm.type}
                      </span>
                      <span className="text-xs font-bold text-amber-600 flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Due: {asm.dueDate}</span>
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug">{asm.title}</h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-bold">
                        {asm.totalScore} Total Marks
                      </span>
                      <span className="flex items-center space-x-1 text-amber-900 dark:text-amber-300 font-semibold">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Lecturer: {asm.trainerName}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border">
                      {asm.instructions}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Questions: {asm.questions?.length || 0} items
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => {
                          setSelectedAsmForAttempt(asm);
                          setStudentAnswers({});
                          setAsmSubmitted(false);
                          setCalculatedScore(null);
                        }}
                        className="px-3.5 py-1.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        <span>{activeRole === 'Student' ? 'Take Assessment' : 'Preview'}</span>
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeletingItem({ kind: 'assessment', id: asm.id, title: asm.title })}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer"
                          title="Delete Assessment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
              <HelpCircle className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs font-bold">No assessments created for "{selectedCourseTitle}" yet.</p>
            </div>
          )}
        </div>
      )}

      {/* UPLOAD NOTE MODAL */}
      {addNoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border shadow-2xl p-6 space-y-4 relative my-8">
            <button onClick={() => setAddNoteModalOpen(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">Upload Lecture Notes & Handouts</h3>
            <form onSubmit={handleCreateNoteSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Target Course</label>
                <select value={noteCourse} onChange={e => setNoteCourse(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 font-bold">
                  {vbitCourses.map(c => (
                    <option key={c.id} value={c.title}>{c.title} ({c.code})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Note Title</label>
                <input type="text" required value={noteTitle} onChange={e => setNoteTitle(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Module / Topic</label>
                  <input type="text" value={noteModule} onChange={e => setNoteModule(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Format</label>
                  <select value={noteFileType} onChange={e => setNoteFileType(e.target.value as any)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800">
                    <option value="PDF">PDF Manual</option>
                    <option value="Video">Video</option>
                    <option value="Slide Deck">Slide Deck</option>
                    <option value="Document">Document</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Author Name</label>
                <input type="text" value={noteAuthorName} onChange={e => setNoteAuthorName(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
              </div>
              <div>
                <label className="block font-bold mb-1">Summary Content</label>
                <textarea rows={3} required value={noteContent} onChange={e => setNoteContent(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
              </div>
              <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 space-y-2">
                <label className="font-bold flex items-center space-x-1.5 text-emerald-900 dark:text-emerald-300">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File Attachment (or paste URL)</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg"
                  disabled={uploadingNoteFile}
                  onChange={handleNoteFileUpload}
                  className="w-full text-[11px]"
                />
                <input
                  type="text"
                  value={noteAttachmentUrl}
                  onChange={e => setNoteAttachmentUrl(e.target.value)}
                  placeholder="https://vatc.ac.ke/docs/handout.pdf"
                  className="w-full px-2.5 py-1.5 border rounded-lg bg-white dark:bg-slate-900 text-[11px]"
                />
              </div>
              <button type="submit" disabled={uploadingNoteFile} className="w-full py-2.5 bg-[#2E7D32] text-white font-bold rounded-xl">
                {uploadingNoteFile ? 'Uploading File...' : 'Publish Note to Students'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE ASSESSMENT MODAL */}
      {addAssessmentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border shadow-2xl p-6 space-y-4 relative my-8">
            <button onClick={() => setAddAssessmentModalOpen(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">Create Assessment / CAT / Quiz</h3>
            <form onSubmit={handleCreateAssessmentSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Target Course</label>
                  <select value={asmCourse} onChange={e => setAsmCourse(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 font-bold">
                    {vbitCourses.map(c => (
                      <option key={c.id} value={c.title}>{c.title} ({c.code})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Type</label>
                  <select value={asmType} onChange={e => setAsmType(e.target.value as any)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800 font-bold">
                    <option value="CAT">CAT</option>
                    <option value="Practical Assessment">Practical Assessment</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Final Exam">Final Exam</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Title</label>
                  <input type="text" required value={asmTitle} onChange={e => setAsmTitle(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Examiner</label>
                  <input type="text" required value={asmTrainerName} onChange={e => setAsmTrainerName(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Total Marks</label>
                  <input type="number" value={asmTotalScore} onChange={e => setAsmTotalScore(Number(e.target.value))} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Due Date</label>
                  <input type="date" value={asmDueDate} onChange={e => setAsmDueDate(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Instructions</label>
                <textarea rows={2} value={asmInstructions} onChange={e => setAsmInstructions(e.target.value)} className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800" />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border space-y-2">
                <div className="font-bold">Add Questions ({asmQuestions.length})</div>
                <input type="text" value={qText} onChange={e => setQText(e.target.value)} placeholder="Question text..." className="w-full px-3 py-1.5 border rounded-lg bg-white dark:bg-slate-900" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={qType} onChange={e => setQType(e.target.value as any)} className="px-2 py-1 border rounded-lg bg-white dark:bg-slate-900">
                    <option value="multiple-choice">Multiple Choice</option>
                    <option value="short-answer">Short Answer</option>
                    <option value="practical">Practical Task</option>
                  </select>
                  <input type="number" value={qMarks} onChange={e => setQMarks(Number(e.target.value))} className="px-2 py-1 border rounded-lg bg-white dark:bg-slate-900" />
                </div>
                {qType === 'multiple-choice' && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <input type="text" placeholder="Option A" value={qOpt1} onChange={e => setQOpt1(e.target.value)} className="px-2 py-1 border rounded bg-white dark:bg-slate-900" />
                    <input type="text" placeholder="Option B" value={qOpt2} onChange={e => setQOpt2(e.target.value)} className="px-2 py-1 border rounded bg-white dark:bg-slate-900" />
                    <input type="text" placeholder="Option C" value={qOpt3} onChange={e => setQOpt3(e.target.value)} className="px-2 py-1 border rounded bg-white dark:bg-slate-900" />
                    <input type="text" placeholder="Correct Answer" value={qCorrect} onChange={e => setQCorrect(e.target.value)} className="px-2 py-1 border border-emerald-500 rounded bg-emerald-50 text-emerald-900 font-bold" />
                  </div>
                )}
                <button type="button" onClick={handleAddQuestionToAsm} className="px-3 py-1 bg-slate-800 text-white font-bold rounded-lg">
                  + Add Question
                </button>
              </div>

              <button type="submit" className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl">
                Publish Assessment for Students
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ATTEMPT MODAL */}
      {selectedAsmForAttempt && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border shadow-2xl p-6 space-y-4 relative my-8">
            <button onClick={() => setSelectedAsmForAttempt(null)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold">{selectedAsmForAttempt.title}</h3>
            {asmSubmitted ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#2E7D32] mx-auto" />
                <h4 className="text-lg font-extrabold">Assessment Submitted</h4>
                <div className="inline-block px-4 py-2 bg-[#2E7D32] text-white font-extrabold text-sm rounded-xl">
                  Estimated Score: {calculatedScore} / {selectedAsmForAttempt.totalScore}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitStudentAssessment} className="space-y-4 text-xs">
                <p className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">{selectedAsmForAttempt.instructions}</p>
                {selectedAsmForAttempt.questions?.map((q, idx) => (
                  <div key={q.id} className="p-4 border rounded-xl space-y-2">
                    <div className="flex justify-between font-bold">
                      <span>Q{idx + 1}. {q.questionText}</span>
                      <span className="text-amber-600">{q.marks} Marks</span>
                    </div>
                    {q.type === 'multiple-choice' && q.options ? (
                      <div className="space-y-1">
                        {q.options.map((opt, oIdx) => (
                          <label key={oIdx} className="flex items-center space-x-2 cursor-pointer p-1">
                            <input type="radio" name={q.id} value={opt} onChange={e => handleAnswerChange(q.id, e.target.value)} />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <textarea
                        rows={3}
                        value={studentAnswers[q.id] || ''}
                        onChange={e => handleAnswerChange(q.id, e.target.value)}
                        className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-800"
                      />
                    )}
                  </div>
                ))}
                <button type="submit" className="w-full py-2.5 bg-[#2E7D32] text-white font-bold rounded-xl">
                  Submit Answers
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-rose-200 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center space-x-2 text-rose-600 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Delete {deletingItem.kind === 'note' ? 'Teacher Note' : 'Assessment'}?</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Permanently remove <b>{deletingItem.title}</b> from this course?
            </p>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setDeletingItem(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDeleteLms} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer">
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
