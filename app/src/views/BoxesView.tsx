import React, { useMemo, useState } from 'react';
import { Box as BoxIcon, CheckSquare, Plus, Printer, Search, Trash2 } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';

export const BoxesView: React.FC = () => {
  const { boxes, machines, settings, selectedBoxId, setSelectedBoxId, createBox, addMachineToBox, removeMachineFromBox, verifyBox, verifyBoxForTransfer, openPrintModal, transfers, addBoxToTransfer, setSelectedSN, setSelectedTransferId, setCurrentView } = useWarehouse();
  const [search, setSearch] = useState('');
  const [machineSN, setMachineSN] = useState('');
  const [notes, setNotes] = useState('');
  const [draftId, setDraftId] = useState('');
  const active = boxes.find((box) => box.id === selectedBoxId) ?? boxes[0];
  const filtered = boxes.filter((box) => box.id.toLowerCase().includes(search.toLowerCase()) || box.location.toLowerCase().includes(search.toLowerCase()));
  const activeMachines = useMemo(() => active?.slots.map((sn) => machines.find((machine) => machine.sn === sn)).filter(Boolean) ?? [], [active, machines]);
  const available = machines.filter((machine) => !machine.boxId);
  const drafts = transfers.filter((transfer) => transfer.status === 'Draft');

  if (!active) return <div className="p-6"><button onClick={() => createBox()} className="primary-button px-4 py-2">Create first box</button></div>;

  return (
    <div className="boxes-page page-content max-w-7xl mx-auto p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div><h1 className="page-title">Boxes</h1><p className="text-sm text-slate-500">Device count reflects system records, not a standard box size.</p></div>
        <button onClick={() => createBox()} className="primary-button px-4 py-2 flex items-center gap-2 text-sm font-semibold"><Plus className="w-4 h-4" /> Create Box</button>
      </div>
      <div className="grid lg:grid-cols-[300px_minmax(0,1fr)] gap-5">
        <aside className="border border-slate-200 bg-white">
          <div className="p-3 border-b border-slate-200 relative"><Search className="absolute left-6 top-6 -translate-y-1/2 w-4 h-4 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search box or location" className="w-full pl-9 pr-3 py-2 border border-slate-200 text-sm" /></div>
          <div className="divide-y divide-slate-100 max-h-[68vh] overflow-y-auto">
            {filtered.map((box) => <button key={box.id} onClick={() => setSelectedBoxId(box.id)} className={`w-full text-left p-4 ${box.id === active.id ? 'bg-sky-50' : 'bg-white'}`}><div className="flex justify-between"><span className="font-mono font-bold">{box.id}</span><span className={`text-[10px] font-semibold ${box.verification ? 'text-emerald-700' : 'text-amber-700'}`}>{box.verification ? 'VERIFIED' : 'VERIFY'}</span></div><p className="text-xs text-slate-500 mt-1">{box.location}</p><p className="text-xs text-slate-700 mt-2">{box.slots.length} devices currently recorded</p><span className="text-[10px] text-slate-400">{box.sample ? 'SAMPLE RECORD' : 'USER-CREATED'}</span></button>)}
          </div>
        </aside>
        <section className="min-w-0 space-y-5">
          <div className="border border-slate-200 bg-white p-5">
            <div className="flex flex-col sm:flex-row justify-between gap-3">
              <div><p className="text-xs text-slate-500">BOX RECORD</p><h2 className="text-2xl font-mono font-semibold">{active.id}</h2><p className="text-sm text-slate-500">{active.location} • {active.slots.length} devices currently recorded</p></div>
              <button onClick={() => openPrintModal('box', active.id)} className="secondary-button px-4 py-2 flex items-center gap-2 text-sm"><Printer className="w-4 h-4" /> Generate Box Label</button>
            </div>
            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              <select value={machineSN} onChange={(event) => setMachineSN(event.target.value)} className="flex-1 border border-slate-200 px-3 py-2 text-sm bg-white"><option value="">Select unboxed machine</option>{available.map((machine) => <option key={machine.sn} value={machine.sn}>{machine.sn} — {machine.model} — {machine.inventoryClass}</option>)}</select>
              <button onClick={() => { if (machineSN && addMachineToBox(machineSN, active.id)) setMachineSN(''); }} className="primary-button px-4 py-2 text-sm font-semibold">Add Device</button>
            </div>
          </div>

          <div className="border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-sm"><thead className="border-b border-slate-200 text-xs text-slate-500"><tr><th className="p-3 text-left">Serial</th><th className="p-3 text-left">Device / model</th><th className="p-3 text-left">DN</th><th className="p-3 text-left">Condition</th><th className="p-3 text-left">Location</th><th className="p-3 text-right">Hours</th><th className="p-3" /></tr></thead><tbody className="divide-y divide-slate-100">
              {activeMachines.map((item) => item && <tr key={item.sn}><td className="p-3"><button onClick={() => { setSelectedSN(item.sn); setCurrentView('machines'); }} className="font-mono font-bold text-sky-700 underline-offset-2 hover:underline">{item.sn}</button></td><td className="p-3">{item.model}<span className="block text-[10px] text-slate-500">{item.inventoryClass} • {item.operationalRoute}</span></td><td className="p-3 font-mono">{item.dn}</td><td className="p-3">{item.condition}</td><td className="p-3">{item.currentLocation}</td><td className={`p-3 text-right font-semibold ${item.operatingHours > settings.highHoursThreshold ? 'text-amber-700' : ''}`}>{item.operatingHours.toLocaleString()}{item.operatingHours > settings.highHoursThreshold && ' — HIGH'}</td><td className="p-3 text-right"><button aria-label={`Remove ${item.sn}`} onClick={() => { if (window.confirm(`Remove ${item.sn} from ${active.id}? This will reset physical verification and append an audit event.`)) removeMachineFromBox(item.sn, active.id); }} className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button></td></tr>)}
              {!activeMachines.length && <tr><td colSpan={7} className="p-8 text-center text-slate-500">No devices recorded. There is no fixed box capacity.</td></tr>}
            </tbody></table>
          </div>

          <div className={`border p-5 ${active.verification ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
            <div className="flex items-start gap-3"><CheckSquare className={`w-5 h-5 mt-0.5 ${active.verification ? 'text-emerald-700' : 'text-amber-700'}`} /><div className="flex-1"><h3 className="font-bold">{active.verification ? 'Physical contents verified' : 'Verification required for transfer'}</h3>{active.verification ? <p className="text-xs mt-1">{active.verification.verifiedBy} • {new Date(active.verification.verifiedAt).toLocaleString()} • {active.verification.sourceDevice}</p> : <p className="text-xs mt-1">Check the physical box against all recorded serials.</p>}<textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Discrepancy notes (optional)" className="w-full mt-3 p-2 border border-slate-200 bg-white text-sm" /><button onClick={() => verifyBox(active.id, notes)} className="mt-2 primary-button px-4 py-2 text-sm font-semibold">I verified the physical box contents</button></div></div>
          </div>

          <div className="border border-slate-200 p-5 bg-white"><h3 className="font-bold mb-3">Add to Draft Transfer</h3><div className="flex flex-wrap gap-2"><select value={draftId} onChange={(event) => setDraftId(event.target.value)} className="flex-1 min-w-52 border border-slate-200 p-2 text-sm"><option value="">Select draft transfer</option>{drafts.map((transfer) => <option key={transfer.id} value={transfer.id}>{transfer.id} — {transfer.destination} — {transfer.type}</option>)}</select>{draftId && active.verification?.transferId !== draftId && <button onClick={() => verifyBoxForTransfer(active.id, draftId, notes)} className="secondary-button px-4 py-2 text-sm font-semibold">Verify for This Transfer</button>}<button onClick={() => { if (draftId && addBoxToTransfer(draftId, active.id)) { setSelectedTransferId(draftId); setCurrentView('courier'); } }} className="secondary-button px-4 py-2 text-sm font-semibold">Add to Transfer</button></div></div>

          <div className="border border-slate-200 p-5 bg-white"><h3 className="font-bold mb-3">Box Audit</h3><div className="divide-y divide-slate-100">{active.auditHistory.map((entry) => <div key={entry.id} className="py-3 flex justify-between gap-4"><div><p className="text-sm font-semibold">{entry.action}</p><p className="text-xs text-slate-500">{entry.details}</p></div><p className="text-xs text-slate-500 whitespace-nowrap">{new Date(entry.timestamp).toLocaleString()}</p></div>)}</div></div>
        </section>
      </div>
    </div>
  );
};
