import React, { useState, useEffect } from 'react';
import { WarehouseProvider, useWarehouse } from './context/WarehouseContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { UnknownModelModal } from './components/UnknownModelModal';
import { UDIConfirmationModal } from './components/UDIConfirmationModal';
import { ToastContainer } from './components/ToastContainer';


import { DashboardView } from './views/DashboardView';
import { ScanView } from './views/ScanView';
import { MachinesView } from './views/MachinesView';
import { BoxesView } from './views/BoxesView';
import { CleaningView } from './views/CleaningView';
import { WarrantyView } from './views/WarrantyView';
import { CourierView } from './views/CourierView';
import { ActivityView } from './views/ActivityView';
import { ReportsView } from './views/ReportsView';
import { PrintLabelModal } from './components/PrintLabelModal';
import { MobileApp } from './mobile/MobileApp';
import { SettingsView } from './views/SettingsView';

const MainLayout: React.FC = () => {
  const { currentView } = useWarehouse();
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'scan':
        return <ScanView />;
      case 'machines':
        return <MachinesView />;
      case 'boxes':
        return <BoxesView />;
      case 'cleaning':
        return <CleaningView />;
      case 'warranty':
        return <WarrantyView />;
      case 'courier':
        return <CourierView />;
      case 'activity':
        return <ActivityView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen flex-col bg-white text-slate-950 font-sans antialiased overflow-hidden app-shell">
      <div className="flex h-full min-h-0 w-full flex-col hide-on-print">
        <Header />
        <div className="flex min-h-0 flex-1">
          <Sidebar />
          <main className="flex-1 min-w-0 overflow-y-auto bg-white app-main">{renderView()}</main>
        </div>
      </div>

      {/* Global Modals & Notifications */}
      <UDIConfirmationModal />
      <UnknownModelModal />
      <PrintLabelModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (isMobile) {
    return (
      <WarehouseProvider>
        <MobileApp />
        <UDIConfirmationModal />
        <UnknownModelModal />
        <PrintLabelModal />
        <ToastContainer />
      </WarehouseProvider>
    );
  }

  return (
    <WarehouseProvider>
      <MainLayout />
    </WarehouseProvider>
  );
}
