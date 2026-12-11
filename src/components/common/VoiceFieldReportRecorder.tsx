import React, { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../../utils/apiClient';
import { useApp } from '../../context/AppContext';
import {
  Mic,
  MicOff,
  Sparkles,
  Save,
  Trash2,
  MapPin,
  User,
  AlertCircle,
  CheckCircle2,
  FileText,
  Clock,
  Volume2,
  Share2,
  Tag
} from 'lucide-react';

export interface FieldReport {
  id: string;
  reporterName: string;
  stationLocation: string;
  category: 'Pest & Disease Alert' | 'Cherry Harvest Yield' | 'Farmer Training Workshop' | 'Equipment Maintenance' | 'General Inspection';
  priority: 'Normal' | 'High' | 'Urgent';
  rawTranscript: string;
  structuredReport: {
    summary: string;
    keyFindings: string[];
    actionRequired: string;
  };
  timestamp: string;
}

interface VoiceFieldReportRecorderProps {
  onForwardToSms?: (reportText: string) => void;
}

export const VoiceFieldReportRecorder: React.FC<VoiceFieldReportRecorderProps> = ({ onForwardToSms }) => {
  const { activeUser } = useApp();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0);

  // Form Metadata
  const [reporterName, setReporterName] = useState(activeUser?.name || '');
  const [stationLocation, setStationLocation] = useState('');
  const [category, setCategory] = useState<FieldReport['category']>('Pest & Disease Alert');
  const [priority, setPriority] = useState<FieldReport['priority']>('High');

  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [aiFormatting, setAiFormatting] = useState(false);
  const [structuredOutput, setStructuredOutput] = useState<{
    summary: string;
    keyFindings: string[];
    actionRequired: string;
  } | null>(null);

  const [savedReports, setSavedReports] = useState<FieldReport[]>([]);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
    apiFetch('/api/operations/field-reports')
      .then((res) => {
        if (res.success && Array.isArray(res.reports)) {
          setSavedReports(res.reports);
        }
      })
      .catch(() => {
        // leave empty if unauthenticated
      });
  }, []);

  // Handle Speech Recognition Toggle
  const startSpeechRecognition = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setSaveNotice('Browser Speech Recognition is unavailable here. Please type your field inspection notes directly below.');
      setTimeout(() => setSaveNotice(null), 5000);
      return;
    }

    setSpeechSupported(true);
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let finalChunk = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalChunk += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (finalChunk) {
          setTranscript(prev => (prev ? prev + ' ' + finalChunk : finalChunk));
          setInterimTranscript('');
        } else {
          setInterimTranscript(currentInterim);
        }
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateAudioLevel = () => {
          if (analyser) {
            analyser.getByteFrequencyData(dataArray);
            const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
            setAudioLevel(avg);
          }
          if (streamRef.current) {
            requestAnimationFrame(updateAudioLevel);
          }
        };
        updateAudioLevel();
      } catch {
        // microphone stream unavailable
      }
    } catch {
      setSpeechSupported(false);
      setSaveNotice('Could not access microphone speech recognition. Type your field notes in the transcript area.');
      setTimeout(() => setSaveNotice(null), 5000);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop error
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setAudioLevel(0);
  };

  const handleToggleRecord = () => {
    if (isRecording) {
      stopSpeechRecognition();
    } else {
      startSpeechRecognition();
    }
  };

  // AI Structure Report using server-side Gemini endpoint
  const handleAiFormatReport = async () => {
    if (!transcript.trim()) return;
    setAiFormatting(true);
    try {
      const prompt = `Summarize this field report from "${stationLocation || 'VATC Station'}" (${category}, Priority: ${priority}) into strict JSON with keys "summary" (string), "keyFindings" (array of 2-3 short strings), and "actionRequired" (string). Field notes:\n${transcript}`;
      const res = await apiFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt }),
      });
      const text = String(res.text || '');
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setStructuredOutput({
          summary: String(parsed.summary || transcript.slice(0, 120)),
          keyFindings: Array.isArray(parsed.keyFindings) ? parsed.keyFindings.map(String) : [],
          actionRequired: String(parsed.actionRequired || 'Pending review'),
        });
      } else {
        const sentences = transcript.split('.').map(s => s.trim()).filter(Boolean);
        setStructuredOutput({
          summary: sentences[0] || transcript.slice(0, 120),
          keyFindings: sentences.slice(1, 3),
          actionRequired: text.slice(0, 160) || `Follow up under ${category}`,
        });
      }
    } catch {
      const sentences = transcript.split('.').map(s => s.trim()).filter(Boolean);
      setStructuredOutput({
        summary: sentences[0] || transcript.slice(0, 120),
        keyFindings: sentences.slice(1, 3),
        actionRequired: `Follow up with ${category} team.`,
      });
    } finally {
      setAiFormatting(false);
    }
  };

  // Save Report directly to database
  const handleSaveReport = async () => {
    const raw = (transcript + (interimTranscript ? ' ' + interimTranscript : '')).trim();
    if (!raw) return;

    const payload = {
      reporterName: reporterName.trim() || activeUser?.name || 'Staff Member',
      stationLocation: stationLocation.trim() || 'VATC Campus',
      category,
      priority,
      rawTranscript: raw,
      structuredReport: structuredOutput || {
        summary: raw.slice(0, 120),
        keyFindings: [],
        actionRequired: 'Pending review',
      },
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };

    try {
      const res = await apiFetch('/api/operations/field-reports', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res.success && res.report) {
        setSavedReports(prev => [res.report, ...prev]);
        setTranscript('');
        setInterimTranscript('');
        setStructuredOutput(null);
        setSaveNotice('Field report saved to database.');
      } else {
        setSaveNotice(res.message || 'Failed to save field report.');
      }
    } catch (err: any) {
      setSaveNotice(err.message || 'Failed to save field report.');
    }
    setTimeout(() => setSaveNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {saveNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{saveNotice}</span>
        </div>
      )}
      {/* Voice Recording Console */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-stone-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className={`p-2.5 rounded-2xl transition-all ${isRecording ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-amber-500/20 text-amber-400'}`}>
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white flex items-center space-x-2">
                <span>Microphone Voice-to-Text Field Report Engine</span>
                {isRecording && (
                  <span className="px-2 py-0.5 bg-red-600/80 text-white text-[10px] font-extrabold uppercase rounded-full animate-bounce">
                    ● REC LIVE
                  </span>
                )}
              </h3>
              <p className="text-xs text-amber-200/80 font-medium">
                Dictate field notes hands-free in the coffee farm or wet mill laboratory.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {!speechSupported && (
              <span className="text-[11px] bg-amber-950/80 text-amber-300 px-3 py-1 rounded-xl border border-amber-800">
                Fallback Voice Mode Active
              </span>
            )}
          </div>
        </div>

        {/* Reporter Metadata Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-slate-400 font-bold mb-1 flex items-center space-x-1">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>Reporter Name / Role</span>
            </label>
            <input
              type="text"
              value={reporterName}
              onChange={e => setReporterName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-medium focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Location / Station</span>
            </label>
            <input
              type="text"
              value={stationLocation}
              onChange={e => setStationLocation(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-medium focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 flex items-center space-x-1">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>Report Category</span>
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-medium focus:outline-none focus:border-amber-500"
            >
              <option value="Pest & Disease Alert">Pest & Disease Alert</option>
              <option value="Cherry Harvest Yield">Cherry Harvest Yield</option>
              <option value="Farmer Training Workshop">Farmer Training Workshop</option>
              <option value="Equipment Maintenance">Equipment Maintenance</option>
              <option value="General Inspection">General Inspection</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1 flex items-center space-x-1">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Priority Level</span>
            </label>
            <select
              value={priority}
              onChange={e => setPriority(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-medium focus:outline-none focus:border-amber-500"
            >
              <option value="Normal">Normal Priority</option>
              <option value="High">High Priority</option>
              <option value="Urgent">Urgent / Emergency</option>
            </select>
          </div>
        </div>

        {/* Voice Dictation Interface Card */}
        <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleToggleRecord}
                className={`w-full sm:w-auto px-5 py-3 rounded-xl font-extrabold text-xs transition-all flex items-center justify-center space-x-2.5 shadow-lg ${
                  isRecording
                    ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse border border-red-400'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-300'
                }`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>STOP RECORDING VOICE</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-slate-950 animate-bounce" />
                    <span>START MICROPHONE VOICE INPUT</span>
                  </>
                )}
              </button>

              {transcript && (
                <button
                  type="button"
                  onClick={() => {
                    setTranscript('');
                    setInterimTranscript('');
                    setStructuredOutput(null);
                  }}
                  className="px-3 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all"
                  title="Clear Transcript"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Audio Waveform Meter */}
            <div className="flex items-center space-x-1 bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-800 w-full sm:w-auto justify-center">
              <Volume2 className="w-4 h-4 text-amber-400 mr-2" />
              {[12, 24, 18, 32, 10, 28, 40, 16, 22, 30].map((baseHeight, idx) => {
                const heightPercent = isRecording
                  ? Math.min(100, Math.max(15, baseHeight + (audioLevel * 0.8)))
                  : 15;
                return (
                  <div
                    key={idx}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      isRecording ? 'bg-amber-400' : 'bg-slate-700'
                    }`}
                    style={{ height: `${heightPercent}px` }}
                  />
                );
              })}
              <span className="text-[10px] font-mono text-slate-400 ml-2">
                {isRecording ? 'Listening...' : 'Mic Ready'}
              </span>
            </div>
          </div>

          {/* Transcript Box */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
              <span>VOICE-TO-TEXT DICTATED FIELD NOTES TRANSCRIPT</span>
              <span>{transcript.length} Characters</span>
            </div>

            <div className="relative">
              <textarea
                rows={4}
                value={transcript + (interimTranscript ? ' ' + interimTranscript : '')}
                onChange={e => setTranscript(e.target.value)}
                placeholder="Click 'START MICROPHONE VOICE INPUT' above and speak your field report aloud... (or type notes manually)"
                className="w-full p-3.5 bg-slate-900/90 border border-slate-800 rounded-xl text-emerald-300 font-mono text-xs leading-relaxed focus:outline-none focus:border-amber-500 placeholder-slate-600"
              />
              {interimTranscript && (
                <span className="absolute bottom-3 right-3 px-2 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] font-mono rounded-md">
                  transcribing...
                </span>
              )}
            </div>
          </div>

          {/* AI Formatting & Save Controls */}
          {transcript && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleAiFormatReport}
                disabled={aiFormatting}
                className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-1.5"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{aiFormatting ? 'Structuring Report with AI...' : '✨ Auto-Structure with AI'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveReport}
                className="w-full sm:w-auto px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Report to CRM Log</span>
              </button>
            </div>
          )}

          {/* AI Structured Preview Card */}
          {structuredOutput && (
            <div className="p-4 bg-indigo-950/60 border border-indigo-700/80 rounded-2xl text-white space-y-2.5 animate-in fade-in duration-200">
              <div className="flex items-center space-x-2 text-indigo-300 font-extrabold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>AI Structured Field Summary</span>
              </div>
              <p className="text-xs text-slate-200 font-medium">"{structuredOutput.summary}"</p>
              <div className="text-[11px] text-indigo-200 space-y-1 pt-1 border-t border-indigo-800">
                <div className="font-bold text-amber-300">Key Findings:</div>
                <ul className="list-disc list-inside space-y-0.5 pl-1">
                  {structuredOutput.keyFindings.map((kf, i) => (
                    <li key={i}>{kf}</li>
                  ))}
                </ul>
                <div className="font-bold text-amber-300 pt-1">Recommended Action:</div>
                <p className="text-slate-300">{structuredOutput.actionRequired}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Saved Voice Field Reports Feed */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
              Staff Voice Field Reports Log ({savedReports.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-bold">Synchronized in CRM</span>
        </div>

        <div className="space-y-4">
          {savedReports.map(rpt => (
            <div
              key={rpt.id}
              className="p-4 bg-slate-50/80 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700/80 pb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                    {rpt.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full ${
                      rpt.priority === 'Urgent'
                        ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border border-red-300 dark:border-red-800'
                        : rpt.priority === 'High'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    {rpt.priority} Priority
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{rpt.timestamp}</span>
                </div>
              </div>

              {/* Reporter Info */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300 font-medium">
                <span className="flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-amber-500" />
                  <span>{rpt.reporterName}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  <span>{rpt.stationLocation}</span>
                </span>
              </div>

              {/* Raw Dictated Transcript */}
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-emerald-300 leading-relaxed">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold block mb-1">
                  🎙️ Dictated Audio Transcript:
                </span>
                "{rpt.rawTranscript}"
              </div>

              {/* Structured AI Summary */}
              {rpt.structuredReport && (
                <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/40 rounded-xl border border-indigo-100 dark:border-indigo-900/60 text-xs space-y-1 text-slate-700 dark:text-slate-300">
                  <div className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>AI Action Plan:</span>
                  </div>
                  <p className="text-slate-800 dark:text-slate-200">{rpt.structuredReport.summary}</p>
                  <p className="text-emerald-700 dark:text-emerald-400 font-bold text-[11px] pt-1">
                    Required Action: {rpt.structuredReport.actionRequired}
                  </p>
                </div>
              )}

              {/* Actions: Forward to SMS Broadcast */}
              <div className="flex items-center justify-end space-x-2 pt-1">
                {onForwardToSms && (
                  <button
                    type="button"
                    onClick={() => {
                      const msg = `VATC FIELD REPORT ALERT [${rpt.priority.toUpperCase()}]: ${rpt.stationLocation} - ${rpt.rawTranscript.slice(0, 140)}`;
                      onForwardToSms(msg);
                    }}
                    className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-xs flex items-center space-x-1.5 border border-amber-300"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Forward to SMS Gateway</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
