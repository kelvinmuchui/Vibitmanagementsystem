import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import { ROLE_PERMISSION_MATRIX } from '../../utils/rbacAbacMatrix';
import { ExportButtons } from '../common/ExportButtons';
import {
  ShieldCheck,
  Database,
  RefreshCw,
  ArrowUpRight,
  Download,
  Search,
  CheckCircle2,
  X,
  Users,
  UserPlus,
  Edit3,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { UserRole } from '../../types';

interface ManagedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  department?: string;
  studentRegNo?: string;
  status: 'Active' | 'Suspended';
  lastLoginAt?: string;
}

const ALL_23_ROLES = Object.keys(ROLE_PERMISSION_MATRIX) as UserRole[];

export const AuditSettingsModule: React.FC = () => {
  const { auditLogs, dbStatus, saveToMongoDB, setAuthModalOpen, activeRole, activeUser, pullFromDatabase } = useApp();
  const [syncing, setSyncing] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // User Accounts Management State
  const canViewUsers = ['Super Admin', 'ICT Administrator', 'Principal'].includes(activeRole);
  const canEditUsers = ['Super Admin', 'ICT Administrator'].includes(activeRole);
  const canDeleteUsers = activeRole === 'Super Admin';

  const [managedUsers, setManagedUsers] = useState<ManagedUser[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null);
  const [userSaving, setUserSaving] = useState(false);

  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState<UserRole>('Lecturer');
  const [uPhone, setUPhone] = useState('+254 700 000 000');
  const [uDept, setUDept] = useState('Coffee Technology & Agronomy');
  const [uRegNo, setURegNo] = useState('');
  const [uStatus, setUStatus] = useState<'Active' | 'Suspended'>('Active');
  const [uPassword, setUPassword] = useState('');

  const loadUsers = useCallback(async () => {
    if (!canViewUsers) return;
    try {
      const res = await apiFetch('/api/auth/users');
      if (res.success && Array.isArray(res.users)) {
        setManagedUsers(res.users);
      }
    } catch {
      // ignore if user role does not permit
    }
  }, [canViewUsers]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreateUser = () => {
    setEditingUser(null);
    setUName('');
    setUEmail('');
    setURole('Lecturer');
    setUPhone('+254 700 000 000');
    setUDept('Coffee Technology & Agronomy');
    setURegNo('');
    setUStatus('Active');
    setUPassword('');
    setIsUserModalOpen(true);
  };

  const openEditUser = (u: ManagedUser) => {
    setEditingUser(u);
    setUName(u.name);
    setUEmail(u.email);
    setURole(u.role);
    setUPhone(u.phone || '');
    setUDept(u.department || '');
    setURegNo(u.studentRegNo || '');
    setUStatus(u.status || 'Active');
    setUPassword('');
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setUserSaving(true);
    try {
      if (editingUser) {
        const payload: Record<string, any> = {
          name: uName.trim(),
          role: uRole,
          phone: uPhone.trim(),
          department: uDept.trim(),
          studentRegNo: uRegNo.trim(),
          status: uStatus,
        };
        if (uPassword.trim().length >= 6) {
          payload.password = uPassword.trim();
        }
        await apiFetch(`/api/auth/users/${editingUser.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setNotice({ type: 'success', text: `Updated user account ${editingUser.email} (${uRole}).` });
      } else {
        if (uPassword.trim().length < 6) {
          setNotice({ type: 'error', text: 'Password must be at least 6 characters.' });
          setUserSaving(false);
          return;
        }
        await apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: uName.trim(),
            email: uEmail.trim(),
            password: uPassword.trim(),
            role: uRole,
            phone: uPhone.trim(),
            department: uDept.trim(),
            studentRegNo: uRegNo.trim(),
            consentGiven: true,
          }),
        });
        setNotice({ type: 'success', text: `Created user account ${uEmail.trim()} as ${uRole}.` });
      }
      setIsUserModalOpen(false);
      await Promise.all([loadUsers(), pullFromDatabase()]);
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to save user account.' });
    } finally {
      setUserSaving(false);
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deletingUser) return;
    setUserSaving(true);
    setNotice(null);
    try {
      await apiFetch(`/api/auth/users/${deletingUser.id}`, { method: 'DELETE' });
      setNotice({ type: 'success', text: `Deleted user account ${deletingUser.email}.` });
      setDeletingUser(null);
      await Promise.all([loadUsers(), pullFromDatabase()]);
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to delete user account.' });
    } finally {
      setUserSaving(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return managedUsers;
    return managedUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [managedUsers, userSearch]);

  const handleManualSync = async () => {
    setSyncing(true);
    setNotice(null);
    const res = await saveToMongoDB();
    setSyncing(false);
    setNotice({ type: res.success ? 'success' : 'error', text: res.message });
  };

  const handleDownloadBackup = async () => {
    setDownloadingBackup(true);
    setNotice(null);
    try {
      const payload = await apiFetch('/api/operations/admin/backup');
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VATC_Database_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice({ type: 'success', text: 'Full institutional JSON backup downloaded.' });
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Backup export failed.' });
    } finally {
      setDownloadingBackup(false);
    }
  };

  const allRoles = useMemo(() => {
    const entries = Object.entries(ROLE_PERMISSION_MATRIX) as [UserRole, any][];
    return entries
      .map(([role, matrix]) => {
        const modules = Object.entries(matrix)
          .filter(([, p]: [string, any]) => p.canView)
          .map(([m, p]: [string, any]) => {
            const flags = [
              p.canEdit ? 'Edit' : null,
              p.canApprove ? 'Approve' : null,
              p.canDelete ? 'Delete' : null,
            ].filter(Boolean);
            return flags.length > 0 ? `${m} (${flags.join('/')})` : m;
          });
        return { role, modules };
      })
      .filter((r) => !roleFilter.trim() || r.role.toLowerCase().includes(roleFilter.toLowerCase()));
  }, [roleFilter]);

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
            <ShieldCheck className="w-4 h-4" />
            <span>VATC Cybersecurity, 23-Role RBAC & Audit Governance</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            User Accounts, Role-Based Access Control (23 Roles) & Audit Logs
          </h2>
        </div>

        <ExportButtons title="VATC_Audit_Logs" data={auditLogs} />
      </div>

      {/* Database & Backup Banner */}
      <div className="p-5 bg-gradient-to-r from-slate-900 via-[#4A2C11] to-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
              <Database className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-base">Institutional Persistence & Backup Engine</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500 text-slate-950">
                  {dbStatus.connected ? 'MongoDB Connected' : dbStatus.storageType}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Database: <span className="font-mono text-amber-300">{dbStatus.databaseName}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['Super Admin', 'Principal', 'ICT Administrator'].includes(activeRole) && (
              <button
                type="button"
                onClick={handleDownloadBackup}
                disabled={downloadingBackup}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{downloadingBackup ? 'Exporting...' : 'Download JSON Backup'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncing}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>Verify DB Connection</span>
            </button>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 flex items-center space-x-1 cursor-pointer"
            >
              <span>Account Session</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* System User Accounts CRUD Panel (Super Admin / ICT Admin) */}
      {canViewUsers && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  Institutional System User Accounts ({managedUsers.length})
                </h3>
                <p className="text-[11px] text-slate-500">
                  Create accounts across all 23 roles, edit credentials/roles/status, or revoke user access.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search user name, email, role..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>
              {canEditUsers && (
                <button
                  type="button"
                  onClick={openCreateUser}
                  className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-amber-300" />
                  <span>Create User Account</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b text-slate-500 uppercase font-semibold sticky top-0">
                <tr>
                  <th className="p-3">Name & Email</th>
                  <th className="p-3">Assigned Role</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((u) => {
                  const isSelf = activeUser?.email?.toLowerCase() === u.email.toLowerCase();
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-slate-100">
                          {u.name} {isSelf && <span className="text-[10px] text-amber-600 font-mono">(You)</span>}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">{u.email}</div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 font-bold text-[10px]">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">{u.department || 'General'}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1.5">
                        {canEditUsers && (
                          <button
                            type="button"
                            onClick={() => openEditUser(u)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg border border-amber-200 font-bold text-[11px] cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}
                        {canDeleteUsers && !isSelf && (
                          <button
                            type="button"
                            onClick={() => setDeletingUser(u)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 font-bold text-[11px] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Compliance Banner */}
      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-950 dark:text-emerald-200">
        <div className="flex items-center space-x-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <div className="font-bold text-sm">Kenya Data Protection Act (2019) & TVETA Audit Readiness</div>
            <div className="text-[11px] text-emerald-800 dark:text-emerald-300">
              Bearer JWT session revocation, bcrypt password hashing, server-side 23-role RBAC + ABAC scoping, and immutable financial audit logs active.
            </div>
          </div>
        </div>
        <span className="px-3 py-1 bg-emerald-700 text-white font-bold rounded-full text-[10px]">Active</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Complete 23-Role RBAC Matrix */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              23-Role RBAC Matrix ({allRoles.length})
            </h3>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter roles..."
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl text-xs"
            />
          </div>
          <div className="space-y-2.5 text-xs max-h-96 overflow-y-auto pr-1">
            {allRoles.map((r) => (
              <div key={r.role} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-bold text-slate-900 dark:text-slate-100">{r.role}</div>
                <div className="flex flex-wrap gap-1">
                  {r.modules.map((m) => (
                    <span key={m} className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 rounded-md text-[10px] font-semibold">
                      {m}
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
            Institutional Audit Trail Logs ({auditLogs.length})
          </h3>
          <div className="overflow-x-auto max-h-[430px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b text-slate-500 uppercase font-semibold sticky top-0">
                <tr>
                  <th className="p-3">User & Role</th>
                  <th className="p-3">Action Details</th>
                  <th className="p-3">Module</th>
                  <th className="p-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-bold">
                      {a.userName}
                      <span className="block text-[10px] text-slate-400 font-normal">{a.role}</span>
                    </td>
                    <td className="p-3 font-semibold text-emerald-800 dark:text-emerald-400">{a.action}</td>
                    <td className="p-3 text-slate-500">{a.module}</td>
                    <td className="p-3 text-right text-slate-400 font-mono">{a.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit User Account Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button type="button" onClick={() => setIsUserModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              {editingUser ? `Edit Account: ${editingUser.email}` : 'Create System User Account'}
            </h3>
            <form onSubmit={handleSaveUser} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Full Name *</label>
                <input type="text" required value={uName} onChange={(e) => setUName(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              {!editingUser && (
                <div>
                  <label className="block font-bold mb-1">Institutional Email *</label>
                  <input type="email" required value={uEmail} onChange={(e) => setUEmail(e.target.value)} placeholder="user@vatc.ac.ke" className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">RBAC Role *</label>
                  <select value={uRole} onChange={(e) => setURole(e.target.value as UserRole)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold">
                    {ALL_23_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Status</label>
                  <select value={uStatus} onChange={(e) => setUStatus(e.target.value as any)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold">
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Department</label>
                  <input type="text" value={uDept} onChange={(e) => setUDept(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Phone</label>
                  <input type="text" value={uPhone} onChange={(e) => setUPhone(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Linked Student Reg No (Optional)</label>
                <input type="text" value={uRegNo} onChange={(e) => setURegNo(e.target.value)} placeholder="VATC/2026/..." className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-bold mb-1">
                  {editingUser ? 'Reset Password (optional, min 6 chars)' : 'Initial Password * (min 6 chars)'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={editingUser ? 0 : 6}
                  value={uPassword}
                  onChange={(e) => setUPassword(e.target.value)}
                  placeholder={editingUser ? 'Leave blank to keep existing password' : 'Enter secure password'}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                />
              </div>
              <button type="submit" disabled={userSaving} className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50">
                {userSaving ? 'Saving...' : editingUser ? 'Save Account Changes' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-rose-200 dark:border-rose-900 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center space-x-2 text-rose-600 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Delete User Account?</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Permanently remove user <b>{deletingUser.name}</b> (<span className="font-mono">{deletingUser.email}</span>, Role: {deletingUser.role})?
            </p>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setDeletingUser(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={userSaving} onClick={handleConfirmDeleteUser} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50">
                {userSaving ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
