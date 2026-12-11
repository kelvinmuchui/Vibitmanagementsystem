import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import { Sparkles, Bot, AlertTriangle, Send, ShieldCheck } from 'lucide-react';

export const AIStudioHubModule: React.FC = () => {
  const { students } = useApp();

  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: 'Jambo! I am the VATC Institutional AI Advisor. Ask about Kenyan TVET CBET Level 4–7 curricula, SCA coffee cupping protocols, or student retention guidance.',
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  const [riskStudentId, setRiskStudentId] = useState(students[0]?.id || '');
  const [riskAssessment, setRiskAssessment] = useState<string | null>(null);
  const [isEvaluatingRisk, setIsEvaluatingRisk] = useState(false);

  const handleSendQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    const userText = inputQuery;
    setInputQuery('');
    setChatMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setIsAsking(true);

    try {
      const data = await apiFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt: userText }),
      });
      setChatMessages((prev) => [
        ...prev,
        { sender: 'ai', text: data.text || 'No response returned from AI service.' },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        { sender: 'ai', text: err.message || 'AI Advisor is unavailable. Verify GEMINI_API_KEY configuration.' },
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  const handleEvaluateDropoutRisk = async () => {
    const student = students.find((s) => s.id === (riskStudentId || students[0]?.id));
    if (!student) return;

    setIsEvaluatingRisk(true);
    setRiskAssessment(null);

    try {
      const data = await apiFetch('/api/ai/predict-risk', {
        method: 'POST',
        body: JSON.stringify({
          studentName: student.fullName,
          regNo: student.regNo,
          cbetLevel: student.cbetLevel,
          feeBalance: student.feeBalance,
          gpa: student.gpa,
        }),
      });
      setRiskAssessment(data.text || 'Analysis complete.');
    } catch (err: any) {
      setRiskAssessment(err.message || 'Failed to compute advisory risk report.');
    } finally {
      setIsEvaluatingRisk(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#4A2C11] via-slate-900 to-emerald-950 p-6 rounded-3xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-400/20 border border-amber-400/40 text-amber-300 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Server-Side Gemini AI Advisory Suite</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            VATC Institutional AI Intelligence Hub
          </h2>
          <p className="text-xs text-slate-300">
            Advisory retention analytics and TVET CBET curriculum support. Official academic and financial decisions require authorized staff approval.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col h-[520px]">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                VATC Copilot AI Advisor
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Advisory Only</span>
            </span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#4A2C11] text-white rounded-br-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {isAsking && (
              <div className="text-xs text-emerald-600 font-semibold animate-pulse italic">
                Analyzing VATC knowledge context...
              </div>
            )}
          </div>

          <form onSubmit={handleSendQuery} className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask about TVET CBET units, SCA coffee cupping, or institutional workflows..."
              className="flex-1 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button type="submit" disabled={isAsking} className="p-2.5 bg-[#4A2C11] text-white rounded-xl hover:bg-[#5D3A1A] cursor-pointer">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              Trainee Retention Risk Advisor
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Select Trainee</label>
              <select
                value={riskStudentId || students[0]?.id || ''}
                onChange={(e) => setRiskStudentId(e.target.value)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} (GPA: {Number(s.gpa || 0).toFixed(2)} | Bal: KES {Number(s.feeBalance || 0).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleEvaluateDropoutRisk}
              disabled={isEvaluatingRisk}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isEvaluatingRisk ? 'Analyzing Indicators...' : 'Generate Advisory Report'}</span>
            </button>

            {riskAssessment && (
              <div className="p-3.5 bg-slate-900 text-amber-300 rounded-xl text-xs font-mono leading-relaxed whitespace-pre-wrap border border-slate-800 max-h-72 overflow-y-auto">
                {riskAssessment}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
