import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  Lock,
  Mail,
  User,
  ShieldCheck,
  Database,
  CheckCircle2,
  AlertCircle,
  X,
  LogIn,
  UserPlus,
  ArrowRight,
  Server,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    isLoggedIn,
    activeUser,
    dbStatus,
    loginUser,
    registerUser,
    logoutUser,
    saveToMongoDB,
    checkDbStatus
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Student');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [savingDb, setSavingDb] = useState(false);

  if (!authModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await loginUser(email, password);
    setLoading(false);
    if (res.success) {
      setMessage({ type: 'success', text: res.message });
      setTimeout(() => setAuthModalOpen(false), 1200);
    } else {
      setMessage({ type: 'error', text: res.message });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await registerUser({
      email,
      pass: password,
      name,
      role,
      phone,
      department
    });
    setLoading(false);
    if (res.success) {
      setMessage({ type: 'success', text: res.message });
      setTimeout(() => setAuthModalOpen(false), 1200);
    } else {
      setMessage({ type: 'error', text: res.message });
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoRole: UserRole) => {
    setLoading(true);
    setMessage(null);
    const res = await loginUser(demoEmail, 'password123');
    setLoading(false);
    if (res.success) {
      setMessage({ type: 'success', text: `Logged in as ${demoRole}` });
      setTimeout(() => setAuthModalOpen(false), 1000);
    } else {
      // Fallback register and login
      await registerUser({
        email: demoEmail,
        pass: 'password123',
        name: `Demo ${demoRole}`,
        role: demoRole,
        department: 'VBIT TVET Institution'
      });
      setAuthModalOpen(false);
    }
  };

  const handleManualSync = async () => {
    setSavingDb(true);
    const res = await saveToMongoDB();
    setSavingDb(false);
    if (res.success) {
      setMessage({ type: 'success', text: res.message });
    } else {
      setMessage({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden relative my-8">
        
        {/* Modal Close Button */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 z-10 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-800 to-[#2E7D32] text-white relative">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center font-bold text-xl border border-white/20">
              V
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">VBIT Authentication Portal</h2>
              <p className="text-xs text-emerald-100">MongoDB Database Account Engine</p>
            </div>
          </div>

          {/* Database Banner Status */}
          <div className="mt-3 bg-black/20 backdrop-blur-md rounded-lg p-2.5 text-xs flex items-center justify-between border border-white/10">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-amber-300" />
              <div>
                <span className="font-bold text-white block">
                  {dbStatus.connected ? `Connected: ${dbStatus.databaseName}` : 'MongoDB Persistence Engine'}
                </span>
                <span className="text-[10px] text-emerald-200 block">
                  {dbStatus.storageType}
                </span>
              </div>
            </div>
            <button
              onClick={checkDbStatus}
              title="Refresh database connection status"
              className="p-1 hover:bg-white/20 rounded transition-colors text-emerald-200 hover:text-white"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Currently Logged In Banner if active */}
        {isLoggedIn && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#2E7D32] dark:text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-gray-900 dark:text-slate-100">Logged in as {activeUser.name}</p>
                <p className="text-gray-500 dark:text-slate-400 font-mono">{activeUser.email} ({activeUser.role})</p>
              </div>
            </div>
            <button
              onClick={logoutUser}
              className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-950 dark:hover:bg-red-900 dark:text-red-300 font-bold rounded-lg transition-colors"
            >
              Log Out
            </button>
          </div>
        )}

        {/* Modal Body & Tabs */}
        <div className="p-6 space-y-5">
          {/* Auth Tab Switcher */}
          <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => { setMode('login'); setMessage(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-[#2E7D32] dark:text-emerald-400 shadow-sm'
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-800'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login to Account</span>
            </button>
            <button
              onClick={() => { setMode('register'); setMessage(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                mode === 'register'
                  ? 'bg-white dark:bg-slate-900 text-[#2E7D32] dark:text-emerald-400 shadow-sm'
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-800'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create MongoDB Account</span>
            </button>
          </div>

          {/* Form Alert Message */}
          {message && (
            <div
              className={`p-3 rounded-lg text-xs font-medium flex items-center space-x-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#2E7D32] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* Login Form */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. superadmin@vbit.ac.ke"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 focus:ring-2 focus:ring-[#2E7D32] text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 focus:ring-2 focus:ring-[#2E7D32] text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Authenticate & Access System</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Register Form */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Kelvin Muichu"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. user@vbit.ac.ke"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-2.5 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 font-bold text-gray-900 dark:text-slate-100"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Principal">Principal</option>
                    <option value="Trainer / Lecturer">Trainer / Lecturer</option>
                    <option value="Student">Student</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#2E7D32] hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Store User in MongoDB</span>}
              </button>
            </form>
          )}

          {/* Fast One-Click Demo Logins */}
          <div className="pt-2 border-t border-gray-200 dark:border-slate-800 space-y-2">
            <p className="text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
              Quick Role Authentication
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => handleQuickDemoLogin('superadmin@vbit.ac.ke', 'Super Admin')}
                className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-emerald-200 dark:border-slate-700 text-left transition-colors"
              >
                <span className="font-bold text-[#2E7D32] dark:text-emerald-400 block">Super Admin</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">superadmin@vbit.ac.ke</span>
              </button>

              <button
                onClick={() => handleQuickDemoLogin('principal@vbit.ac.ke', 'Principal')}
                className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-emerald-200 dark:border-slate-700 text-left transition-colors"
              >
                <span className="font-bold text-[#2E7D32] dark:text-emerald-400 block">Principal</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">principal@vbit.ac.ke</span>
              </button>

              <button
                onClick={() => handleQuickDemoLogin('lecturer@vbit.ac.ke', 'Trainer / Lecturer')}
                className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-emerald-200 dark:border-slate-700 text-left transition-colors"
              >
                <span className="font-bold text-[#2E7D32] dark:text-emerald-400 block">Lecturer</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">lecturer@vbit.ac.ke</span>
              </button>

              <button
                onClick={() => handleQuickDemoLogin('student@vbit.ac.ke', 'Student')}
                className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-emerald-200 dark:border-slate-700 text-left transition-colors"
              >
                <span className="font-bold text-[#2E7D32] dark:text-emerald-400 block">Student</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">student@vbit.ac.ke</span>
              </button>
            </div>
          </div>

          {/* Database Sync Actions */}
          <div className="p-3 bg-gray-50 dark:bg-slate-800/80 rounded-xl border border-gray-200 dark:border-slate-700/80 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-gray-800 dark:text-slate-200">MongoDB Data Synchronization</p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400">Save current institution records to MongoDB</p>
              </div>
            </div>
            <button
              onClick={handleManualSync}
              disabled={savingDb}
              className="px-3 py-1.5 bg-[#2E7D32] hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors flex items-center space-x-1"
            >
              {savingDb ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <span>Sync Now</span>}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
