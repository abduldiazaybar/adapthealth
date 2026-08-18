import React, { useRef, useState } from 'react';
import { Camera, Link2, Scan, Truck } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { MobileView } from './MobileApp';
import { MobileScanner } from './MobileScanner';
import { CloudAccountPanel } from '../components/CloudAccountPanel';

export const MobileScanHub: React.FC<{ navigateTo: (view: MobileView, params?: Record<string, string>) => void }> = ({ navigateTo }) => {
  const { boxes, pairingSessions, printerJobs, emailRecords, findPairing, connectPairing, setPairingStatus, recordPairingScan, scanCode, addToast } = useWarehouse();
  const [camera, setCamera] = useState(false);
  const [mode, setMode] = useState<'Machine' | 'Box' | 'Transfer'>('Machine');
  const [code, setCode] = useState('');
  const [pairCode, setPairCode] = useState(new URLSearchParams(window.location.search).get('pair') ?? '');
  const [reviewPairId, setReviewPairId] = useState('');
  const manualInputRef = useRef<HTMLInputElement>(null);
  const connected = pairingSessions.find((item) => item.status === 'Connected');
  const paused = pairingSessions.find((item) => item.status === 'Paused');
  const reviewPair = pairingSessions.find((item) => item.id === reviewPairId);

  const process = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = code.trim();
    if (!value) return;
    if (connected) await recordPairingScan(connected.id, value, mode);
    if (mode === 'Machine' && !connected) await scanCode(value);
    if (mode === 'Box') {
      const box = boxes.find((item) => item.id.toLowerCase() === value.toLowerCase());
      if (box) navigateTo('box-detail', { boxId: box.id });
      else addToast('Unknown box', 'Scan a QR containing only a recorded BX- identifier.', 'danger');
    }
    if (mode === 'Transfer') navigateTo('transfer', { scan: value });
    setCode('');
  };

  const end = (id: string) => {
    if (window.confirm('End and revoke this scanner session?')) setPairingStatus(id, 'Ended');
  };

  return <>{camera && <MobileScanner mode={mode} onClose={() => setCamera(false)} onManualEntry={() => { setCamera(false); window.requestAnimationFrame(() => manualInputRef.current?.focus()); }} navigateTo={navigateTo} />}
    <div className="p-4 space-y-5"><header><p className="text-xs text-slate-500">Mobile scanner</p><h1 className="page-title">Scan</h1></header>
      <CloudAccountPanel compact />
      <section className="border border-slate-200">
        <div className="grid grid-cols-3 border-b border-slate-200">{(['Machine','Box','Transfer'] as const).map((item) => <button key={item} onClick={() => setMode(item)} className={`p-3 text-xs font-bold ${mode === item ? 'bg-sky-50 text-sky-800' : 'bg-white'}`}>{item}</button>)}</div>
        <form onSubmit={process} className="p-4 space-y-3"><label className="text-sm font-semibold">{mode} barcode<input ref={manualInputRef} autoFocus aria-label={`${mode} barcode`} value={code} onChange={(event) => setCode(event.target.value)} placeholder={mode === 'Machine' ? 'Right GS1 DataMatrix or serial' : mode === 'Box' ? 'BX-615582' : 'Scan next box for transfer'} className="block mt-1 w-full border border-slate-300 p-3 font-mono" /></label><button className="primary-button w-full py-3 font-bold flex items-center justify-center gap-2"><Scan className="w-4 h-4" /> Process {mode} Scan</button><button type="button" onClick={() => setCamera(true)} className="secondary-button w-full py-3 flex items-center justify-center gap-2"><Camera className="w-4 h-4" /> Use Camera</button>{mode === 'Transfer' && <button type="button" onClick={() => navigateTo('transfer')} className="secondary-button w-full py-3 flex items-center justify-center gap-2"><Truck className="w-4 h-4" /> Open Transfer Workflow</button>}</form>
      </section>
      <section className="border border-slate-200 p-4"><h2 className="font-bold flex items-center gap-2"><Link2 className="w-4 h-4" /> Pair with Computer</h2>
        {connected ? <div className="mt-3 text-sm"><p className="text-emerald-700 font-semibold">Connected to {connected.station}</p><p>{connected.warehouse} • {connected.user}</p><p className="text-xs text-slate-500">Scans synchronize through Appwrite Realtime for matching signed-in accounts, with the development relay as a fallback.</p><div className="grid grid-cols-2 gap-2 mt-3"><button onClick={() => setPairingStatus(connected.id, 'Paused')} className="secondary-button py-2">Pause scans</button><button onClick={() => end(connected.id)} className="secondary-button py-2 text-red-700">End session</button></div></div>
        : paused ? <div className="mt-3 text-sm"><p className="text-amber-700 font-semibold">Scans paused for {paused.station}</p><div className="grid grid-cols-2 gap-2 mt-3"><button onClick={() => setPairingStatus(paused.id, 'Connected')} className="secondary-button py-2">Resume scans</button><button onClick={() => end(paused.id)} className="secondary-button py-2 text-red-700">End session</button></div></div>
        : reviewPair ? <div className="mt-3 border border-sky-200 p-3"><p className="font-bold">Confirm this computer</p><dl className="text-sm grid grid-cols-[80px_1fr] gap-1 mt-2"><dt>Station</dt><dd>{reviewPair.station}</dd><dt>Warehouse</dt><dd>{reviewPair.warehouse}</dd><dt>Browser</dt><dd>{reviewPair.browser}</dd><dt>User</dt><dd>{reviewPair.user}</dd></dl><button onClick={async () => { if (await connectPairing(pairCode)) addToast('Computer confirmed', 'Mobile scanner joined this development-server session.', 'success'); else addToast('Unable to pair', 'The code expired or is no longer available.', 'danger'); }} className="primary-button w-full py-2 mt-3">Confirm & Join Session</button><button onClick={() => setReviewPairId('')} className="secondary-button w-full py-2 mt-2">Cancel</button></div>
        : <form onSubmit={async (event) => { event.preventDefault(); const pairingId = await findPairing(pairCode); if (pairingId) setReviewPairId(pairingId); else addToast('Unable to pair', 'The code is invalid, expired, already used, or not visible to this signed-in account.', 'danger'); }} className="mt-3 space-y-2"><input aria-label="Pairing code or token" value={pairCode} onChange={(event) => setPairCode(event.target.value)} placeholder="Six-digit code or QR token" className="w-full border border-slate-300 p-3 font-mono" /><button className="secondary-button w-full py-2">Review Computer</button><p className="text-xs text-slate-500">The desktop identity is shown before confirmation. Codes synchronize through Appwrite and expire after two minutes.</p></form>}
      </section>
      <section className="border border-slate-200"><h2 className="p-3 border-b border-slate-200 font-bold">Recent real scan events</h2>{(connected ?? paused)?.scans.slice(0, 8).map((item) => <div key={item.id} className="p-3 border-b border-slate-100"><div className="flex justify-between"><span className="font-mono text-sm">{item.code}</span><span className={item.status === 'Pending' ? 'text-amber-700' : item.status === 'Rejected' || item.status === 'Duplicate' ? 'text-red-700' : 'text-emerald-700'}>{item.status}</span></div><p className="text-xs text-slate-500">{item.mode} • {item.message}</p></div>)}{!(connected ?? paused)?.scans.length && <p className="p-4 text-sm text-slate-500">No scans recorded in the active pairing session.</p>}</section>
      {(connected ?? paused) && <section className="border border-slate-200 p-4 text-xs"><h2 className="font-bold text-sm">Shared results</h2><p className="mt-2">Printer: {printerJobs[0] ? `${printerJobs[0].recordId} — ${printerJobs[0].status}` : 'No jobs'}</p><p>Email: {emailRecords[0] ? `${emailRecords[0].kind} — ${emailRecords[0].status}` : 'No email records'}</p></section>}
    </div>
  </>;
};
