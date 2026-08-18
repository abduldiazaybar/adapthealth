import React from 'react';
import { Activity, Boxes, ClipboardList, Cloud, CloudOff, LayoutDashboard, LoaderCircle, ScanLine, Settings, ShieldCheck, Truck } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { ViewId } from '../types';

const navigation: Array<{ view: ViewId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { view: 'dashboard', label: 'Operations', icon: LayoutDashboard },
  { view: 'scan', label: 'Scan & Intake', icon: ScanLine },
  { view: 'boxes', label: 'Boxes', icon: Boxes },
  { view: 'courier', label: 'Transfers', icon: Truck },
  { view: 'warranty', label: 'Warranty RMA', icon: ShieldCheck },
  { view: 'activity', label: 'Activity', icon: Activity },
  { view: 'reports', label: 'Reports', icon: ClipboardList },
  { view: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { currentView, setCurrentView, cloudSync } = useWarehouse();
  const CloudStatusIcon = cloudSync.status === 'Synced' ? Cloud : cloudSync.status === 'Connecting' || cloudSync.status === 'Syncing' ? LoaderCircle : CloudOff;

  return (
    <aside className="desktop-sidebar w-44 shrink-0 border-r border-slate-200 bg-white flex flex-col">
      <nav className="px-3 py-5 space-y-1 flex-1" aria-label="Desktop navigation">
        {navigation.map(({ view, label, icon: Icon }) => (
          <button
            key={view}
            type="button"
            onClick={() => setCurrentView(view)}
            className={`desktop-nav-item w-full px-3 py-2 flex items-center gap-3 text-xs font-medium border ${currentView === view ? 'is-active bg-blue-600 border-blue-600 text-white' : 'bg-white border-transparent text-slate-800 hover:border-slate-200'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </nav>
      <div className="px-5 py-4 border-t border-slate-200 text-[10px] text-slate-500">
        <p className="font-semibold text-slate-800">Appwrite Cloud</p>
        <button type="button" onClick={() => setCurrentView('settings')} className={`mt-1 flex min-h-0 items-center gap-1 border-0 p-0 text-[10px] ${cloudSync.status === 'Synced' ? 'text-emerald-700' : 'text-amber-700'}`}><CloudStatusIcon className={`h-3 w-3 ${cloudSync.status === 'Connecting' || cloudSync.status === 'Syncing' ? 'animate-spin' : ''}`} /> {cloudSync.status}</button>
      </div>
    </aside>
  );
};
