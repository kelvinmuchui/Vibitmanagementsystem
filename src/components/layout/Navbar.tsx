import React from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  Search,
  Bell,
  Moon,
  Sun,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  Database,
  LogIn,
  UserCheck,
  LogOut,
  Lock
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeRole,
    setActiveRole,
    activeUser,
    notifications,
    setIsCommandPaletteOpen,
    setIsNotificationDrawerOpen,
    darkMode,
    setDarkMode,
    setAuthModalOpen,
    isLoggedIn,
    logoutUser,
    dbStatus
  } = useApp();

  const unreadCount = notifications.filter(n => !n.read).length;

  const allRoles: UserRole[] = [
    'Super Admin',
    'Principal',
    'Deputy Principal',
    'Registrar',
    'Admissions Officer',
    'Finance Officer',
    'Accountant',
    'Cashier',
    'Academic Registrar',
    'Dean',
    'Head of Department',
    'Trainer / Lecturer',
    'Exam Officer',
    'Lab Technician',
    'Library Staff',
    'ICT Administrator',
    'HR Officer',
    'Procurement Officer',
    'Student',
    'Parent / Guardian',
    'Sponsor',
    'Industry Partner',
    'Guest'
  ];

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between px-6 shrink-0 z-30 sticky top-0 transition-colors">
      {/* Search Input Trigger */}
      <div className="flex items-center bg-gray-100 dark:bg-slate-800/80 rounded-full px-4 py-2 w-72 sm:w-80 md:w-96">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="bg-transparent border-none text-xs sm:text-sm text-gray-500 dark:text-slate-400 focus:outline-none ml-3 w-full text-left truncate flex items-center justify-between"
        >
          <span>Search students, units or inventory...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-semibold text-gray-400 bg-white dark:bg-slate-900 rounded border border-gray-200 dark:border-slate-700 shadow-2xs">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4">
        
        {/* MongoDB Database Button */}
        <button
          onClick={() => setAuthModalOpen(true)}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
            dbStatus.connected
              ? 'bg-amber-50 dark:bg-amber-950/60 text-[#4A2C11] dark:text-amber-300 border-amber-300 dark:border-amber-800'
              : 'bg-stone-50 dark:bg-stone-900/50 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-800'
          }`}
          title="MongoDB Auth & Data Sync Terminal"
        >
          <Database className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{dbStatus.connected ? 'MongoDB Active' : 'MongoDB Engine'}</span>
        </button>

        {/* Role Switcher */}
        {activeRole === 'Student' ? (
          <div className="flex items-center space-x-1.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-[#4A2C11] dark:text-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4A2C11] dark:text-amber-400" />
            <span>Student Portal</span>
            <Lock className="w-3 h-3 text-amber-700 dark:text-amber-400 ml-0.5" />
          </div>
        ) : (
          <div className="relative group">
            <button
              type="button"
              className="flex items-center space-x-1.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#4A2C11] dark:text-amber-400" />
              <span className="max-w-[100px] sm:max-w-none truncate">{activeRole}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {/* Role Dropdown */}
            <div className="absolute right-0 top-full mt-1.5 w-60 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-gray-200 dark:border-slate-800 py-1.5 hidden group-hover:block z-50 max-h-80 overflow-y-auto">
              <div className="px-3 py-1.5 border-b border-gray-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Switch Perspective ({allRoles.length} Roles)
              </div>
              {allRoles.map((role) => (
                <button
                  key={role}
                  onClick={() => setActiveRole(role)}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center justify-between ${
                    activeRole === role
                      ? 'bg-amber-50 dark:bg-amber-950/50 text-[#4A2C11] dark:text-amber-300 font-semibold'
                      : 'text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{role}</span>
                  {activeRole === role && <span className="w-1.5 h-1.5 rounded-full bg-[#4A2C11]"></span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AI Palette Quick Trigger */}
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="p-2 text-[#4A2C11] dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 rounded-full transition-colors"
          title="AI Studio Assistant"
        >
          <Sparkles className="w-4 h-4" />
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => setIsNotificationDrawerOpen(true)}
          className="relative p-2 text-gray-500 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-full transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
          )}
        </button>

        {/* Dark Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 text-gray-500 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-full transition-colors"
          title="Toggle Dark Mode"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="h-8 w-px bg-gray-200 dark:bg-slate-800"></div>

        {/* Login / User Profile Click Target */}
        <button
          onClick={() => setAuthModalOpen(true)}
          className="flex items-center space-x-2 pl-1 hover:opacity-90 transition-opacity text-left"
          title="User Login & Account Settings"
        >
          <div className="text-right hidden md:block">
            <p className="text-xs font-bold text-gray-900 dark:text-slate-100 leading-tight flex items-center space-x-1">
              <span>{activeUser.name}</span>
              {isLoggedIn ? (
                <UserCheck className="w-3.5 h-3.5 text-[#4A2C11] dark:text-amber-400" />
              ) : (
                <LogIn className="w-3 h-3 text-amber-500" />
              )}
            </p>
            <p className="text-[10px] text-gray-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
              {isLoggedIn ? activeRole : 'Click to Log In'}
            </p>
          </div>
          <div className="w-9 h-9 bg-[#4A2C11] rounded-full border-2 border-white dark:border-slate-800 shadow-xs flex items-center justify-center text-white font-bold text-xs shrink-0">
            {activeUser.name ? activeUser.name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'VB'}
          </div>
        </button>

        {/* Explicit Logout Button */}
        <button
          onClick={logoutUser}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 dark:text-rose-300 rounded-lg text-xs font-bold transition-all border border-rose-200 dark:border-rose-800 shrink-0 shadow-2xs cursor-pointer"
          title="Log Out of Account"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Log Out</span>
        </button>
      </div>
    </header>
  );
};


