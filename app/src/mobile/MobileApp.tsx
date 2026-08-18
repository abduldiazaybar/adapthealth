import React, { useState } from 'react';
import { Activity, Bell, Box, Boxes, CalendarDays, ChevronRight, Home, PackageOpen, ScanLine, Sparkles, Truck } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { MobileActivity } from './MobileActivity';
import { MobileBoxManagement } from './MobileBoxManagement';
import { MobileCleaning } from './MobileCleaning';
import { MobileInventory } from './MobileInventory';
import { MobileMachineDetail } from './MobileMachineDetail';
import { MobileScanHub } from './MobileScanHub';
import { MobileTransferWorkflow } from './MobileTransferWorkflow';

export type MobileView = 'home' | 'scan' | 'boxes' | 'activity' | 'inventory' | 'machine-detail' | 'box-detail' | 'transfer' | 'cleaning';

const friendlyActivity = (event: string) => ({
  'Physical box contents verified': 'Box verified',
  'Rapid cleaning confirmed': 'Cleaning complete',
  'Machine routed to Manufacturer Warranty': 'Sent to warranty',
  'Device added to box': 'Machine added to box',
}[event] ?? event.replace(/^Machine /, '').replace(/^Physical /, ''));

export const MobileApp: React.FC = () => {
  const { boxes, cleaningRecords, activities, selectedSN } = useWarehouse();
  const activeWorker = localStorage.getItem('warehouseDemoWorker') || 'Local Operator';
  const [view, setView] = useState<MobileView>('home');
  const [params, setParams] = useState<Record<string, string>>({});
  const navigateTo = (next: MobileView, nextParams: Record<string, string> = {}) => { setView(next); setParams(nextParams); window.scrollTo({ top: 0, behavior: 'instant' }); };

  const home = () => {
    const recentCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const cleanedToday = cleaningRecords.filter((item) => new Date(item.timestamp).toDateString() === new Date().toDateString()).length;
    const cleanedWeek = cleaningRecords.filter((item) => new Date(item.timestamp).getTime() >= recentCutoff).length;
    const metrics = [
      { label: 'Cleaned today', value: cleanedToday, icon: Sparkles },
      { label: 'This week', value: cleanedWeek, icon: CalendarDays },
      { label: 'Open boxes', value: boxes.filter((item) => item.status === 'Open').length, icon: PackageOpen },
    ];
    return <div className="mobile-home px-5 py-6 space-y-6">
      <header className="pt-1 flex items-start justify-between"><div><h1 className="page-title">Operations</h1><p className="mt-2 text-slate-700">Good {new Date().getUTCHours() < 12 ? 'morning' : new Date().getUTCHours() < 18 ? 'afternoon' : 'evening'}, {activeWorker}</p></div><button aria-label="Open activity notifications" onClick={() => navigateTo('activity')} className="header-icon-button relative border-0"><Bell className="w-6 h-6" /><span className="absolute right-3 top-3 w-2 h-2 rounded-full bg-blue-600" /></button></header>
      <section className="mobile-metrics grid grid-cols-3 gap-3">{metrics.map(({ label, value, icon: Icon }) => <button key={label} onClick={() => label === 'Open boxes' ? navigateTo('boxes') : navigateTo('activity')} className="mobile-metric-card min-w-0 flex flex-col items-center text-center bg-white"><span className="metric-icon-soft"><Icon className="w-6 h-6" /></span><strong>{value}</strong><span>{label}</span></button>)}</section>
      <button onClick={() => navigateTo('scan')} className="primary-button hero-action w-full font-extrabold flex items-center justify-center gap-3"><ScanLine className="w-7 h-7" /> Scan Machine</button>
      <div className="space-y-3"><button onClick={() => navigateTo('boxes')} className="mobile-action-row"><Box className="w-7 h-7 text-blue-600" /><span>Box Management</span><ChevronRight className="ml-auto w-6 h-6" /></button><button onClick={() => navigateTo('transfer')} className="mobile-action-row"><Truck className="w-7 h-7 text-blue-600" /><span>Facility Transfer</span><ChevronRight className="ml-auto w-6 h-6" /></button></div>
      <section className="home-activity"><div className="flex items-center justify-between mb-3"><h2 className="section-title">Recent activity</h2><button onClick={() => navigateTo('activity')} className="text-blue-700 font-bold border-0 min-h-0">View all</button></div><div className="activity-preview-card">{activities.slice(0, 3).map((item) => <button key={item.id} onClick={() => item.machineSN ? navigateTo('machine-detail', { sn: item.machineSN }) : item.boxId ? navigateTo('box-detail', { boxId: item.boxId }) : navigateTo('activity')} className="home-activity-row"><span className="activity-dot" /><span className="min-w-0"><strong>{friendlyActivity(item.event)}</strong><small>{item.serialOrId} · {new Date(item.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small></span><ChevronRight className="ml-auto w-5 h-5 shrink-0 text-slate-400" /></button>)}</div></section>
      <button onClick={() => navigateTo('inventory')} className="inventory-entry-card"><span><strong>Warehouse inventory</strong><small>Browse models, conditions and locations</small></span><ChevronRight className="ml-auto w-6 h-6 text-blue-600" /></button>
    </div>;
  };

  const content = () => {
    if (view === 'scan') return <MobileScanHub navigateTo={navigateTo} />;
    if (view === 'inventory') return <MobileInventory navigateTo={navigateTo} />;
    if (view === 'machines') return <MobileMachineDetail sn={selectedSN} navigateTo={navigateTo} />;
    if (view === 'machine-detail') return <MobileMachineDetail sn={params.sn} navigateTo={navigateTo} />;
    if (view === 'cleaning') return <MobileCleaning sn={params.sn} navigateTo={navigateTo} />;
    if (view === 'box-detail') return <MobileBoxManagement boxId={params.boxId} navigateTo={navigateTo} />;
    if (view === 'transfer') return <MobileTransferWorkflow initialScan={params.scan} initialTransferId={params.transferId} navigateTo={navigateTo} />;
    if (view === 'boxes') return <div className="mobile-list-page px-5 py-6 space-y-5"><header className="mobile-route-header"><h1 className="page-title">Boxes</h1></header><p className="text-slate-600">Counts reflect recorded devices. Boxes have no standard capacity.</p>{boxes.map((box) => <button key={box.id} onClick={() => navigateTo('box-detail', { boxId: box.id })} className="mobile-list-card"><div className="flex justify-between items-start gap-3"><span className="font-mono font-extrabold">{box.id}</span><span className="status-chip status-success">{box.status}</span></div><p className="mt-3 font-bold">{box.location}</p><p className="mt-1 text-slate-500">{box.slots.length} devices recorded</p></button>)}</div>;
    if (view === 'activity') return <MobileActivity navigateTo={navigateTo} />;
    return home();
  };

  const nav = [{ id: 'home' as const, label: 'Home', icon: Home }, { id: 'scan' as const, label: 'Scan', icon: ScanLine }, { id: 'boxes' as const, label: 'Boxes', icon: Boxes }, { id: 'activity' as const, label: 'Activity', icon: Activity }];
  const navActive = view === 'inventory' || view === 'machine-detail' ? 'home' : view === 'cleaning' ? 'scan' : view === 'box-detail' ? 'boxes' : view === 'transfer' ? 'activity' : view;
  return <div className="mobile-shell min-h-screen bg-white pb-[88px]"><main>{content()}</main><nav className="mobile-bottom-nav fixed bottom-0 inset-x-0 h-[82px] border-t border-slate-100 bg-white grid grid-cols-4 z-30" aria-label="Mobile navigation">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => navigateTo(id)} aria-current={navActive === id ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1.5 bg-white ${navActive === id ? 'text-blue-600' : 'text-slate-700'}`}><Icon className="w-6 h-6" /><span>{label}</span></button>)}</nav></div>;
};
