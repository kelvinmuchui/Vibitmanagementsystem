import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, Bot, AlertTriangle, Send, CheckCircle2, UserCheck, Calendar } from 'lucide-react';

export const AIStudioHubModule: React.FC = () => {
  const { students } = useApp();

  // Chat State
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: "Jambo! I am the VBIT Institutional AI Advisor, powered by Gemini 3.6 Flash on Cloud Run. How can I assist you with CBET curricula, SCA cupping standards, student dropout risk, or institution management today?"
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  // Risk Predictor State
  const [riskStudentId, setRiskStudentId] = useState(students[0]?.id || 'std-102');
  const [riskAssessment, setRiskAssessment] = useState<string | null>(null);
  const [isEvaluatingRisk, setIsEvaluatingRisk] = useState(false);

  const handleSendQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    const userText = inputQuery;
    setInputQuery('');
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setIsAsking(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userText })
      });

      const data = await response.json();
      if (data.success) {
        setChatMessages(prev => [...prev, { sender: 'ai', text: data.text }]);
      } else {
        setChatMessages(prev => [...prev, { sender: 'ai', text: 'Error connecting to Gemini AI engine.' }]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'ai', text: 'Server error processing AI query.' }]);
    } finally {
      setIsAsking(false);
    }
  };

  const handleEvaluateDropoutRisk = async () => {
    const student = students.find(s => s.id === riskStudentId);
    if (!student) return;

    setIsEvaluatingRisk(true);
    setRiskAssessment(null);

    try {
      const response = await fetch('/api/ai/predict-risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: student.fullName,
          regNo: student.regNo,
          attendanceRate: 72,
          feeBalance: student.feeBalance,
          gpa: student.gpa
        })
      });

      const data = await response.json();
      if (data.success) {
        setRiskAssessment(data.text);
      } else {
        setRiskAssessment('Failed to calculate dropout risk.');
      }
    } catch (err) {
      setRiskAssessment('Server error calculating risk.');
    } finally {
      setIsEvaluatingRisk(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-amber-950 p-6 rounded-3xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-400/20 border border-amber-400/40 text-amber-300 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Server-Side Gemini 3.6 Flash Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            VBIT Institutional AI Intelligence Suite
          </h2>
          <p className="text-xs text-slate-300">
            Real-time server-side predictive analytics, automated student dropout risk detection, and natural language TVET advisor.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Chatbot Interface */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col h-[520px]">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                VBIT Copilot AI Chatbot
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Gemini 3.6 Flash</span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-emerald-800 text-white rounded-br-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {isAsking && (
              <div className="text-xs text-emerald-600 font-semibold animate-pulse italic">
                Gemini AI is analyzing coffee data & responding...
              </div>
            )}
          </div>

          <form onSubmit={handleSendQuery} className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2">
            <input
              type="text"
              value={inputQuery}
              onChange={e => setInputQuery(e.target.value)}
              placeholder="Ask anything about TVET Level 6, Coffee Cupping, or M-Pesa billing..."
              className="flex-1 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={isAsking}
              className="p-2.5 bg-emerald-800 text-white rounded-xl hover:bg-emerald-900 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right: AI Dropout Risk Predictor */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              Predictive AI Dropout Risk Predictor
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Select Candidate Student</label>
              <select
                value={riskStudentId}
                onChange={e => setRiskStudentId(e.target.value)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} (GPA: {s.gpa.toFixed(2)} | Fee Bal: KES {s.feeBalance.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleEvaluateDropoutRisk}
              disabled={isEvaluatingRisk}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isEvaluatingRisk ? 'Evaluating AI Model...' : 'Run Gemini Dropout Analysis'}</span>
            </button>

            {riskAssessment && (
              <div className="p-3.5 bg-slate-900 text-amber-300 rounded-xl text-xs font-mono leading-relaxed whitespace-pre-wrap border border-slate-800 max-h-64 overflow-y-auto">
                {riskAssessment}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
