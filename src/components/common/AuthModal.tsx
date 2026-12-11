import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { apiFetch } from '../../utils/apiClient';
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
  RefreshCw,
  KeyRound,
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
    pullFromDatabase,
    checkDbStatus,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Student');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Coffee Technology & Agronomy');
  const [consentGiven, setConsentGiven] = useState(true);

  // Password reset state
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [refreshingDb, setRefreshingDb] = useState(false);

  if (!authModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await loginUser(email, password);
    setLoading(false);
    if (res.success) {
      setMessage({ type: 'success', text: res.message });
      setTimeout(() => setAuthModalOpen(false), 900);
    } else {
      setMessage({ type: 'error', text: res.message });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentGiven) {
      setMessage({ type: 'error', text: 'Please accept the Kenya Data Protection Act (2019) privacy notice.' });
      return;
    }
    setLoading(true);
    setMessage(null);
    const res = await registerUser({
      email,
      pass: password,
      name,
      role,
      phone,
      department,
    });
    setLoading(false);
    if (res.success) {
      setMessage({ type: 'success', text: res.message });
      setTimeout(() => setAuthModalOpen(false), 900);
    } else {
      setMessage({ type: 'error', text: res.message });
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await apiFetch('/api/auth/request-reset', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      if (res.devResetToken) {
        setResetToken(res.devResetToken);
      }
      setResetStep('confirm');
      setMessage({
        type: 'success',
        text: res.devResetToken
          ? `Reset token issued (Dev Preview): ${res.devResetToken}`
          : res.message,
      });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      setMessage({ type: 'success', text: res.message });
      setResetStep('request');
      setMode('login');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string, label: string) => {
    setLoading(true);
    setMessage(null);
    const res = await loginUser(demoEmail, 'password123');
    setLoading(false);
    if (res.success) {
      setMessage({ type: 'success', text: `Signed in as ${label}` });
      setTimeout(() => setAuthModalOpen(false), 700);
    } else {
      setMessage({ type: 'error', text: res.message });
    }
  };

  const handleManualPull = async () => {
    setRefreshingDb(true);
    const res = await pullFromDatabase();
    setRefreshingDb(false);
    setMessage({ type: res.success ? 'success' : 'error', text: res.message });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden relative my-8">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 text-gray-300 hover:text-white z-10 p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* VATC Branded Header */}
        <div className="p-6 bg-gradient-to-r from-[#4A2C11] to-emerald-900 text-white relative">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#4A2C11] flex items-center justify-center font-black text-xl border border-amber-200 shadow-sm">
              V
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">VATC Institutional Portal</h2>
              <p className="text-xs text-amber-200">Vibit Agricultural Training College • Secure Auth</p>
            </div>
          </div>

          <div className="mt-3 bg-black/25 backdrop-blur-md rounded-lg p-2.5 text-xs flex items-center justify-between border border-white/10">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-amber-300" />
              <div>
                <span className="font-bold text-white block">
                  {dbStatus.connected ? `MongoDB Atlas: ${dbStatus.databaseName}` : dbStatus.storageType}
                </span>
                <span className="text-[10px] text-emerald-200 block">
                  Bcrypt + HMAC Bearer Session Protection
                </span>
              </div>
            </div>
            <button
              onClick={checkDbStatus}
              title="Refresh database connection status"
              className="p-1 hover:bg-white/20 rounded transition-colors text-amber-200 hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isLoggedIn && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-gray-900 dark:text-slate-100">Signed in as {activeUser.name}</p>
                <p className="text-gray-500 dark:text-slate-400 font-mono">
                  {activeUser.email} ({activeUser.role})
                </p>
              </div>
            </div>
            <button
              onClick={logoutUser}
              className="px-3 py-1 bg-rose-100 hover:bg-rose-200 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-bold rounded-lg transition-colors cursor-pointer"
            >
              Log Out
            </button>
          </div>
        )}

        <div className="p-6 space-y-5">
          {/* Tab Switcher */}
          <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => { setMode('login'); setMessage(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-[#4A2C11] dark:text-amber-400 shadow-sm'
                  : 'text-gray-500 dark:text-slate-400'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              onClick={() => { setMode('register'); setMessage(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-slate-900 text-[#4A2C11] dark:text-amber-400 shadow-sm'
                  : 'text-gray-500 dark:text-slate-400'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Student / Portal Reg</span>
            </button>
            <button
              onClick={() => { setMode('reset'); setMessage(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                mode === 'reset'
                  ? 'bg-white dark:bg-slate-900 text-[#4A2C11] dark:text-amber-400 shadow-sm'
                  : 'text-gray-500 dark:text-slate-400'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {message && (
            <div
              className={`p-3 rounded-lg text-xs font-medium flex items-center space-x-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              )}
              <span className="break-all">{message.text}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. superadmin@vatc.ac.ke"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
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
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Sign In to VATC ERP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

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
                    placeholder="Enter your full name"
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
                    placeholder="e.g. trainee@vatc.ac.ke"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">Portal Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-2.5 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 font-bold text-gray-900 dark:text-slate-100"
                  >
                    <option value="Student">Student</option>
                    <option value="Parent / Guardian">Parent / Guardian</option>
                    <option value="Guest">Applicant / Guest</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <label className="flex items-start space-x-2 text-[11px] text-gray-600 dark:text-slate-400 pt-1">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 rounded"
                />
                <span>
                  I consent to VATC processing my academic & financial records under the{' '}
                  <strong>Kenya Data Protection Act, 2019</strong>.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Create Secured Account</span>}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <div className="space-y-3">
              {resetStep === 'request' ? (
                <form onSubmit={handleRequestReset} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">
                      Registered Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@vatc.ac.ke"
                      className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {loading ? 'Issuing Token...' : 'Request Password Reset Token'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">
                      Reset Token
                    </label>
                    <input
                      type="text"
                      required
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {loading ? 'Updating...' : 'Set New Password'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Institutional Seeded Accounts Quick Login */}
          <div className="pt-2 border-t border-gray-200 dark:border-slate-800 space-y-2">
            <p className="text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
              Quick Institutional Sign-In (Bcrypt Verified)
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => handleQuickDemoLogin('superadmin@vatc.ac.ke', 'Super Admin')}
                className="p-2 bg-amber-50 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-amber-200 dark:border-slate-700 text-left transition-colors cursor-pointer"
              >
                <span className="font-bold text-[#4A2C11] dark:text-amber-400 block">Super Admin</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">superadmin@vatc.ac.ke</span>
              </button>

              <button
                onClick={() => handleQuickDemoLogin('principal@vatc.ac.ke', 'Principal')}
                className="p-2 bg-amber-50 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-amber-200 dark:border-slate-700 text-left transition-colors cursor-pointer"
              >
                <span className="font-bold text-[#4A2C11] dark:text-amber-400 block">Principal</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">principal@vatc.ac.ke</span>
              </button>

              <button
                onClick={() => handleQuickDemoLogin('bursar@vatc.ac.ke', 'Finance Officer')}
                className="p-2 bg-amber-50 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-amber-200 dark:border-slate-700 text-left transition-colors cursor-pointer"
              >
                <span className="font-bold text-[#4A2C11] dark:text-amber-400 block">Finance Officer</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">bursar@vatc.ac.ke</span>
              </button>

              <button
                onClick={() => handleQuickDemoLogin('student@vatc.ac.ke', 'Student')}
                className="p-2 bg-amber-50 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg border border-amber-200 dark:border-slate-700 text-left transition-colors cursor-pointer"
              >
                <span className="font-bold text-[#4A2C11] dark:text-amber-400 block">Student</span>
                <span className="text-[10px] text-gray-500 dark:text-slate-400 font-mono">student@vatc.ac.ke</span>
              </button>
            </div>
          </div>

          {isLoggedIn && (
            <div className="p-3 bg-gray-50 dark:bg-slate-800/80 rounded-xl border border-gray-200 dark:border-slate-700/80 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <div>
                  <p className="font-bold text-gray-800 dark:text-slate-200">Live Database Refresh</p>
                  <p className="text-[10px] text-gray-500 dark:text-slate-400">Pull latest normalized collections</p>
                </div>
              </div>
              <button
                onClick={handleManualPull}
                disabled={refreshingDb}
                className="px-3 py-1.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-bold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
              >
                {refreshingDb ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <span>Refresh</span>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
