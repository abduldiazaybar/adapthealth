import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { MobileView } from './MobileApp';

export const MobileActivity: React.FC<{ navigateTo: (view: MobileView, params?: Record<string, string>) => void }> = ({ navigateTo }) => {
  const { activities, machines } = useWarehouse();
  const [query, setQuery] = useState('');
  const [eventType, setEventType] = useState('All');
  const types = Array.from(new Set(activities.map((item) => item.eventType))).sort();
  const rows = useMemo(() => activities.filter((item) => {
    const machine = item.machineSN ? machines.find((entry) => entry.sn === item.machineSN) : undefined;
    const text = [item.event, item.eventType, item.serialOrId, item.machineSN, machine?.model, machine?.dn, item.boxId, item.transferId, item.user, item.location, item.sourceDevice, item.notes].join(' ').toLowerCase();
    return (eventType === 'All' || item.eventType === eventType) && text.includes(query.trim().toLowerCase());
  }), [activities, machines, query, eventType]);

  const open = (machineSN?: string, boxId?: string, transferId?: string) => {
    if (machineSN) navigateTo('machine-detail', { sn: machineSN });
    else if (boxId) navigateTo('box-detail', { boxId });
    else if (transferId) navigateTo('transfer', { transferId });
  };

  return <div className="p-4 space-y-3"><h1 className="section-title">Activity</h1><p className="text-xs text-slate-500">Warehouse-wide immutable event ledger.</p><div className="border border-slate-200 p-3 space-y-2"><label className="relative block"><Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" /><span className="sr-only">Search activity</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Serial, DN, box, transfer, worker…" className="w-full border border-slate-300 p-2 pl-9" /></label><select aria-label="Activity type" value={eventType} onChange={(event) => setEventType(event.target.value)} className="w-full border border-slate-300 p-2"><option>All</option>{types.map((item) => <option key={item}>{item}</option>)}</select></div>{rows.slice(0, 50).map((item) => <button key={item.id} onClick={() => open(item.machineSN, item.boxId, item.transferId)} disabled={!item.machineSN && !item.boxId && !item.transferId} className="w-full border-b border-slate-200 pb-3 text-left disabled:cursor-default"><div className="flex justify-between gap-3"><p className="text-sm font-semibold">{item.event}</p><span className="text-[10px] text-slate-500">{item.eventType}</span></div><p className="text-xs text-slate-500">{item.serialOrId} • {item.user} • {item.location}</p><p className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleString()} • {item.sourceDevice}</p></button>)}{!rows.length && <p className="border border-slate-200 p-5 text-sm text-slate-500">No activity matches these filters.</p>}</div>;
};
