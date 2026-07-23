import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveStudent } from '../../utils/studentHelper';
import { ExamResult } from '../../types';
import { ExportButtons } from '../common/ExportButtons';
import {
  FileSpreadsheet,
  Plus,
  X,
  Printer,
  CheckCircle2,
  Award,
  ShieldCheck,
  FileText,
  Lock
} from 'lucide-react';

export const ExaminationsModule: React.FC = () => {
  const { examResults, addExamResult, students, activeRole, activeUser } = useApp();

  const isStudent = activeRole === 'Student';
  const myStudent = getActiveStudent(activeUser, students);

  const displayedExamResults = isStudent
    ? examResults.filter(r => r.studentId === myStudent.id || r.regNo === myStudent.regNo || r.studentName === myStudent.fullName)
    : examResults;

  const [selectedTranscriptStudent, setSelectedTranscriptStudent] = useState<string | null>(isStudent ? myStudent.id : null);
  const [isAddMarkModalOpen, setIsAddMarkModalOpen] = useState(false);

  useEffect(() => {
    if (isStudent) {
      setSelectedTranscriptStudent(myStudent.id);
    }
  }, [isStudent, myStudent]);

  // Mark Entry Form
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'std-101');
  const [unitCode, setUnitCode] = useState('CFT-601');
  const [unitTitle, setUnitTitle] = useState('Advanced Coffee Processing & Wet Milling');
  const [catScore, setCatScore] = useState(25);
  const [practicalScore, setPracticalScore] = useState(35);
  const [examScore, setExamScore] = useState(25);

  const handleSaveMarks = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const total = Number(catScore) + Number(practicalScore) + Number(examScore);
    const grade = total >= 50 ? 'Competent (C)' : 'Not Yet Competent (NYC)';

    const newResult: ExamResult = {
      id: `ex-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      regNo: student.regNo,
      unitCode,
      unitTitle,
      cbetLevel: student.cbetLevel,
      catScore: Number(catScore),
      practicalScore: Number(practicalScore),
      finalExamScore: Number(examScore),
      totalScore: total,
      cbetGrade: grade
    };

    addExamResult(newResult);
    setIsAddMarkModalOpen(false);
    alert(`Mark saved for ${student.fullName}. Total: ${total}/100 -> Grade: ${grade}`);
  };

  const activeTranscriptStudentObj = students.find(s => s.id === selectedTranscriptStudent);
  const activeStudentResults = examResults.filter(r => r.studentId === selectedTranscriptStudent);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <FileSpreadsheet className="w-4 h-4" />
            <span>TVET Examination & Assessment Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            CBET Occupational Assessment & Transcripts
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <ExportButtons title="VBIT_Exam_Results" data={displayedExamResults} />
          {!isStudent && (
            <button
              onClick={() => setIsAddMarkModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Enter Assessment Marks</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
            {isStudent ? 'My Assessment Marks Grid' : 'Occupational Standards Evaluation Grid'}
          </h3>
          <span className="text-[11px] text-slate-400">CAT (30%) + Practical Lab (40%) + Main Exam (30%)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="p-3.5">Student</th>
                <th className="p-3.5">Unit Code & Title</th>
                <th className="p-3.5">CAT (/30)</th>
                <th className="p-3.5">Practical (/40)</th>
                <th className="p-3.5">Exam (/30)</th>
                <th className="p-3.5">Total (/100)</th>
                <th className="p-3.5">CBET Status</th>
                <th className="p-3.5 text-right">Transcript</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {displayedExamResults.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400 font-semibold">
                    No assessment records found for this student yet.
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
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full ${
                        res.cbetGrade.includes('Competent')
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-rose-100 text-rose-900'
                      }`}>
                        {res.cbetGrade}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => setSelectedTranscriptStudent(res.studentId)}
                        className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200"
                      >
                        Print Transcript
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Printable Transcript Modal */}
      {selectedTranscriptStudent && activeTranscriptStudentObj && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full border border-slate-200 shadow-2xl relative max-h-[90vh] overflow-y-auto text-slate-900">
            <button
              onClick={() => setSelectedTranscriptStudent(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Transcript Header */}
            <div className="border-b-4 border-emerald-800 pb-4 mb-4 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-black text-emerald-900 tracking-tight">
                  VBIT SCHOOL OF COFFEE & AGRIBUSINESS
                </h1>
                <p className="text-xs font-bold text-amber-900">
                  OFFICIAL ACADEMIC TRANSCRIPT & CBET RESULT SLIP
                </p>
                <p className="text-[10px] text-slate-500">
                  Accredited by Technical and Vocational Education and Training Authority (TVETA), Kenya
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-800 text-amber-300 font-extrabold flex items-center justify-center text-sm shadow-md">
                VBIT
              </div>
            </div>

            {/* Student Info Bar */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-2 gap-2 text-xs mb-4">
              <div>Student Name: <b>{activeTranscriptStudentObj.fullName}</b></div>
              <div>Registration No: <b className="font-mono text-emerald-800">{activeTranscriptStudentObj.regNo}</b></div>
              <div>Level: <b>{activeTranscriptStudentObj.cbetLevel}</b></div>
              <div>Department: <b>Coffee Technology & Agronomy</b></div>
            </div>

            {/* Result Table */}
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
                {activeStudentResults.map(r => (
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
                <div className="font-bold">Grace Ochieng</div>
                <div className="text-[10px] text-slate-500">Chief Examination Officer</div>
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
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsAddMarkModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
              Enter TVET CBET Assessment Marks
            </h3>

            <form onSubmit={handleSaveMarks} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Select Student</label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.regNo})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Unit Code</label>
                  <input
                    type="text"
                    value={unitCode}
                    onChange={e => setUnitCode(e.target.value)}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">CAT Score (/30)</label>
                  <input
                    type="number" max="30"
                    value={catScore}
                    onChange={e => setCatScore(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Practical Lab Score (/40)</label>
                  <input
                    type="number" max="40"
                    value={practicalScore}
                    onChange={e => setPracticalScore(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold text-amber-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Main Exam Score (/30)</label>
                  <input
                    type="number" max="30"
                    value={examScore}
                    onChange={e => setExamScore(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all mt-4"
              >
                Save Official Marks
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
