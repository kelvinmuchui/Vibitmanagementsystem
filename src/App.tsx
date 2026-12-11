import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Lock, LogIn, ShieldCheck, Coffee, CreditCard, BookOpen } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { CommandPalette } from './components/layout/CommandPalette';
import { NotificationDrawer } from './components/layout/NotificationDrawer';
import { FloatingQuickActions } from './components/common/FloatingQuickActions';
import { AuthModal } from './components/common/AuthModal';
import { ModuleId } from './utils/rbacAbacMatrix';

// Dashboards per Role
import { SuperAdminDashboard } from './components/dashboards/SuperAdminDashboard';
import { PrincipalDashboard } from './components/dashboards/PrincipalDashboard';
import { LecturerDashboard } from './components/dashboards/LecturerDashboard';
import { StudentDashboard } from './components/dashboards/StudentDashboard';

// Modules
import { StudentInfoModule } from './components/modules/StudentInfoModule';
import { AdmissionsModule } from './components/modules/AdmissionsModule';
import { CoffeeAgriModule } from './components/modules/CoffeeAgriModule';
import { AcademicCBETModule } from './components/modules/AcademicCBETModule';
import { LMSModule } from './components/modules/LMSModule';
import { ExaminationsModule } from './components/modules/ExaminationsModule';
import { AttendanceModule } from './components/modules/AttendanceModule';
import { FinanceMPesaModule } from './components/modules/FinanceMPesaModule';
import { HRLibraryInventoryModule } from './components/modules/HRLibraryInventoryModule';
import { CRMCommunicationModule } from './components/modules/CRMCommunicationModule';
import { AIStudioHubModule } from './components/modules/AIStudioHubModule';
import { AuditSettingsModule } from './components/modules/AuditSettingsModule';

const MainLayout: React.FC = () => {
  const { activeTab, setActiveTab, activeRole, isLoggedIn, hasPermission, setAuthModalOpen, isLoadingData, darkMode } = useApp();

  const renderDashboardByRole = () => {
    switch (activeRole) {
      case 'Super Admin':
      case 'ICT Administrator':
        return <SuperAdminDashboard />;
      case 'Principal':
      case 'Deputy Principal':
      case 'Finance Officer':
      case 'Accountant':
      case 'Cashier':
      case 'Registrar':
      case 'Admissions Officer':
      case 'Academic Registrar':
      case 'HR Officer':
      case 'Procurement Officer':
        return <PrincipalDashboard />;
      case 'Trainer / Lecturer':
      case 'Head of Department':
      case 'Dean':
      case 'Exam Officer':
      case 'Lab Technician':
      case 'Library Staff':
        return <LecturerDashboard />;
      case 'Student':
      case 'Parent / Guardian':
      case 'Sponsor':
      case 'Industry Partner':
      case 'Guest':
      default:
        return <StudentDashboard />;
    }
  };

  const renderUnauthenticatedLanding = () => (
    <div className="max-w-4xl mx-auto my-8 space-y-6">
      <div className="bg-gradient-to-br from-[#4A2C11] via-[#5D3A1A] to-emerald-900 rounded-3xl p-8 text-white shadow-xl border border-amber-700/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-400/20 border border-amber-300/30 rounded-full text-xs font-bold text-amber-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>TVETA & Kenya DPA 2019 Compliant ERP</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Vibit Agricultural Training College (VATC)
            </h1>
            <p className="text-sm text-amber-100/90 leading-relaxed">
              Enterprise Resource Planning, CBET Learning Management, Double-Entry Accounting, Safaricom M-Pesa Integration, and Coffee & Agribusiness Laboratory Suite.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#4A2C11] font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to Institutional Portal</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 text-xs min-w-[220px]">
            <div className="p-3 bg-white/10 backdrop-blur-xs rounded-xl border border-white/15 flex items-center space-x-2.5">
              <Coffee className="w-4 h-4 text-amber-300 shrink-0" />
              <span>SCA Coffee & Agronomy Labs</span>
            </div>
            <div className="p-3 bg-white/10 backdrop-blur-xs rounded-xl border border-white/15 flex items-center space-x-2.5">
              <CreditCard className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Double-Entry Ledger & M-Pesa</span>
            </div>
            <div className="p-3 bg-white/10 backdrop-blur-xs rounded-xl border border-white/15 flex items-center space-x-2.5">
              <BookOpen className="w-4 h-4 text-amber-200 shrink-0" />
              <span>23 Role-Based Portals & CBET</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderActiveModule = () => {
    if (!isLoggedIn) {
      return renderUnauthenticatedLanding();
    }

    if (isLoadingData) {
      return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 space-y-4 animate-pulse">
          <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
            <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
            <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
          </div>
          <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      );
    }

    const moduleId = activeTab as ModuleId;
    if (!hasPermission(moduleId, 'canView')) {
      return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-xs max-w-md mx-auto my-12">
          <div className="w-14 h-14 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 rounded-2xl flex items-center justify-center mx-auto border border-amber-300 dark:border-amber-800">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              Role Permission Restricted
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your authenticated role (<strong>{activeRole}</strong>) does not have view access to the{' '}
              <strong>{activeTab}</strong> module.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="px-5 py-2.5 bg-[#4A2C11] hover:bg-[#5D3A1A] text-white font-extrabold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return renderDashboardByRole();
      case 'students':
        return <StudentInfoModule />;
      case 'admissions':
        return <AdmissionsModule />;
      case 'coffee-agri':
        return <CoffeeAgriModule />;
      case 'academic-cbet':
        return <AcademicCBETModule />;
      case 'lms':
        return <LMSModule />;
      case 'examinations':
        return <ExaminationsModule />;
      case 'attendance':
        return <AttendanceModule />;
      case 'finance':
        return <FinanceMPesaModule />;
      case 'hr-inventory':
        return <HRLibraryInventoryModule />;
      case 'crm-comm':
        return <CRMCommunicationModule />;
      case 'ai-studio':
        return <AIStudioHubModule />;
      case 'audit-settings':
        return <AuditSettingsModule />;
      default:
        return renderDashboardByRole();
    }
  };

  return (
    <div className={`${darkMode ? 'dark' : ''} min-h-screen h-screen bg-[#F9FAFB] dark:bg-slate-950 text-gray-900 dark:text-slate-100 flex flex-col font-sans overflow-hidden transition-colors duration-200`}>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Navbar />
          <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
            {renderActiveModule()}
          </div>
          <Footer />
        </main>
      </div>

      <FloatingQuickActions />
      <CommandPalette />
      <NotificationDrawer />
      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
