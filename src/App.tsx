import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Lock, ShieldAlert } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { CommandPalette } from './components/layout/CommandPalette';
import { NotificationDrawer } from './components/layout/NotificationDrawer';
import { FloatingQuickActions } from './components/common/FloatingQuickActions';
import { AuthModal } from './components/common/AuthModal';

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
  const { activeTab, setActiveTab, activeRole } = useApp();

  const renderDashboardByRole = () => {
    switch (activeRole) {
      case 'Super Admin':
        return <SuperAdminDashboard />;
      case 'Principal':
        return <PrincipalDashboard />;
      case 'Trainer / Lecturer':
        return <LecturerDashboard />;
      case 'Student':
      default:
        return <StudentDashboard />;
    }
  };

  const renderActiveModule = () => {
    // Executive-only module access control (Super Admin & Principal)
    const isExecutiveRole = activeRole === 'Super Admin' || activeRole === 'Principal';
    const isExecutiveModule = ['finance', 'hr-inventory', 'academic-cbet'].includes(activeTab);

    if (isExecutiveModule && !isExecutiveRole) {
      return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-xs max-w-md mx-auto my-12">
          <div className="w-14 h-14 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 rounded-2xl flex items-center justify-center mx-auto border border-amber-300 dark:border-amber-800">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              Executive Role Restricted View
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The <strong>Finance & M-Pesa</strong>, <strong>HR & Infrastructure</strong>, and <strong>Academics & CBET</strong> modules are strictly reserved for <strong>Super Admin</strong> and <strong>Principal</strong> leadership accounts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-xs"
          >
            Return to Role Dashboard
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
    <div className="min-h-screen h-screen bg-[#F9FAFB] dark:bg-slate-950 text-gray-900 dark:text-slate-100 flex flex-col font-sans overflow-hidden transition-colors duration-200">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Right Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Header */}
          <Navbar />

          {/* Viewport Content */}
          <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
            {renderActiveModule()}
          </div>

          {/* Bottom Bar Footer */}
          <Footer />
        </main>
      </div>

      {/* Global Overlays & Speed Dial */}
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

