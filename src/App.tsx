import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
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
  const { activeTab, activeRole } = useApp();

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

