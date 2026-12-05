import React, { useState } from 'react';
import { ConstructionProvider, useConstruction } from './context/ConstructionContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';

// Tab Modules
import { OverviewTab } from './components/dashboard/OverviewTab';
import { AiIntelligenceHub } from './components/ai/AiIntelligenceHub';
import { FloatingAiAssistant } from './components/ai/FloatingAiAssistant';
import { ProjectTimeline } from './components/projects/ProjectTimeline';
import { TaskBoard } from './components/tasks/TaskBoard';
import { DailyReports } from './components/dpr/DailyReports';
import { LabourAttendance } from './components/labour/LabourAttendance';
import { InventoryTracking } from './components/materials/InventoryTracking';
import { BudgetExpenses } from './components/financial/BudgetExpenses';
import { SafetyQuality } from './components/safety/SafetyQuality';
import { SiteGallery } from './components/photos/SiteGallery';
import { DocumentVault } from './components/documents/DocumentVault';
import { ReportsAnalytics } from './components/reports/ReportsAnalytics';
import { Stakeholders } from './components/team/Stakeholders';
import { WorkerWorkspace } from './components/worker/WorkerWorkspace';

// Modals
import { ProjectModal } from './components/projects/ProjectModal';
import { LoginPage } from './components/auth/LoginPage';
import { RolePermissionsModal } from './components/rbac/RolePermissionsModal';
import { RoleSwitchReauthModal } from './components/auth/RoleSwitchReauthModal';

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, currentUser, currentRole } = useConstruction();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);

  // If user is not logged in, show the Login Page
  if (!currentUser) {
    return <LoginPage />;
  }

  // Quick Action routing
  const handleOpenQuickAction = (action: string) => {
    switch (action) {
      case 'ai':
        setActiveTab('ai');
        break;
      case 'task':
        setActiveTab('tasks');
        break;
      case 'dpr':
        setActiveTab('dpr');
        break;
      case 'expense':
        setActiveTab('financial');
        break;
      case 'requisition':
        setActiveTab('materials');
        break;
      case 'safety':
        setActiveTab('safety');
        break;
      case 'worker':
        setActiveTab('labour');
        break;
      default:
        break;
    }
  };

  const renderActiveModule = () => {
    if (currentRole === 'worker') {
      switch (activeTab) {
        case 'tasks':
          return <TaskBoard />;
        case 'safety':
          return <SafetyQuality />;
        case 'my_work':
        default:
          return <WorkerWorkspace />;
      }
    }

    switch (activeTab) {
      case 'dashboard':
        return <OverviewTab />;
      case 'ai':
        return <AiIntelligenceHub />;
      case 'projects':
        return <ProjectTimeline />;
      case 'tasks':
        return <TaskBoard />;
      case 'dpr':
        return <DailyReports />;
      case 'labour':
        return <LabourAttendance />;
      case 'materials':
        return <InventoryTracking />;
      case 'financial':
        return <BudgetExpenses />;
      case 'safety':
        return <SafetyQuality />;
      case 'photos':
        return <SiteGallery />;
      case 'documents':
        return <DocumentVault />;
      case 'reports':
        return <ReportsAnalytics />;
      case 'team':
        return <Stakeholders />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased transition-colors duration-150">
      <div className="flex flex-1">
        
        {/* Desktop Sidebar */}
        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
          
          {/* Header Navigation */}
          <Navbar 
            onOpenNewProject={() => setIsProjectModalOpen(true)}
            onOpenQuickAction={handleOpenQuickAction}
            onToggleAiDrawer={() => setIsAiDrawerOpen(!isAiDrawerOpen)}
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
          />

          {/* Module Canvas */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {renderActiveModule()}
          </main>
        </div>
      </div>

      {currentRole !== 'worker' && (
        <>
          {/* Floating AI Assistant Drawer */}
          <FloatingAiAssistant 
            isOpen={isAiDrawerOpen} 
            onToggle={() => setIsAiDrawerOpen(!isAiDrawerOpen)} 
          />
        </>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <MobileNav onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      {currentRole !== 'worker' && (
        <>
          {/* New Project Modal */}
          <ProjectModal 
            isOpen={isProjectModalOpen}
            onClose={() => setIsProjectModalOpen(false)}
          />

          {/* Role Permissions & Responsibilities Manager Modal */}
          <RolePermissionsModal />

          {/* Re-Authentication Modal when Switching Roles Inside the App */}
          <RoleSwitchReauthModal />
        </>
      )}
    </div>
  );
};

export function App() {
  return (
    <ConstructionProvider>
      <AppContent />
    </ConstructionProvider>
  );
}

export default App;
