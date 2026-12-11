import React from 'react';
import { useApp } from '../../context/AppContext';
import { Database, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { dbStatus, setAuthModalOpen, syncStatus } = useApp();

  return (
    <footer className="h-12 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 px-6 sm:px-8 flex items-center space-x-4 sm:space-x-6 text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-widest shrink-0 transition-colors">
      <div className="flex items-center space-x-2 text-[#2E7D32] dark:text-emerald-400">
        <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] dark:bg-emerald-400 animate-pulse"></span>
        <span>System Live</span>
      </div>

      {/* MongoDB Database Status Pill */}
      <button
        onClick={() => setAuthModalOpen(true)}
        className="flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline transition-all"
        title="Click to view MongoDB database auth & sync"
      >
        <Database className="w-3.5 h-3.5 text-[#2E7D32]" />
        <span>DB: {dbStatus.connected ? dbStatus.databaseName : 'MongoDB Engine Active'}</span>
      </button>

      {syncStatus && (
        <span className="hidden lg:inline text-emerald-600 dark:text-emerald-400 normal-case font-mono animate-pulse">
          {syncStatus}
        </span>
      )}

      <div className="flex-1"></div>

      <div className="flex items-center space-x-4">
        <span>v4.2.0 Enterprise</span>
        <span className="text-[#6F4E37] dark:text-amber-400 font-bold hidden sm:inline">
          Vibit Agricultural Training College (VATC) © 2026
        </span>
      </div>
    </footer>
  );
};

