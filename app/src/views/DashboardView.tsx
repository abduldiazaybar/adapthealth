import React, { useMemo, useState } from 'react';
import { Boxes, ChevronRight, ClipboardCheck, PackageOpen, ScanLine, ShieldAlert, Sparkles, Truck } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';

type InventoryFilter = 'All' | 'New' | 'Refurbished' | 'Ready to Transfer' | 'Manufacturer Warranty';
type ThroughputRange = 7 | 14 | 30;

export const DashboardView: React.FC = () => {
  const { machines, boxes, transfers, cleaningRecords, activities, rmas, locations, settings, setSelectedSN, setSelectedBoxId, setSelectedTransferId, setCurrentView } = useWarehouse();
  const [filter, setFilter] = useState<InventoryFilter>('All');
  const [location, setLocation] = useState('All locations');
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [throughputRange, setThroughputRange] = useState<ThroughputRange>(7);
  const [selectedThroughputDate, setSelectedThroughputDate] = useState(() => new Date().toDateString());
  const filtered = machines.filter((machine) => {
    if (location !== 'All locations' && machine.currentLocation !== location) return false;
    if (filter === 'New') return machine.inventoryClass === 'New';
    if (filter === 'Refurbished') return machine.inventoryClass === 'Refurbished';
    if (filter === 'Ready to Transfer') return machine.operationalRoute === 'Usable Inventory' && ['Ready', 'Boxed'].includes(machine.status);
    if (filter === 'Manufacturer Warranty') return machine.operationalRoute === 'Manufacturer Warranty';
    return true;
  });
  const byModel = useMemo(() => {
    const grouped = new Map<string, { model: string; newCount: number; refurbished: number; ready: number; highHours: number; serials: string[] }>();
    filtered.forEach((machine) => {
      const row = grouped.get(machine.model) ?? { model: machine.model, newCount: 0, refurbished: 0, ready: 0, highHours: 0, serials: [] };
      if (machine.inventoryClass === 'New') row.newCount += 1; else row.refurbished += 1;
      if (machine.operationalRoute === 'Usable Inventory' && ['Ready', 'Boxed'].includes(machine.status)) row.ready += 1;
      if (machine.operatingHours > settings.highHoursThreshold) row.highHours += 1;
      row.serials.push(machine.sn); grouped.set(machine.model, row);
    });
    return [...grouped.values()].sort((a, b) => a.model.localeCompare(b.model));
  }, [filtered, settings.highHoursThreshold]);
  const selected = byModel.find((item) => item.model === selectedModel);
  const today = new Date().toDateString();
  const weekCutoff = Date.now() - 7 * 86400000;
  const metrics = [
    { label: 'Cleaned Today', value: cleaningRecords.filter((item) => new Date(item.timestamp).toDateString() === today).length, icon: Sparkles, tone: 'green' },
    { label: 'Weekly Total', value: cleaningRecords.filter((item) => new Date(item.timestamp).getTime() >= weekCutoff).length, icon: ClipboardCheck, tone: 'blue' },
    { label: 'Open Boxes', value: boxes.filter((item) => item.status === 'Open').length, icon: PackageOpen, tone: 'amber' },
    { label: 'Pending RMA', value: rmas.filter((item) => item.status !== 'Closed').length, icon: ShieldAlert, tone: 'violet' },
  ];
  const throughput = useMemo(() => Array.from({ length: throughputRange }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (throughputRange - 1 - index));
    const key = date.toDateString();
    const events = activities.filter((item) => new Date(item.timestamp).toDateString() === key);
    return {
      key,
      date,
      label: throughputRange === 7 ? date.toLocaleDateString(undefined, { weekday: 'short' }) : date.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' }),
      count: events.length,
      events,
    };
  }), [activities, throughputRange]);
  const maxThroughput = Math.max(1, ...throughput.map((item) => item.count));
  const selectedThroughput = throughput.find((item) => item.key === selectedThroughputDate) ?? throughput.at(-1)!;
  const openRelated = (item: typeof activities[number]) => {
    if (item.machineSN) { setSelectedSN(item.machineSN); setCurrentView('machines'); }
    else if (item.boxId) { setSelectedBoxId(item.boxId); setCurrentView('boxes'); }
    else if (item.transferId) { setSelectedTransferId(item.transferId); setCurrentView('courier'); }
    else setCurrentView('activity');
  };
  const friendlyActivity = (event: string) => ({
    'Physical box contents verified': 'Box verified',
    'Rapid cleaning confirmed': 'Cleaning complete',
    'Machine routed to Manufacturer Warranty': 'Sent to warranty',
    'Device added to box': 'Machine added to box',
  }[event] ?? event.replace(/^Machine /, '').replace(/^Physical /, ''));

  return <div className="page-content dashboard-page space-y-8">
    <header className="flex items-start justify-between gap-4"><div><h1 className="page-title">Operations Dashboard</h1><p className="mt-1 text-xs text-slate-600">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p></div><button onClick={() => setCurrentView('scan')} className="primary-button px-4 flex items-center gap-2 text-xs font-semibold"><ScanLine className="w-4 h-4" /> Scan Machine</button></header>
    <section className="dashboard-metrics grid grid-cols-2 xl:grid-cols-4 gap-5">{metrics.map(({ label, value, icon: Icon, tone }) => <button key={label} onClick={() => label === 'Open Boxes' ? setCurrentView('boxes') : label === 'Pending RMA' ? setCurrentView('warranty') : setCurrentView('activity')} className="metric-card flex items-center gap-5 text-left"><span className={`metric-icon metric-${tone}`}><Icon className="w-7 h-7" /></span><span><span className="metric-label block">{label}</span><strong className="metric-value block">{value}</strong></span></button>)}</section>
    <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(240px,0.8fr)] gap-4">
      <section className="border border-slate-200"><div className="throughput-header p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-extrabold">Warehouse Throughput</h2><p className="text-slate-500">Persisted activity events by day</p></div><div className="throughput-range" aria-label="Throughput date range">{([7, 14, 30] as ThroughputRange[]).map((days) => <button key={days} onClick={() => { setThroughputRange(days); setSelectedThroughputDate(new Date().toDateString()); }} aria-pressed={throughputRange === days} className={throughputRange === days ? 'is-active' : ''}>{days}d</button>)}</div></div><div className={`throughput-chart range-${throughputRange}`} role="group" aria-label={`${throughputRange}-day warehouse throughput chart`}>{throughput.map((item) => <button key={item.key} onClick={() => setSelectedThroughputDate(item.key)} aria-label={`${item.date.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}: ${item.count} recorded ${item.count === 1 ? 'event' : 'events'}`} aria-pressed={selectedThroughput?.key === item.key} className="throughput-day"><span className="throughput-count">{item.count}</span><span className="throughput-track"><span className="throughput-bar" style={{ height: `${Math.max(4, item.count / maxThroughput * 108)}px` }} /></span><span className="throughput-label">{item.label}</span></button>)}</div>
        <div className="throughput-detail border-b border-slate-100"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3>{selectedThroughput.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h3><p>{selectedThroughput.count} recorded {selectedThroughput.count === 1 ? 'event' : 'events'}</p></div><button onClick={() => setCurrentView('activity')} className="text-blue-700 font-bold min-h-0">Open complete log</button></div>{selectedThroughput.events.length ? <div className="throughput-event-list">{selectedThroughput.events.slice(0, 3).map((item) => <button key={item.id} onClick={() => openRelated(item)}><span className="activity-dot" /><span><strong>{friendlyActivity(item.event)}</strong><small>{item.serialOrId} · {new Date(item.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small></span><ChevronRight className="ml-auto w-5 h-5" /></button>)}</div> : <p className="throughput-empty">No warehouse events were recorded on this day.</p>}</div>
        <div className="desktop-home-activity"><div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center"><h3 className="section-title">Recent activity</h3><button onClick={() => setCurrentView('activity')} className="text-blue-700 border-0 min-h-0 font-bold">View all activity</button></div>{activities.slice(0, 3).map((item) => <button key={item.id} onClick={() => openRelated(item)} className="desktop-activity-row"><span className="activity-dot" /><span className="activity-copy"><strong>{friendlyActivity(item.event)}</strong><small>{item.serialOrId} · {new Date(item.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small></span><span className="ml-auto text-slate-500">{item.user}</span></button>)}</div>
      </section>
      <aside className="space-y-4"><section className="border border-slate-200 p-4"><h2 className="text-xs font-bold">Department Progress</h2>{[{ label: 'Cleaning', value: machines.filter((item) => item.cleaningStatus === 'Completed').length }, { label: 'Testing', value: machines.filter((item) => item.qcStatus === 'Passed').length }, { label: 'Staging', value: machines.filter((item) => item.status === 'Boxed').length }, { label: 'Shipping', value: transfers.filter((item) => item.status === 'Sent').length }].map((item) => <div key={item.label} className="mt-3"><div className="flex justify-between text-[10px]"><span>{item.label}</span><span>{item.value}</span></div><div className="mt-1 h-1.5 bg-slate-100"><div className="h-full bg-emerald-600" style={{ width: `${Math.min(100, item.value / Math.max(1, machines.length) * 100)}%` }} /></div></div>)}</section><section className="border border-slate-200 p-4"><h2 className="text-xs font-bold">Printer Status</h2><div className="mt-3 flex items-center gap-3"><Boxes className="w-9 h-9 text-slate-600" /><div><p className="text-xs font-semibold">{settings.printerName}</p><p className="text-[10px] text-emerald-700 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" /> Connected local adapter</p></div></div></section></aside>
    </div>
    <section className="border border-slate-200 bg-white"><div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between"><div><h2 className="section-title">Inventory by Model</h2><p className="text-xs text-slate-500">High hours are usable and highlighted in amber.</p></div><div className="flex flex-wrap gap-2">{(['All','New','Refurbished','Ready to Transfer','Manufacturer Warranty'] as InventoryFilter[]).map((item) => <button key={item} onClick={() => setFilter(item)} className={`px-3 text-xs border ${filter === item ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200'}`}>{item}</button>)}<select value={location} onChange={(event) => setLocation(event.target.value)} className="px-3 text-xs border border-slate-200"><option>All locations</option>{locations.map((item) => <option key={item}>{item}</option>)}</select></div></div><div className="overflow-x-auto"><table className="w-full text-xs"><thead className="text-slate-500 border-b border-slate-200"><tr><th className="text-left p-3">Model</th><th className="text-right p-3">New</th><th className="text-right p-3">Refurbished</th><th className="text-right p-3">Ready</th><th className="text-right p-3">High hours</th><th className="p-3" /></tr></thead><tbody className="divide-y divide-slate-100">{byModel.map((row) => <tr key={row.model} tabIndex={0} className="cursor-pointer" onClick={() => setSelectedModel(row.model)} onKeyDown={(event) => { if (event.key === 'Enter') setSelectedModel(row.model); }}><td className="p-3 font-semibold">{row.model}</td><td className="p-3 text-right text-blue-700">{row.newCount}</td><td className="p-3 text-right text-emerald-700">{row.refurbished}</td><td className="p-3 text-right">{row.ready}</td><td className={`p-3 text-right ${row.highHours ? 'text-amber-700 font-semibold' : ''}`}>{row.highHours}</td><td><ChevronRight className="w-4 h-4" /></td></tr>)}</tbody></table></div></section>
    {selected && <section className="border border-blue-200 p-4"><div className="flex justify-between"><div><h3 className="font-bold">{selected.model}</h3><p className="text-xs text-slate-500">{selected.newCount} New • {selected.refurbished} Refurbished • {selected.ready} ready • {selected.highHours} high hours</p></div><button className="text-xs text-blue-700 border-0" onClick={() => setSelectedModel(null)}>Close</button></div><div className="mt-3 flex flex-wrap gap-2">{selected.serials.map((sn) => <button key={sn} onClick={() => { setSelectedSN(sn); setCurrentView('machines'); }} className="px-3 border border-slate-200 font-mono text-xs">{sn}</button>)}</div></section>}
  </div>;
};
