import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { ToastContainer } from './components/common/ToastContainer';
import { OfflineIndicator } from './components/common/OfflineIndicator';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { FarmersPage } from './pages/FarmersPage';
import { FarmerDetailPage } from './pages/FarmerDetailPage';
import { HealthWorkerPage } from './pages/HealthWorkerPage';
import { HealthRiskEnginePage } from './pages/HealthRiskEnginePage';
import { AgricultureIntelligencePage } from './pages/AgricultureIntelligencePage';
import { CrossDomainEnginePage } from './pages/CrossDomainEnginePage';
import { AlertsPage } from './pages/AlertsPage';
import { OfflineSyncPage } from './pages/OfflineSyncPage';
import { InteroperabilityPage } from './pages/InteroperabilityPage';

const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { isOnline } = useApp();

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'farmers':
        return <FarmersPage onNavigate={handleNavigate} />;
      case 'farmer-detail':
        return <FarmerDetailPage onNavigate={handleNavigate} />;
      case 'health-workers':
        return <HealthWorkerPage onNavigate={handleNavigate} />;
      case 'health-risk':
        return <HealthRiskEnginePage />;
      case 'agri-intelligence':
        return <AgricultureIntelligencePage />;
      case 'cross-domain':
        return <CrossDomainEnginePage />;
      case 'alerts':
        return <AlertsPage />;
      case 'offline-sync':
        return <OfflineSyncPage />;
      case 'interoperability':
        return <InteroperabilityPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex text-slate-900 font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        activePage={currentPage}
        onNavigate={handleNavigate}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Offline Banner Bar if offline */}
        <OfflineIndicator onNavigateToSync={() => handleNavigate('offline-sync')} />

        {/* Global Navigation Header */}
        <Navbar
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onNavigate={handleNavigate}
        />

        {/* Page Content Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-16">
          {renderPage()}
        </main>
      </div>

      {/* Persistent Floating Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
