import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { apiFetch } from '../../utils/apiClient';
import { ExamResult } from '../../types';
import { ExportButtons } from '../common/ExportButtons';
import {
  FileSpreadsheet,
  Plus,
  X,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  Trash2,
} from 'lucide-react';

interface UnitConfig {
  unitCode: string;
  title: string;
  catMax: number;
  practicalMax: number;
  examMax: number;
}

export const ExaminationsModule: React.FC = () => {
  const { examResults, addExamResult, updateExamResult, deleteExamResult, students, activeRole, activeUser, hasPermission } = useApp();

  const isStudent = activeRole === 'Student';
  const canEdit = !isStudent && hasPermission('examinations', 'canEdit');
  const canDelete = !isStudent && hasPermission('examinations', 'canDelete');
  const myStudent = getActiveStudent(activeUser, students);

  const displayedExamResults = isStudent
    ? examResults.filter(r => r.studentId === myStudent.id || r.regNo === myStudent.regNo || r.studentName === myStudent.fullName)
    : examResults;

  const [units, setUnits] = useState<UnitConfig[]>([]);
  const [selectedTranscriptStudent, setSelectedTranscriptStudent] = useState<string | null>(null);
  const [transcriptData, setTranscriptData] = useState<{ student: any; results: any[]; summary: any } | null>(null);
  const [isAddMarkModalOpen, setIsAddMarkModalOpen] = useState(false);
  const [editingResultId, setEditingResultId] = useState<string | null>(null);
  const [deletingResult, setDeletingResult] = useState<ExamResult | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    apiFetch('/api/academics/units')
      .then((res) => {
        if (res.success && Array.isArray(res.units)) {
          setUnits(res.units);
        }
      })
      .catch(() => {
        // ignore
      });
  }, []);

  useEffect(() => {
    if (selectedTranscriptStudent) {
      apiFetch(`/api/academics/transcript/${selectedTranscriptStudent}`)
        .then((res) => {
          if (res.success) {
            setTranscriptData({
              student: res.student,
              results: res.results || [],
              summary: res.summary,
            });
          }
        })
        .catch(() => setTranscriptData(null));
    } else {
      setTranscriptData(null);
    }
  }, [selectedTranscriptStudent]);

  // Mark Entry Form
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [unitCode, setUnitCode] = useState('CFT-601');
  const [unitTitle, setUnitTitle] = useState('Advanced Coffee Processing & Wet Milling');
  const [catScore, setCatScore] = useState(25);
  const [practicalScore, setPracticalScore] = useState(35);
  const [examScore, setExamScore] = useState(25);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [assessorFeedback, setAssessorFeedback] = useState('');

  const matchedUnit = units.find(u => u.unitCode.toUpperCase() === unitCode.toUpperCase());
  const catMax = matchedUnit?.catMax ?? 30;
  const practicalMax = matchedUnit?.practicalMax ?? 40;
  const examMax = matchedUnit?.examMax ?? 30;

  const handleSelectUnitPreset = (code: string) => {
    setUnitCode(code);
    const u = units.find(item => item.unitCode === code);
    if (u) {
      setUnitTitle(u.title);
    }
  };

  const openEditResult = (res: ExamResult & { assessorFeedback?: string }) => {
    setEditingResultId(res.id);
    setSelectedStudentId(res.studentId);
    setUnitCode(res.unitCode);
    setUnitTitle(res.unitTitle);
    setCatScore(res.catScore);
    setPracticalScore(res.practicalScore);
    setExamScore(res.finalExamScore);
    setAttemptNumber(res.attemptNumber || 1);
    setAssessorFeedback(res.assessorFeedback || '');
    setFeedback(null);
    setIsAddMarkModalOpen(true);
  };

  const handleConfirmDeleteResult = async () => {
    if (!deletingResult) return;
    try {
      await deleteExamResult(deletingResult.id);
      setFeedback({ type: 'success', text: `Deleted exam mark for ${deletingResult.studentName} (${deletingResult.unitCode}) and recalculated GPA.` });
      setDeletingResult(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete exam mark.' });
    }
  };

  const handleSaveMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const student = students.find(s => s.id === (selectedStudentId || students[0]?.id));
    if (!student) {
      setFeedback({ type: 'error', text: 'Select a valid registered student.' });
      return;
    }

    if (Number(catScore) > catMax || Number(practicalScore) > practicalMax || Number(examScore) > examMax) {
      setFeedback({
        type: 'error',
        text: `Scores exceed unit component maximums (CAT /${catMax}, Practical /${practicalMax}, Exam /${examMax}).`
      });
      return;
    }

    const total = Number(catScore) + Number(practicalScore) + Number(examScore);
    const grade = total >= 50 ? 'Competent (C)' : 'Not Yet Competent (NYC)';

    if (editingResultId) {
      try {
        await updateExamResult(editingResultId, {
          unitCode: unitCode.toUpperCase(),
          unitTitle,
          catScore: Number(catScore),
          practicalScore: Number(practicalScore),
          finalExamScore: Number(examScore),
          totalScore: total,
          cbetGrade: grade,
          attemptNumber: Number(attemptNumber),
          assessorFeedback: assessorFeedback.trim() || undefined,
        });
        setIsAddMarkModalOpen(false);
        setEditingResultId(null);
        setAssessorFeedback('');
        setFeedback({ type: 'success', text: `Updated mark for ${student.fullName} (${unitCode}): ${total}/100.` });
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message || 'Failed to update assessment mark.' });
      }
      return;
    }

    const newResult: ExamResult & { assessorFeedback?: string } = {
      id: `ex-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      regNo: student.regNo,
      unitCode: unitCode.toUpperCase(),
      unitTitle,
      cbetLevel: student.cbetLevel,
      catScore: Number(catScore),
      practicalScore: Number(practicalScore),
      finalExamScore: Number(examScore),
      catMax,
      practicalMax,
      examMax,
      totalScore: total,
      cbetGrade: grade,
      attemptNumber: Number(attemptNumber),
      assessorFeedback: assessorFeedback.trim() || undefined
    };

    try {
      await addExamResult(newResult);
      setIsAddMarkModalOpen(false);
      setAssessorFeedback('');
      setFeedback({
        type: 'success',
        text: `Saved CBET mark for ${student.fullName} (${unitCode}): ${total}/100 (${grade}). Student GPA recalculated.`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save assessment mark.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <FileSpreadsheet className="w-4 h-4" />
            <span>VATC Examination & CBET Assessment Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            CBET Occupational Assessment & Official Transcripts
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <ExportButtons title="VATC_Exam_Results" data={displayedExamResults} />
          {canEdit && (
            <button
              onClick={() => {
                setEditingResultId(null);
                setFeedback(null);
                setIsAddMarkModalOpen(true);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Enter Assessment Marks</span>
            </button>
          )}
        </div>
      </div>

      {feedback && !isAddMarkModalOpen && (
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

      {/* Results Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
            {isStudent ? 'My Assessment Marks Grid' : 'Occupational Standards Evaluation Grid'}
          </h3>
          <span className="text-[11px] text-slate-400">Default Weighting: CAT (30%) + Practical Lab (40%) + Final Exam (30%)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="p-3.5">Student</th>
                <th className="p-3.5">Unit Code & Title</th>
                <th className="p-3.5">CAT</th>
                <th className="p-3.5">Practical</th>
                <th className="p-3.5">Exam</th>
                <th className="p-3.5">Total (/100)</th>
                <th className="p-3.5">Attempt</th>
                <th className="p-3.5">CBET Status</th>
                <th className="p-3.5 text-right">Transcript</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {displayedExamResults.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-slate-400 font-semibold">
                    No assessment records found yet.
                  </td>
                </tr>
              ) : (
                displayedExamResults.map(res => (
                  <tr key={res.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900 dark:text-slate-100">{res.studentName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{res.regNo}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-mono font-bold text-emerald-800 dark:text-emerald-400">{res.unitCode}</div>
                      <div className="text-[10px] text-slate-400">{res.unitTitle}</div>
                    </td>
                    <td className="p-3.5 font-bold">{res.catScore}</td>
                    <td className="p-3.5 font-bold text-amber-700 dark:text-amber-400">{res.practicalScore}</td>
                    <td className="p-3.5 font-bold">{res.finalExamScore}</td>
                    <td className="p-3.5 font-black text-sm">{res.totalScore}</td>
                    <td className="p-3.5 font-mono">#{res.attemptNumber || 1}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full ${
                        res.cbetGrade.includes('Competent') && !res.cbetGrade.includes('Not')
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-rose-100 text-rose-900'
                      }`}>
                        {res.cbetGrade}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedTranscriptStudent(res.studentId)}
                        className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 cursor-pointer"
                      >
                        Transcript
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => openEditResult(res as any)}
                          className="p-1.5 text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 cursor-pointer"
                          title="Edit Marks"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeletingResult(res)}
                          className="p-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 cursor-pointer"
                          title="Delete Mark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Printable Transcript Modal */}
      {selectedTranscriptStudent && transcriptData && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full border border-slate-200 shadow-2xl relative max-h-[90vh] overflow-y-auto text-slate-900">
            <button
              onClick={() => setSelectedTranscriptStudent(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b-4 border-emerald-800 pb-4 mb-4 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-black text-[#4A2C11] tracking-tight">
                  VIBIT AGRICULTURAL TRAINING COLLEGE (VATC)
                </h1>
                <p className="text-xs font-bold text-emerald-900">
                  OFFICIAL ACADEMIC TRANSCRIPT & CBET RESULT SLIP
                </p>
                <p className="text-[10px] text-slate-500">
                  Accredited by Technical and Vocational Education and Training Authority (TVETA), Kenya
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#4A2C11] text-amber-300 font-extrabold flex items-center justify-center text-sm shadow-md">
                VATC
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-2 gap-2 text-xs mb-4">
              <div>Student Name: <b>{transcriptData.student.fullName}</b></div>
              <div>Registration No: <b className="font-mono text-emerald-800">{transcriptData.student.regNo}</b></div>
              <div>Level: <b>{transcriptData.student.cbetLevel}</b></div>
              <div>Program: <b>{transcriptData.student.program}</b></div>
              <div>GPA: <b>{Number(transcriptData.summary?.gpa || 0).toFixed(2)} / 4.00</b></div>
              <div>Graduation Clearance: <b>{transcriptData.summary?.graduationEligible ? 'CLEARED' : 'IN PROGRESS'}</b></div>
            </div>

            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden mb-6">
              <thead className="bg-emerald-900 text-white font-bold">
                <tr>
                  <th className="p-2.5">Unit Code</th>
                  <th className="p-2.5">Unit Title</th>
                  <th className="p-2.5 text-center">Score (/100)</th>
                  <th className="p-2.5 text-right">CBET Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {transcriptData.results.map((r: any) => (
                  <tr key={r.id}>
                    <td className="p-2.5 font-mono font-bold">{r.unitCode}</td>
                    <td className="p-2.5">{r.unitTitle}</td>
                    <td className="p-2.5 text-center font-bold">{r.totalScore}</td>
                    <td className="p-2.5 text-right font-bold text-emerald-800">{r.cbetGrade}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold">Office of the Chief Examinations Officer</div>
                <div className="text-[10px] text-slate-500">Vibit Agricultural Training College (VATC)</div>
              </div>

              <button
                onClick={() => window.print()}
                className="flex items-center space-x-2 px-5 py-2 bg-emerald-800 text-white font-bold rounded-xl shadow-md"
              >
                <Printer className="w-4 h-4 text-amber-300" />
                <span>Print Official Transcript (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Marks Modal */}
      {isAddMarkModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddMarkModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
              {editingResultId ? 'Edit CBET Assessment Marks' : 'Enter VATC CBET Assessment Marks'}
            </h3>

            {feedback && (
              <div className="mb-3 p-2.5 rounded-xl border bg-rose-50 border-rose-200 text-rose-900 font-bold">
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleSaveMarks} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Select Student</label>
                <select
                  disabled={Boolean(editingResultId)}
                  value={selectedStudentId || students[0]?.id || ''}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold disabled:opacity-60"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.regNo})
                    </option>
                  ))}
                </select>
              </div>

              {units.length > 0 && (
                <div>
                  <label className="block font-semibold mb-1">Load Configured CBET Unit Preset</label>
                  <select
                    value={matchedUnit?.unitCode || ''}
                    onChange={e => handleSelectUnitPreset(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  >
                    <option value="">-- Custom Unit Entry --</option>
                    {units.map(u => (
                      <option key={u.unitCode} value={u.unitCode}>
                        {u.unitCode} - {u.title} ({u.catMax}/{u.practicalMax}/{u.examMax})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Unit Code *</label>
                  <input
                    type="text"
                    required
                    value={unitCode}
                    onChange={e => setUnitCode(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Attempt # (Reassessment)</label>
                  <input
                    type="number"
                    min={1}
                    value={attemptNumber}
                    onChange={e => setAttemptNumber(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Unit Title *</label>
                <input
                  type="text"
                  required
                  value={unitTitle}
                  onChange={e => setUnitTitle(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold mb-1">CAT (/{catMax})</label>
                  <input
                    type="number" min={0} max={catMax}
                    value={catScore}
                    onChange={e => setCatScore(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Practical (/{practicalMax})</label>
                  <input
                    type="number" min={0} max={practicalMax}
                    value={practicalScore}
                    onChange={e => setPracticalScore(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold text-amber-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Exam (/{examMax})</label>
                  <input
                    type="number" min={0} max={examMax}
                    value={examScore}
                    onChange={e => setExamScore(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Assessor Moderation Remarks (Optional)</label>
                <input
                  type="text"
                  value={assessorFeedback}
                  onChange={e => setAssessorFeedback(e.target.value)}
                  placeholder="Competency comments or reassessment instructions"
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all mt-2"
              >
                Save & Recalculate Student GPA
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Delete Mark Confirmation Modal */}
      {deletingResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-rose-200 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center space-x-2 text-rose-600 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Delete Exam Result?</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Delete result <b>{deletingResult.unitCode}</b> ({deletingResult.totalScore}/100) for <b>{deletingResult.studentName}</b>? Student GPA will be recalculated.
            </p>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setDeletingResult(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDeleteResult} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer">
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
