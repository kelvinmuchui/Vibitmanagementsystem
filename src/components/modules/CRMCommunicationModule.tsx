import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import { VoiceFieldReportRecorder } from '../common/VoiceFieldReportRecorder';
import { MessageSquare, Send, Mail, Mic, CheckCircle2, AlertTriangle, X } from 'lucide-react';

export const CRMCommunicationModule: React.FC = () => {
  const { admissions, hasPermission } = useApp();
  const canEdit = hasPermission('crm-comm', 'canEdit');

  const [activeTab, setActiveTab] = useState<'sms' | 'email' | 'voice'>('sms');
  const [smsMessage, setSmsMessage] = useState(
    'VATC NOTICE: September 2026 Diploma & Craft Certificate intake for Coffee Technology and Agribusiness is open. Apply via the Vibit Agricultural Training College portal.'
  );
  const [recipientGroup, setRecipientGroup] = useState('All Active Students');
  const [emailSubject, setEmailSubject] = useState('VATC Academic & Fee Update');
  const [emailBody, setEmailBody] = useState('Dear Trainee / Guardian, please review your updated semester timetable and fee portal on the VATC ERP.');

  const [gatewayStatus, setGatewayStatus] = useState<{
    smsConfigured: boolean;
    emailConfigured: boolean;
    smsEnv?: string;
    senderId?: string;
  }>({ smsConfigured: false, emailConfigured: false });
  const [logs, setLogs] = useState<any[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadCommsData = async () => {
    try {
      const [stRes, logRes] = await Promise.all([
        apiFetch('/api/communications/status'),
        apiFetch('/api/communications/logs').catch(() => ({ logs: [] })),
      ]);
      setGatewayStatus(stRes);
      setLogs(logRes.logs || []);
    } catch {
      // ignore initial timing
    }
  };

  useEffect(() => {
    loadCommsData();
  }, []);

  const handleSendBulkSms = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setNotice(null);
    try {
      const res = await apiFetch('/api/communications/sms', {
        method: 'POST',
        body: JSON.stringify({ recipientGroup, message: smsMessage }),
      });
      await loadCommsData();
      setNotice({
        type: 'success',
        text: `SMS Broadcast logged (${res.log.status}) for ${res.log.recipientsCount} recipients. ${res.log.providerResponse || ''}`,
      });
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'SMS broadcast failed.' });
    } finally {
      setIsSending(false);
    }
  };

  const handleSendBulkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setNotice(null);
    try {
      const res = await apiFetch('/api/communications/email', {
        method: 'POST',
        body: JSON.stringify({ recipientGroup, subject: emailSubject, body: emailBody }),
      });
      await loadCommsData();
      setNotice({
        type: 'success',
        text: `Email dispatch logged (${res.log.status}) for ${res.log.recipientsCount} recipients. ${res.log.providerResponse || ''}`,
      });
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Email dispatch failed.' });
    } finally {
      setIsSending(false);
    }
  };

  const handleForwardVoiceReportToSms = (reportText: string) => {
    setSmsMessage(reportText);
    setActiveTab('sms');
    setNotice({
      type: 'success',
      text: 'Field report loaded into the SMS terminal and ready to send.',
    });
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            notice.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-300 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/80 border-rose-300 text-rose-900 dark:text-rose-200'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <MessageSquare className="w-4 h-4" />
            <span>VATC CRM & Automated Communications Gateway</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Africa's Talking SMS, SMTP Email & Voice Field Reporter
          </h2>
        </div>

        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('sms')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'sms' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-emerald-600" />
            <span>SMS Gateway</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('email')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'email' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Mail className="w-3.5 h-3.5 text-blue-600" />
            <span>Email Dispatch</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('voice')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'voice' ? 'bg-amber-500 text-slate-950 font-extrabold' : 'text-slate-500'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Voice Field Reports</span>
          </button>
        </div>
      </div>

      {activeTab === 'voice' && <VoiceFieldReportRecorder onForwardToSms={handleForwardVoiceReportToSms} />}

      {activeTab !== 'voice' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sender Terminal */}
          <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs">
              <span className="font-bold text-amber-300">
                {activeTab === 'sms' ? "Africa's Talking SMS Terminal" : 'Institutional SMTP Mailer'}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  (activeTab === 'sms' ? gatewayStatus.smsConfigured : gatewayStatus.emailConfigured)
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                    : 'bg-amber-950 text-amber-300 border border-amber-700'
                }`}
              >
                {(activeTab === 'sms' ? gatewayStatus.smsConfigured : gatewayStatus.emailConfigured) ? 'Gateway Configured' : 'Queue Mode (.env needed)'}
              </span>
            </div>

            {activeTab === 'sms' ? (
              <form onSubmit={handleSendBulkSms} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Target Recipient Group</label>
                  <select value={recipientGroup} onChange={(e) => setRecipientGroup(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-semibold">
                    <option value="All Active Students">All Active Students</option>
                    <option value="Guardians with Outstanding Fees">Guardians with Outstanding Fees</option>
                    <option value="Level 6 Diploma Students">Level 6 Diploma Students</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">SMS Text ({smsMessage.length} chars)</label>
                  <textarea rows={4} required value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-emerald-300 font-mono text-xs" />
                </div>
                <button
                  type="submit"
                  disabled={isSending || !canEdit}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 font-bold rounded-xl flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-amber-300" />
                  <span>{isSending ? 'Dispatching...' : 'Send SMS Broadcast'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSendBulkEmail} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Recipient Group</label>
                  <select value={recipientGroup} onChange={(e) => setRecipientGroup(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-semibold">
                    <option value="All Students">All Students & Guardians</option>
                    <option value="Faculty & Staff">Faculty & Staff</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Subject</label>
                  <input type="text" required value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Message Body</label>
                  <textarea rows={4} required value={emailBody} onChange={(e) => setEmailBody(e.target.value)} className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs" />
                </div>
                <button
                  type="submit"
                  disabled={isSending || !canEdit}
                  className="w-full py-2.5 bg-blue-700 hover:bg-blue-600 disabled:opacity-50 font-bold rounded-xl flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>{isSending ? 'Queueing Email...' : 'Dispatch Email Broadcast'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Delivery Logs & Admissions Lead Queue */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-slate-500">
                Real-Time Communication Delivery Logs ({logs.length})
              </h3>
              {logs.length === 0 ? (
                <div className="p-6 text-center text-slate-400">No SMS or Email dispatches logged yet.</div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {logs.map((l) => (
                    <div key={l.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border flex justify-between items-start gap-3">
                      <div>
                        <div className="font-bold">
                          [{l.channel}] {l.recipientGroup} ({l.recipientsCount} recipients)
                        </div>
                        <div className="text-slate-600 dark:text-slate-300 mt-0.5">{l.subject || l.body}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{l.providerResponse}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          l.status === 'Sent' ? 'bg-emerald-100 text-emerald-800' : l.status === 'Failed' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-slate-500">
                Admissions Applicant Leads ({admissions.length})
              </h3>
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {admissions.slice(0, 6).map((adm) => (
                  <div key={adm.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border flex justify-between items-center">
                    <div>
                      <div className="font-bold">{adm.fullName} ({adm.appNumber})</div>
                      <div className="text-[11px] text-slate-500">{adm.program} • {adm.phone} • {adm.email}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                      {adm.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
