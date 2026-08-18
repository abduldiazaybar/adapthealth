import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Info, TriangleAlert } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { MobileView } from './MobileApp';

export const MobileCleaning: React.FC<{ sn: string; navigateTo: (view: MobileView, params?: Record<string, string>) => void }> = ({ sn, navigateTo }) => {
  const { machines, confirmCleaning, settings } = useWarehouse();
  const machine = machines.find((item) => item.sn === sn);
  const labels = ['Filters replaced', 'Tubing processed', 'Carry case cleaned', 'Power supply checked', 'Data and Info deleted'] as const;
  const [checks, setChecks] = useState<Record<(typeof labels)[number], boolean>>({ 'Filters replaced': true, 'Tubing processed': true, 'Carry case cleaned': true, 'Power supply checked': true, 'Data and Info deleted': true });
  const [notes, setNotes] = useState('');
  const [hours, setHours] = useState(machine?.operatingHours ?? 0);
  const [parts, setParts] = useState<string[]>(['Filter']);
  if (!machine) return <div className="p-4 text-sm text-slate-500">Machine not found.</div>;
  const submit = () => {
    confirmCleaning(machine.sn, { filtersReplaced: checks['Filters replaced'], tubingProcessed: checks['Tubing processed'], carryCaseCleaned: checks['Carry case cleaned'], powerSupplyChecked: checks['Power supply checked'], dataDeleted: checks['Data and Info deleted'] }, notes, hours, parts);
    navigateTo(machine.boxId ? 'box-detail' : 'boxes', machine.boxId ? { boxId: machine.boxId } : {});
  };
  return <div className="p-4 space-y-4">
    <header className="mobile-route-header"><button onClick={() => navigateTo('machine-detail', { sn: machine.sn })} aria-label="Back to machine record" className="border-0"><ArrowLeft className="w-5 h-5" /></button><h1 className="section-title">Cleaning Intake</h1></header>
    <section className="border border-slate-200 p-3 flex gap-3 items-center">{machine.imageUrl && <img src={machine.imageUrl} alt={machine.model} className="w-24 h-16 object-contain" />}<div className="min-w-0"><h2 className="font-bold text-sm">{machine.model}</h2><p className="text-xs mt-1">SN {machine.sn}</p><p className="text-xs">DN {machine.dn}</p><p className={`text-xs ${machine.operatingHours > settings.highHoursThreshold ? 'text-amber-700 font-bold' : ''}`}>{machine.operatingHours.toLocaleString()} hours</p></div></section>
    <p className="border border-blue-200 bg-blue-50 p-2 text-[10px] text-blue-800 flex gap-2"><Info className="w-3.5 h-3.5 shrink-0" /> Department defaults are preselected. Review every line.</p>
    <section className="border border-slate-200 divide-y divide-slate-200">{labels.map((label) => <button key={label} onClick={() => setChecks((current) => ({ ...current, [label]: !current[label] }))} className="w-full bg-white p-3 flex gap-3 items-center text-left text-sm"><span className={`w-5 h-5 rounded-full flex items-center justify-center ${checks[label] ? 'bg-emerald-600 text-white' : 'border border-amber-600 text-amber-700'}`}>{checks[label] ? <CheckCircle2 className="w-4 h-4" /> : <TriangleAlert className="w-3 h-3" />}</span><span>{label}</span><ChevronRight className="w-4 h-4 ml-auto" /></button>)}</section>
    {!checks['Data and Info deleted'] && <p className="border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">Data deletion is not confirmed. Record the reason before completing cleaning.</p>}
    <div className="grid grid-cols-2 gap-3"><label className="text-xs font-semibold">Run hours<input type="number" min={0} value={hours} onChange={(event) => setHours(Number(event.target.value))} className="mt-1 block w-full border border-slate-300 p-2" /></label><fieldset><legend className="text-xs font-semibold">Replacement parts</legend>{['Filter','Tubing','Carry case','Power supply'].map((part) => <label key={part} className="mt-1 flex gap-2 text-[10px]"><input type="checkbox" checked={parts.includes(part)} onChange={() => setParts((current) => current.includes(part) ? current.filter((item) => item !== part) : [...current, part])} /> {part}</label>)}</fieldset></div>
    <label className="block text-xs font-semibold">Cleaning Notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add condition, odor, missing parts, or other notes" className="mt-1 w-full h-24 border border-slate-300 p-3 text-sm" /></label>
    <button onClick={submit} disabled={!checks['Data and Info deleted'] && !notes.trim()} className="primary-button disabled:opacity-40 w-full py-3 font-bold">Confirm Cleaning</button>
    <p className="text-center text-[10px] text-slate-500">Cleaner identity and timestamp are recorded automatically.</p>
  </div>;
};
