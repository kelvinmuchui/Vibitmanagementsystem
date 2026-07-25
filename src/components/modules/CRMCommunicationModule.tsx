import React, { useState } from 'react';
import { initialInquiries } from '../../data/mockData';
import { VoiceFieldReportRecorder } from '../common/VoiceFieldReportRecorder';
import { MessageSquare, Send, Mail, PhoneCall, CheckCircle2, Sparkles, Mic } from 'lucide-react';

export const CRMCommunicationModule: React.FC = () => {
  const [inquiries] = useState(initialInquiries);
  const [activeTab, setActiveTab] = useState<'sms' | 'voice'>('sms');
  const [smsMessage, setSmsMessage] = useState('VBIT ANNOUNCEMENT: September 2026 Diploma intake for Coffee Technology is now open. Apply online at vbit.ac.ke or reply to this SMS.');
  const [recipientGroup, setRecipientGroup] = useState('All Level 6 Diploma Students');
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [smsSuccessLog, setSmsSuccessLog] = useState<string | null>(null);

  const handleSendBulkSms = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingSms(true);
    setSmsSuccessLog(null);

    setTimeout(() => {
      setIsSendingSms(false);
      setSmsSuccessLog(`Bulk SMS dispatched via Africa's Talking SMS Gateway to 240 recipients in group '${recipientGroup}'. Delivery Rate: 100%.`);
    }, 1200);
  };

  const handleForwardVoiceReportToSms = (reportText: string) => {
    setSmsMessage(reportText);
    setActiveTab('sms');
    alert('📲 REPORT LOADED INTO BULK SMS TERMINAL!\n\nYour field report text has been placed in the SMS text area ready for broadcasting.');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <MessageSquare className="w-4 h-4" />
            <span>CRM & Automated Broadcast Communications</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Communication Gateway & Staff Voice Field Reporter
          </h2>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab('sms')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'sms'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-emerald-600" />
            <span>Bulk SMS & Inquiries</span>
          </button>

          <button
            onClick={() => setActiveTab('voice')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'voice'
                ? 'bg-amber-500 text-slate-950 shadow-sm font-extrabold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Mic className="w-3.5 h-3.5 animate-pulse" />
            <span>🎙️ Voice Field Reports</span>
          </button>
        </div>
      </div>

      {activeTab === 'voice' && (
        <VoiceFieldReportRecorder onForwardToSms={handleForwardVoiceReportToSms} />
      )}

      {activeTab === 'sms' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
          {/* Bulk SMS Sender Panel */}
          <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-amber-300 font-bold text-xs">
                <Send className="w-4 h-4 text-amber-300" />
                <span>Africa's Talking Bulk SMS Engine</span>
              </div>
            </div>

            <form onSubmit={handleSendBulkSms} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Target Audience Group</label>
                <select
                  value={recipientGroup}
                  onChange={e => setRecipientGroup(e.target.value)}
                  className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-semibold"
                >
                  <option value="All Level 6 Diploma Students">All Level 6 Diploma Students (120)</option>
                  <option value="All Level 5 Craft Certificate Students">All Level 5 Craft Certificate Students (80)</option>
                  <option value="Guardians with Outstanding Fees">Guardians with Outstanding Fees (45)</option>
                  <option value="New Applicant Inquiries">New Applicant Inquiries (65)</option>
                  <option value="Registered Cooperative Farmers">Registered Cooperative Farmers (350)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">SMS Message Content ({smsMessage.length} chars)</label>
                <textarea
                  rows={4}
                  value={smsMessage}
                  onChange={e => setSmsMessage(e.target.value)}
                  className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-emerald-300 font-mono text-xs leading-relaxed"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSendingSms}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-white"
              >
                <Send className="w-4 h-4 text-amber-300" />
                <span>{isSendingSms ? 'Transmitting via Africa\'s Talking...' : 'Send Bulk SMS Broadcast'}</span>
              </button>
            </form>

            {smsSuccessLog && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-[11px] text-emerald-300 font-mono leading-relaxed">
                {smsSuccessLog}
              </div>
            )}
          </div>

          {/* Admissions Inquiries CRM Queue */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Prospect Candidate Lead Queue ({inquiries.length})
            </h3>

            <div className="space-y-3">
              {inquiries.map(inq => (
                <div key={inq.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">{inq.prospectName}</div>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 rounded-full">
                      {inq.status}
                    </span>
                  </div>

                  <div className="text-slate-600 dark:text-slate-300 font-medium">"{inq.message}"</div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-700">
                    <span>Contact: {inq.phone} | {inq.email}</span>
                    <span>Target: {inq.interestedProgram}</span>
                    <span>{inq.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
