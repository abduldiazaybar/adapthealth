import React, { useMemo, useState } from 'react';
import { Bell, ChevronDown, MapPin, Search, User } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';

export const Header: React.FC = () => {
  const { machines, boxes, transfers, locations, users, settings, setSelectedSN, setSelectedBoxId, setSelectedTransferId, setCurrentView, setActiveWorker, addToast } = useWarehouse();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const activeWorker = localStorage.getItem('warehouseDemoWorker') || 'Local Operator';
  const activeUsers = users.filter((item) => item.active);
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase(); if (!needle) return [];
    return [
      ...machines.filter((item) => [item.sn,item.dn,item.deviceIdentifier,item.model,item.currentLocation].join(' ').toLowerCase().includes(needle)).map((item) => ({ type: 'Machine', id: item.sn, detail: `${item.model} • ${item.dn} • ${item.currentLocation}`, action: () => { setSelectedSN(item.sn); setCurrentView('machines'); } })),
      ...boxes.filter((item) => [item.id,item.location].join(' ').toLowerCase().includes(needle)).map((item) => ({ type: 'Box', id: item.id, detail: `${item.location} • ${item.slots.length} devices`, action: () => { setSelectedBoxId(item.id); setCurrentView('boxes'); } })),
      ...transfers.filter((item) => [item.id,item.destination,item.status].join(' ').toLowerCase().includes(needle)).map((item) => ({ type: 'Transfer', id: item.id, detail: `${item.destination} • ${item.status}`, action: () => { setSelectedTransferId(item.id); setCurrentView('courier'); } })),
      ...locations.filter((item) => item.toLowerCase().includes(needle)).map((item) => ({ type: 'Location', id: item, detail: 'Search warehouse activity for this location', action: () => setCurrentView('activity') })),
    ].slice(0, 12);
  }, [query, machines, boxes, transfers, locations, setSelectedSN, setSelectedBoxId, setSelectedTransferId, setCurrentView]);

  const submit = (event: React.FormEvent) => { event.preventDefault(); if (matches[0]) { matches[0].action(); setOpen(false); } else addToast('No matching records', `No serial, DN, device ID, box, transfer, model, or location matches “${query}”.`, 'warning'); };

  return <header className="desktop-header h-[54px] shrink-0 bg-white border-b border-slate-200 flex items-center sticky top-0 z-30">
    <button type="button" onClick={() => setCurrentView('dashboard')} aria-label="Open Operations" className="brand-lockup h-full w-44 shrink-0 border-r border-slate-200 px-5 flex items-center text-left">
      <span className="brand-adapt">Adapt</span><span className="brand-health">Health</span><span className="brand-plus">+</span>
    </button>
    <div className="flex flex-1 min-w-0 items-center gap-4 px-4">
      <button type="button" onClick={() => setCurrentView('settings')} className="warehouse-selector h-9 min-w-44 px-3 border border-slate-200 flex items-center gap-2 text-xs font-medium whitespace-nowrap">
        <MapPin className="w-3.5 h-3.5" /><span className="truncate">{settings.warehouseName}</span><ChevronDown className="ml-auto w-3 h-3" />
      </button>
      <form onSubmit={submit} className="flex-1 max-w-2xl relative mx-auto"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" /><input aria-label="Global warehouse search" value={query} onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setOpen(true); }} placeholder="Search serial, DM, DN or box" className="w-full h-9 border border-slate-200 pl-9 pr-3 text-xs" />{open && query && <div className="absolute top-[calc(100%+4px)] inset-x-0 bg-white border border-slate-200 max-h-80 overflow-auto z-50">{matches.map((item, index) => <button type="button" key={`${item.type}-${item.id}-${index}`} onClick={() => { item.action(); setOpen(false); }} className="w-full text-left p-3 border-b border-slate-100 hover:bg-blue-50"><span className="text-[10px] text-slate-500 uppercase">{item.type}</span><p className="font-semibold text-sm">{item.id}</p><p className="text-xs text-slate-500">{item.detail}</p></button>)}{!matches.length && <p className="p-4 text-sm text-slate-500">No matching canonical records.</p>}</div>}</form>
      <button type="button" aria-label="Open activity notifications" onClick={() => setCurrentView('activity')} className="relative h-9 w-9 flex items-center justify-center border-0"><Bell className="w-[18px] h-[18px]" /><span className="absolute right-2 top-1.5 w-1.5 h-1.5 bg-blue-600 rounded-full" /></button>
      <label className="h-9 min-w-36 px-2 border border-slate-200 flex items-center gap-2 text-xs"><User className="w-4 h-4" /><span className="sr-only">Active associate</span>{activeUsers.length ? <select value={activeWorker} onChange={(e) => setActiveWorker(e.target.value)} className="min-w-0 flex-1 border-0 p-0 pr-1 bg-white text-xs">{activeUsers.map((item) => <option key={item.id}>{item.name}</option>)}</select> : <span className="min-w-0 flex-1">Local Operator</span>}</label>
    </div>
  </header>;
};
