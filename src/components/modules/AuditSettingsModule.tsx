import React from 'react';
import { useApp } from '../../context/AppContext';
import { ExportButtons } from '../common/ExportButtons';
import { ShieldCheck, Lock, FileText, CheckCircle2, KeyRound, Database, RefreshCw, ArrowUpRight } from 'lucide-react';

export const AuditSettingsModule: React.FC = () => {
  const { auditLogs, dbStatus, saveToMongoDB, setAuthModalOpen } = useApp();
  const [syncing, setSyncing] = React.useState(false);
  const [syncMsg, setSyncMsg] = React.useState<string | null>(null);

  const handleManualSync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    const res = await saveToMongoDB();
    setSyncing(false);
    setSyncMsg(res.message);
  };

  const rbacRoles = [
    { role: 'System Administrator', permissions: ['Full System Root', 'User Provisioning', 'Database Schema', 'Audit Logs'] },
    { role: 'Registrar of Academics', permissions: ['Student Admissions', 'Enrolment', 'Transcripts', 'Graduation'] },
    { role: 'Chief Q-Grader / Agronomist', permissions: ['SCA Cupping Scorecards', 'Coffee Nursery Batches', 'Farm Plots'] },
    { role: 'Finance Director', permissions: ['M-Pesa STK Push', 'Fee Invoices', 'Bank Reconciliation', 'Payroll'] },
    { role: 'TVET Student', permissions: ['View Digital ID', 'Course Materials', 'Pay Fees', 'View Timetable'] }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Cybersecurity & Governance Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            Role-Based Access Control (RBAC) & Audit Logs
          </h2>
        </div>

        <ExportButtons title="VBIT_Audit_Logs" data={auditLogs} />
      </div>

      {/* MongoDB Database Banner Card */}
      <div className="p-5 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
              <Database className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-base text-white">MongoDB Atlas Enterprise Storage Engine</h3>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  dbStatus.connected ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {dbStatus.connected ? 'Connected' : 'Active Engine'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {dbStatus.storageType} • Database: <span className="font-mono text-emerald-300">{dbStatus.databaseName}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleManualSync}
              disabled={syncing}
              className="px-4 py-2 bg-[#2E7D32] hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center space-x-2"
            >
              {syncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              <span>Sync All Data to MongoDB</span>
            </button>

            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-colors flex items-center space-x-1"
            >
              <span>User Accounts</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {syncMsg && (
          <div className="p-3 bg-emerald-950/80 border border-emerald-700/80 rounded-xl text-xs font-bold text-emerald-300 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{syncMsg}</span>
          </div>
        )}
      </div>

      {/* Kenya Data Protection Act Banner */}
      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-950 dark:text-emerald-200">
        <div className="flex items-center space-x-3">
          <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <div className="font-bold text-sm">Kenya Data Protection Act (2019) Compliance Active</div>
            <div className="text-[11px] text-emerald-800 dark:text-emerald-300">
              PII data (National IDs, Phone numbers, Student Records) is encrypted with AES-256 at rest and TLS 1.3 in transit.
            </div>
          </div>
        </div>

        <span className="px-3 py-1 bg-emerald-700 text-white font-bold rounded-full text-[10px]">
          100% Compliant
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RBAC Matrix */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Role-Based Access Control (RBAC)
          </h3>

          <div className="space-y-3 text-xs">
            {rbacRoles.map((r, idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-bold text-slate-900 dark:text-slate-100">{r.role}</div>
                <div className="flex flex-wrap gap-1">
                  {r.permissions.map((p, pIdx) => (
                    <span key={pIdx} className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 rounded-md text-[10px] font-semibold">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Logs Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Real-Time Institutional Audit Trail Logs ({auditLogs.length})
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3">User & Role</th>
                  <th className="p-3">Action Details</th>
                  <th className="p-3">IP Address</th>
                  <th className="p-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {auditLogs.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{a.userName}</td>
                    <td className="p-3 font-semibold text-emerald-800 dark:text-emerald-400">{a.action}</td>
                    <td className="p-3 font-mono text-slate-400">{a.ipAddress}</td>
                    <td className="p-3 text-right text-slate-400">{a.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

