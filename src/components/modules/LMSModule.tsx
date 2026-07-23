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
  Award,
  Plus,
  BookOpen,
  FileCode,
  Layers,
  Sparkles,
  Calendar,
  UserCheck,
  X,
  Check,
  Send,
  PenTool,
  Clock,
  ExternalLink
} from 'lucide-react';

export const LMSModule: React.FC = () => {
  const {
    vbitCourses,
    teachers,
    courseNotes,
    addCourseNote,
    courseAssessments,
    addCourseAssessment,
    activeRole,
    activeUser
  } = useApp();

  const [selectedCourseTitle, setSelectedCourseTitle] = useState<string>(vbitCourses[0]?.title || 'Coffee Barista skills');
  const [activeTab, setActiveTab] = useState<'lessons' | 'notes' | 'assessments'>('lessons');

  // Teacher Add Note Modal State
  const [addNoteModalOpen, setAddNoteModalOpen] = useState(false);
  const [noteCourse, setNoteCourse] = useState(vbitCourses[0]?.title || '');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteModule, setNoteModule] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteAttachmentUrl, setNoteAttachmentUrl] = useState('');
  const [noteFileType, setNoteFileType] = useState<'PDF' | 'Video' | 'Document' | 'Slide Deck'>('PDF');
  const [noteAuthorName, setNoteAuthorName] = useState(activeUser?.name || 'Q-Grader Grace Ochieng');

  // Teacher Create Assessment Modal State
  const [addAssessmentModalOpen, setAddAssessmentModalOpen] = useState(false);
  const [asmCourse, setAsmCourse] = useState(vbitCourses[0]?.title || '');
  const [asmTitle, setAsmTitle] = useState('');
  const [asmType, setAsmType] = useState<'CAT' | 'Practical Assessment' | 'Quiz' | 'Final Exam'>('CAT');
  const [asmTotalScore, setAsmTotalScore] = useState(30);
  const [asmDueDate, setAsmDueDate] = useState('2026-08-15');
  const [asmInstructions, setAsmInstructions] = useState('');
  const [asmTrainerName, setAsmTrainerName] = useState(activeUser?.name || 'Q-Grader Grace Ochieng');
  const [asmQuestions, setAsmQuestions] = useState<AssessmentQuestion[]>([
    {
      id: 'q1',
      questionText: 'State the recommended water temperature range for cupping specialty coffee.',
      type: 'short-answer',
      marks: 10
    }
  ]);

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

  // Filter notes & assessments for the selected course
  const selectedCourse = vbitCourses.find(c => c.title === selectedCourseTitle) || vbitCourses[0];
  const notesForCourse = courseNotes.filter(n => n.courseTitle === selectedCourseTitle);
  const assessmentsForCourse = courseAssessments.filter(a => a.courseTitle === selectedCourseTitle);

  const handleCreateNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle || !noteContent) return;

    const newNote: CourseNote = {
      id: `nte-${Date.now()}`,
      courseTitle: noteCourse,
      unitCode: selectedCourse?.code || 'VBIT-101',
      title: noteTitle,
      moduleTopic: noteModule || 'General Module Notes',
      authorName: noteAuthorName,
      authorEmail: activeUser?.email || 'trainer@vbit.ac.ke',
      content: noteContent,
      attachmentUrl: noteAttachmentUrl || 'https://vbit.ac.ke/docs/VBIT_Lecture_Notes.pdf',
      fileType: noteFileType,
      createdDate: new Date().toISOString().slice(0, 10)
    };

    addCourseNote(newNote);
    setAddNoteModalOpen(false);
    setNoteTitle('');
    setNoteContent('');
    setNoteModule('');
    setNoteAttachmentUrl('');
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

  const handleCreateAssessmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asmTitle) return;

    const targetCourseObj = vbitCourses.find(c => c.title === asmCourse) || selectedCourse;

    const newAsm: CourseAssessment = {
      id: `asm-${Date.now()}`,
      courseTitle: asmCourse,
      unitCode: targetCourseObj?.code || 'VBIT-101',
      title: asmTitle,
      type: asmType,
      totalScore: Number(asmTotalScore),
      dueDate: asmDueDate,
      instructions: asmInstructions || 'Answer all questions according to TVET competency guidelines.',
      trainerName: asmTrainerName || activeUser?.name || 'Q-Grader Grace Ochieng',
      trainerEmail: activeUser?.email || 'trainer@vbit.ac.ke',
      createdDate: new Date().toISOString().slice(0, 10),
      questions: asmQuestions,
      submissionsCount: 0
    };

    addCourseAssessment(newAsm);
    setAddAssessmentModalOpen(false);
    setAsmTitle('');
    setAsmInstructions('');
    setAsmQuestions([]);
    alert(`Assessment "${asmTitle}" created successfully by Lecturer ${newAsm.trainerName} for ${asmCourse}!`);
  };

  const handleAnswerChange = (qId: string, value: string) => {
    setStudentAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const handleSubmitStudentAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsmForAttempt) return;

    let score = 0;
    if (selectedAsmForAttempt.questions) {
      selectedAsmForAttempt.questions.forEach(q => {
        if (q.type === 'multiple-choice' && q.correctAnswer) {
          if (studentAnswers[q.id]?.trim() === q.correctAnswer?.trim()) {
            score += q.marks;
          }
        } else if (studentAnswers[q.id]?.trim().length > 3) {
          // Award full or partial credit for completed short answer / practical text
          score += Math.round(q.marks * 0.85);
        }
      });
    } else {
      score = selectedAsmForAttempt.totalScore * 0.9;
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
            <span>VBIT Learning Management & Assessment System</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            E-Learning Portal, Notes Library & CAT Assessments
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Teachers upload notes & create assessments • Students attempt tests & view course materials
          </p>
        </div>

        {activeRole !== 'Student' && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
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

      {/* Main Course Selector Bar */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col md:flex-row items-md-center justify-between gap-4 shadow-lg border border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Selected VBIT Course:</span>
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
          <span>Practical Video Lessons</span>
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

      {/* TAB 1: PRACTICAL VIDEO LESSONS */}
      {activeTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-950 rounded-2xl p-6 text-white space-y-4 shadow-xl border border-slate-800">
            <div className="aspect-video bg-gradient-to-tr from-emerald-950 via-slate-900 to-amber-950 rounded-xl flex items-center justify-center relative border border-slate-800">
              <div className="text-center space-y-2">
                <button className="w-14 h-14 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg hover:scale-105 transition-transform mx-auto">
                  <Play className="w-6 h-6 fill-current ml-1" />
                </button>
                <div className="text-xs font-semibold text-amber-200">
                  Practical Masterclass: {selectedCourse?.title}
                </div>
                <div className="text-[10px] text-slate-400">Duration: 24 mins • Full HD 1080p</div>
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
              Assigned Course Teachers
            </h4>

            {selectedCourse?.assignedTeachers.length ? (
              <div className="space-y-2">
                {selectedCourse.assignedTeachers.map((tchName, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white font-bold flex items-center justify-center text-xs">
                        {tchName[0]}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">{tchName}</div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Active Course Instructor</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No teacher assigned to this course yet.</p>
            )}

            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 text-xs text-emerald-900 dark:text-emerald-300">
              <b>VBIT TVETA Note:</b> Teachers post notes & create assessments directly in this portal for their assigned courses.
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TEACHER NOTES & HANDOUTS */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Course Notes & Handouts Directory
              </h3>
              <p className="text-xs text-slate-500">
                Study notes and lecture summaries uploaded by assigned course trainers
              </p>
            </div>

            <button
              onClick={() => {
                setNoteCourse(selectedCourseTitle);
                setAddNoteModalOpen(true);
              }}
              className="px-3.5 py-2 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Course Note</span>
            </button>
          </div>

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

                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                      {note.title}
                    </h4>

                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      Module / Topic: {note.moduleTopic}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      {note.content}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500 font-medium">By: {note.authorName}</span>
                    <a
                      href={note.attachmentUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-[#2E7D32] font-bold text-xs rounded-lg transition-colors flex items-center space-x-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download File</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
              <FileText className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs font-bold">No notes uploaded for "{selectedCourseTitle}" yet.</p>
              <button
                onClick={() => {
                  setNoteCourse(selectedCourseTitle);
                  setAddNoteModalOpen(true);
                }}
                className="px-3.5 py-1.5 bg-[#2E7D32] text-white text-xs font-bold rounded-xl mt-2"
              >
                Upload First Note
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ASSESSMENTS & CATS */}
      {activeTab === 'assessments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Continuous Assessment Tests (CATs) & Practical Exams
              </h3>
              <p className="text-xs text-slate-500">
                Teachers create assessments • Students take tests and submit responses online
              </p>
            </div>

            {activeRole !== 'Student' && (
              <button
                onClick={() => {
                  setAsmCourse(selectedCourseTitle);
                  setAddAssessmentModalOpen(true);
                }}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Assessment</span>
              </button>
            )}
          </div>

          {assessmentsForCourse.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assessmentsForCourse.map(asm => (
                <div
                  key={asm.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold rounded-md">
                        {asm.type}
                      </span>
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Due: {asm.dueDate}</span>
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                      {asm.title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-bold text-slate-700 dark:text-slate-300">
                        {asm.totalScore} Total Marks
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Lecturer: {asm.trainerName}</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      {asm.instructions}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Questions: {asm.questions?.length || 0} items
                    </span>

                    <button
                      onClick={() => {
                        setSelectedAsmForAttempt(asm);
                        setStudentAnswers({});
                        setAsmSubmitted(false);
                        setCalculatedScore(null);
                      }}
                      className="px-3.5 py-1.5 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1"
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      <span>{activeRole === 'Student' ? 'Take / Attempt Assessment' : 'Preview / Test Assessment'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
              <HelpCircle className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs font-bold">No assessments created for "{selectedCourseTitle}" yet.</p>
              {activeRole !== 'Student' && (
                <button
                  onClick={() => {
                    setAsmCourse(selectedCourseTitle);
                    setAddAssessmentModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 bg-amber-500 text-slate-950 font-bold text-xs rounded-xl mt-2"
                >
                  Create CAT / Quiz
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* TEACHER UPLOAD NOTE MODAL */}
      {addNoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative my-8">
            <button
              onClick={() => setAddNoteModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-[#2E7D32]">
              <FileText className="w-5 h-5" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Upload Teacher Lecture Notes & Handouts
              </h3>
            </div>

            <form onSubmit={handleCreateNoteSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Target Course</label>
                <select
                  value={noteCourse}
                  onChange={e => setNoteCourse(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                >
                  {vbitCourses.map(c => (
                    <option key={c.id} value={c.title}>
                      {c.title} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Note Title</label>
                <input
                  type="text"
                  required
                  value={noteTitle}
                  onChange={e => setNoteTitle(e.target.value)}
                  placeholder="e.g. Grinder Calibration & Extraction Ratios"
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Module / Topic</label>
                  <input
                    type="text"
                    value={noteModule}
                    onChange={e => setNoteModule(e.target.value)}
                    placeholder="e.g. Sensory Calibration"
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">File Format</label>
                  <select
                    value={noteFileType}
                    onChange={e => setNoteFileType(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="PDF">PDF Manual</option>
                    <option value="Video">Video Demonstration</option>
                    <option value="Slide Deck">Slide Deck Presentation</option>
                    <option value="Document">Word / Document</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Author / Teacher Name</label>
                <input
                  type="text"
                  value={noteAuthorName}
                  onChange={e => setNoteAuthorName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Detailed Content Summary</label>
                <textarea
                  rows={3}
                  required
                  value={noteContent}
                  onChange={e => setNoteContent(e.target.value)}
                  placeholder="Key summary points, equations, procedures, and study objectives..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Attachment Link / File URL (Optional)</label>
                <input
                  type="url"
                  value={noteAttachmentUrl}
                  onChange={e => setNoteAttachmentUrl(e.target.value)}
                  placeholder="https://vbit.ac.ke/docs/sample.pdf"
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Publish Note to Students
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TEACHER CREATE ASSESSMENT MODAL */}
      {addAssessmentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative my-8">
            <button
              onClick={() => setAddAssessmentModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-amber-600">
              <PenTool className="w-5 h-5" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Create Assessment / CAT / Quiz
              </h3>
            </div>

            <form onSubmit={handleCreateAssessmentSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Target Course</label>
                  <select
                    value={asmCourse}
                    onChange={e => setAsmCourse(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    {vbitCourses.map(c => {
                      const isMyCourse = c.assignedTeachers.some(t =>
                        t.toLowerCase().includes((activeUser?.name || '').toLowerCase()) ||
                        (activeUser?.name || '').toLowerCase().includes(t.toLowerCase())
                      );
                      return (
                        <option key={c.id} value={c.title}>
                          {isMyCourse ? '★ ' : ''}{c.title} ({c.code}){isMyCourse ? ' (My Course)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Type</label>
                  <select
                    value={asmType}
                    onChange={e => setAsmType(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="CAT">Continuous Assessment Test (CAT)</option>
                    <option value="Practical Assessment">Practical Assessment</option>
                    <option value="Quiz">SCORM Quiz</option>
                    <option value="Final Exam">Final Exam</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Assessment Title</label>
                  <input
                    type="text"
                    required
                    value={asmTitle}
                    onChange={e => setAsmTitle(e.target.value)}
                    placeholder="e.g. CAT 1: Espresso Extraction & Milk Steaming"
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Lecturer / Examiner</label>
                  <input
                    type="text"
                    required
                    value={asmTrainerName}
                    onChange={e => setAsmTrainerName(e.target.value)}
                    placeholder="e.g. Eng. Wanjiru Mwangi"
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Total Marks</label>
                  <input
                    type="number"
                    value={asmTotalScore}
                    onChange={e => setAsmTotalScore(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={asmDueDate}
                    onChange={e => setAsmDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Instructions</label>
                <textarea
                  rows={2}
                  value={asmInstructions}
                  onChange={e => setAsmInstructions(e.target.value)}
                  placeholder="Instructions for students taking this test..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Dynamic Questions Builder */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Add Question to Assessment ({asmQuestions.length} added)
                  </span>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={qText}
                    onChange={e => setQText(e.target.value)}
                    placeholder="Enter question prompt..."
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={qType}
                      onChange={e => setQType(e.target.value as any)}
                      className="px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900"
                    >
                      <option value="multiple-choice">Multiple Choice</option>
                      <option value="short-answer">Short Answer Text</option>
                      <option value="practical">Practical Task</option>
                    </select>

                    <input
                      type="number"
                      value={qMarks}
                      onChange={e => setQMarks(Number(e.target.value))}
                      placeholder="Marks"
                      className="px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900"
                    />
                  </div>

                  {qType === 'multiple-choice' && (
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <input
                        type="text"
                        placeholder="Option A"
                        value={qOpt1}
                        onChange={e => setQOpt1(e.target.value)}
                        className="px-2 py-1 border rounded bg-white dark:bg-slate-900 text-[11px]"
                      />
                      <input
                        type="text"
                        placeholder="Option B"
                        value={qOpt2}
                        onChange={e => setQOpt2(e.target.value)}
                        className="px-2 py-1 border rounded bg-white dark:bg-slate-900 text-[11px]"
                      />
                      <input
                        type="text"
                        placeholder="Option C"
                        value={qOpt3}
                        onChange={e => setQOpt3(e.target.value)}
                        className="px-2 py-1 border rounded bg-white dark:bg-slate-900 text-[11px]"
                      />
                      <input
                        type="text"
                        placeholder="Correct Answer Text"
                        value={qCorrect}
                        onChange={e => setQCorrect(e.target.value)}
                        className="px-2 py-1 border border-emerald-500 rounded bg-emerald-50 text-[11px] font-bold text-emerald-900"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleAddQuestionToAsm}
                    className="px-3 py-1 bg-slate-800 text-white font-bold text-[11px] rounded-lg hover:bg-slate-700 transition-colors"
                  >
                    + Add Question to List
                  </button>
                </div>

                {asmQuestions.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
                    {asmQuestions.map((q, idx) => (
                      <div key={q.id} className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between items-center text-[11px]">
                        <span><b>Q{idx + 1}:</b> {q.questionText} ({q.marks} Marks)</span>
                        <span className="text-emerald-600 font-bold">{q.type}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Publish Assessment for Students
              </button>
            </form>
          </div>
        </div>
      )}

      {/* STUDENT TAKE / ATTEMPT ASSESSMENT MODAL */}
      {selectedAsmForAttempt && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 relative my-8">
            <button
              onClick={() => setSelectedAsmForAttempt(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-[#2E7D32]">
              <PenTool className="w-5 h-5" />
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  {selectedAsmForAttempt.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedAsmForAttempt.courseTitle} • Total: {selectedAsmForAttempt.totalScore} Marks
                </p>
              </div>
            </div>

            {asmSubmitted ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#2E7D32] mx-auto" />
                <h4 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  Assessment Submitted Successfully!
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Your response has been graded and logged in the institutional database.
                </p>

                <div className="inline-block px-4 py-2 bg-[#2E7D32] text-white font-extrabold text-sm rounded-xl">
                  Score Achieved: {calculatedScore} / {selectedAsmForAttempt.totalScore} Marks
                </div>

                <div>
                  <button
                    onClick={() => setSelectedAsmForAttempt(null)}
                    className="px-4 py-2 bg-slate-800 text-white font-bold text-xs rounded-xl mt-2"
                  >
                    Close Window
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitStudentAssessment} className="space-y-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Instructions:</div>
                  <p className="text-slate-600 dark:text-slate-400">{selectedAsmForAttempt.instructions}</p>
                </div>

                <div className="space-y-3">
                  {selectedAsmForAttempt.questions && selectedAsmForAttempt.questions.length > 0 ? (
                    selectedAsmForAttempt.questions.map((q, idx) => (
                      <div key={q.id} className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
                          <span>Q{idx + 1}. {q.questionText}</span>
                          <span className="text-amber-600 dark:text-amber-400">{q.marks} Marks</span>
                        </div>

                        {q.type === 'multiple-choice' && q.options && (
                          <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                            {q.options.map((opt, oIdx) => (
                              <label key={oIdx} className="flex items-center space-x-2 cursor-pointer p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg">
                                <input
                                  type="radio"
                                  name={q.id}
                                  value={opt}
                                  onChange={e => handleAnswerChange(q.id, e.target.value)}
                                  className="text-[#2E7D32] focus:ring-[#2E7D32]"
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        )}

                        {(q.type === 'short-answer' || q.type === 'practical') && (
                          <textarea
                            rows={3}
                            placeholder="Type your answer / practical report here..."
                            value={studentAnswers[q.id] || ''}
                            onChange={e => handleAnswerChange(q.id, e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                          />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs space-y-2">
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        Q1. Provide a comprehensive summary report on the practical requirements for this course.
                      </p>
                      <textarea
                        rows={4}
                        placeholder="Write your submission text here..."
                        value={studentAnswers['general'] || ''}
                        onChange={e => handleAnswerChange('general', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                >
                  Submit Assessment Answers
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
