import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Database, 
  ArrowUpFromLine, 
  ArrowDownToLine, 
  RefreshCw, 
  CheckCircle2, 
  Server,
  CloudCheck,
  Zap
} from 'lucide-react';

interface DatabaseSyncBarProps {
  moduleTitle?: string;
  compact?: boolean;
}

export const DatabaseSyncBar: React.FC<DatabaseSyncBarProps> = ({ moduleTitle, compact = false }) => {
  const { dbStatus, syncStatus, saveToMongoDB, pullFromDatabase, checkDbStatus } = useApp();
  const [isPushing, setIsPushing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [localFeedback, setLocalFeedback] = useState<string | null>(null);

  const handlePush = async () => {
    setIsPushing(true);
    setLocalFeedback('Pushing data to database...');
    try {
      const res = await saveToMongoDB();
      if (res.success) {
        setLocalFeedback(`✅ Data successfully pushed & saved to ${dbStatus.storageType || 'Database'}!`);
      } else {
        setLocalFeedback(`❌ Push error: ${res.message}`);
      }
    } catch (err: any) {
      setLocalFeedback(`❌ Push error: ${err.message}`);
    } finally {
      setIsPushing(false);
      setTimeout(() => setLocalFeedback(null), 5000);
    }
  };

  const handlePull = async () => {
    setIsPulling(true);
    setLocalFeedback('Pulling dataset from database...');
    try {
      const res = await pullFromDatabase();
      if (res.success) {
        setLocalFeedback(`✅ ${res.message}`);
      } else {
        setLocalFeedback(`❌ Pull error: ${res.message}`);
      }
    } catch (err: any) {
      setLocalFeedback(`❌ Pull error: ${err.message}`);
    } finally {
      setIsPulling(false);
      setTimeout(() => setLocalFeedback(null), 5000);
    }
  };

  return (
    <div className="bg-slate-900 text-white p-3.5 sm:p-4 rounded-2xl border border-slate-800 shadow-lg space-y-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: DB Connection Status */}
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
              <Database className="w-5 h-5" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                <CloudCheck className="w-3.5 h-3.5" /> Direct Database Connection
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-900/80 text-emerald-200 border border-emerald-700 font-mono">
                {dbStatus.connected ? 'ACTIVE & CONNECTED' : 'LOCAL ENGINE PERSISTENCE'}
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 mt-0.5">
              <span>{moduleTitle ? `${moduleTitle} • ` : ''}Database Sync & Verification</span>
              <span className="text-xs text-slate-400 font-normal">({dbStatus.storageType || 'MongoDB Atlas / Server DB'})</span>
            </h4>
          </div>
        </div>

        {/* Right: Push & Pull Database Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Pull from DB */}
          <button
            onClick={handlePull}
            disabled={isPulling || isPushing}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl border border-slate-700 transition-all disabled:opacity-50 active:scale-95 shadow-sm"
            title="Fetch and load latest students, lecturers & financial data directly from the Database"
          >
            <ArrowDownToLine className={`w-4 h-4 text-emerald-400 ${isPulling ? 'animate-bounce' : ''}`} />
            <span>{isPulling ? 'Pulling Data...' : 'Pull from DB'}</span>
          </button>

          {/* Push to DB */}
          <button
            onClick={handlePush}
            disabled={isPushing || isPulling}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all disabled:opacity-50 active:scale-95 border border-emerald-400"
            title="Push all new students, lecturers and registrations directly into the Database"
          >
            <ArrowUpFromLine className={`w-4 h-4 ${isPushing ? 'animate-bounce' : ''}`} />
            <span>{isPushing ? 'Pushing Data...' : 'Push to DB'}</span>
          </button>

          {/* Check / Refresh DB Status */}
          <button
            onClick={() => checkDbStatus()}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl border border-slate-700 transition-all"
            title="Check Database Connection Health"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sync Status / Verification Banner */}
      {(syncStatus || localFeedback) && (
        <div className="p-2.5 bg-emerald-950/90 border border-emerald-600/60 rounded-xl flex items-center space-x-2 text-xs text-emerald-200 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="font-semibold text-emerald-100">{localFeedback || syncStatus}</span>
        </div>
      )}
    </div>
  );
};
