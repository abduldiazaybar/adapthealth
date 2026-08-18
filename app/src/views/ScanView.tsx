import React, { useRef, useState } from 'react';
import { Camera, Keyboard, ScanLine, ShieldAlert, Upload } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { InventoryClass, MachineCondition } from '../types';

const EMPTY_FORM = {
  sn: '', dn: '', deviceIdentifier: '', ref: '', lotNumber: '', manufacturer: 'ResMed', model: '', therapyType: 'Auto-adjusting CPAP', hours: '0', inventoryClass: 'Refurbished' as InventoryClass, condition: 'Working' as MachineCondition, warrantyReason: '',
};

export const ScanView: React.FC = () => {
  const { scanCode, createMachineIntake, models, selectedSN, machines, setCurrentView, addToast } = useWarehouse();
  const [scan, setScan] = useState('');
  const [mode, setMode] = useState<'scan' | 'manual' | 'photo'>('scan');
  const [form, setForm] = useState(EMPTY_FORM);
  const [photo, setPhoto] = useState('');
  const [cameraMessage, setCameraMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const selected = machines.find((item) => item.sn === selectedSN);

  const submitScan = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!scan.trim()) return;
    await scanCode(scan);
    setScan('');
  };

  const submitManual = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.sn.trim() || !form.dn.trim() || !form.model.trim()) {
      addToast('Required fields missing', 'Serial, DN, and exact model are required.', 'danger');
      return;
    }
    if (form.condition === 'Not Working' && !form.warrantyReason.trim()) {
      addToast('Warranty reason required', 'Document why this machine is not working.', 'danger');
      return;
    }
    createMachineIntake({
      sn: form.sn, dn: form.dn, model: form.model, manufacturer: form.manufacturer, therapyType: form.therapyType,
      category: form.therapyType, deviceIdentifier: form.deviceIdentifier.replace(/\D/g, ''), gtin: form.deviceIdentifier.replace(/\D/g, ''),
      ref: form.ref, lotNumber: form.lotNumber, operatingHours: Math.max(0, Number(form.hours) || 0), inventoryClass: form.inventoryClass,
      condition: form.condition, identificationSource: 'Manual', warrantyReason: form.warrantyReason,
      operationalRoute: form.condition === 'Not Working' ? 'Manufacturer Warranty' : 'Usable Inventory',
      warrantyType: form.condition === 'Not Working' ? 'Manufacturer Repair/RMA' : 'None', imageUrl: photo || undefined,
    });
    setForm(EMPTY_FORM);
    setPhoto('');
  };

  const requestCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMessage('Camera capture is unavailable in this browser. Use the photo file control or enter label data manually.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      stream.getTracks().forEach((track) => track.stop());
      setCameraMessage('Camera permission granted. Use Take/Choose Label Photo to capture the label.');
      fileRef.current?.click();
    } catch (error) {
      const denied = error instanceof DOMException && error.name === 'NotAllowedError';
      setCameraMessage(denied ? 'Camera permission was denied. Allow camera access in browser settings or choose an existing photo.' : 'No compatible camera was found. Choose an existing photo or enter the label manually.');
    }
  };

  const capturePhoto = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setCameraMessage('Choose an image file containing the machine label.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(String(reader.result));
      setMode('photo');
      setCameraMessage('Photo retained locally for this intake. Camera AI is not connected; verify and enter the printed fields below.');
    };
    reader.readAsDataURL(file);
  };

  const field = (key: keyof typeof form, label: string, required = false, type = 'text') => (
    <label className="text-sm font-semibold text-slate-700">{label}{required && ' *'}
      <input type={type} required={required} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 font-normal" />
    </label>
  );

  return <div className="scan-page page-content max-w-7xl mx-auto p-6 space-y-5">
    <header><h1 className="page-title">Scan & Intake</h1><p className="text-sm text-slate-500">Scan the right GS1 DataMatrix containing Device ID (01) and Serial (21), or complete a validated manual intake.</p></header>
    <div className="grid lg:grid-cols-12 gap-5">
      <section className="lg:col-span-5 border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex border border-slate-200" role="tablist" aria-label="Intake method">
          {[['scan', ScanLine, 'Barcode'], ['manual', Keyboard, 'Manual'], ['photo', Camera, 'Photo label']].map(([id, Icon, label]) => <button type="button" role="tab" aria-selected={mode === id} key={String(id)} onClick={() => setMode(id as typeof mode)} className={`flex-1 p-3 text-sm font-semibold flex items-center justify-center gap-2 ${mode === id ? 'bg-sky-50 text-sky-800' : 'bg-white'}`}><Icon className="w-4 h-4" />{String(label)}</button>)}
        </div>
        {mode === 'scan' && <form onSubmit={submitScan} className="space-y-4">
          <div className="border border-sky-200 p-5 bg-white"><h2 className="font-bold">Hardware scanner input</h2><p className="text-xs text-slate-500 mt-1">Supports parenthesized GS1, FNC1 separators, `]d2`, known serials, DNs, and box IDs.</p><input autoFocus aria-label="Scanned barcode" value={scan} onChange={(event) => setScan(event.target.value)} placeholder="]d201006194983951701018555792123251105870" className="w-full border border-slate-300 p-3 mt-4 font-mono text-sm" /><button className="primary-button w-full py-3 mt-3 font-bold">Process Scan</button></div>
          <div className="border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Wrong barcode?</strong> A serial-only left barcode is retained, but cannot confirm the model. Scan the right DataMatrix containing Device ID and Serial.</div>
        </form>}
        {mode === 'photo' && <div className="space-y-3"><button type="button" onClick={requestCamera} className="secondary-button w-full p-3 flex items-center justify-center gap-2"><Camera className="w-4 h-4" /> Take/Choose Label Photo</button><input ref={fileRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(event) => capturePhoto(event.target.files?.[0])} />{cameraMessage && <p role="status" className="text-sm border border-amber-200 bg-amber-50 p-3">{cameraMessage}</p>}{photo && <img src={photo} alt="Captured machine label awaiting verified entry" className="w-full max-h-60 object-contain border border-slate-200" />}<div className="border border-slate-200 p-3 text-xs text-slate-600"><strong>Local substitute:</strong> the photo stays in this browser and the worker verifies the fields manually. Production camera AI requires an approved OCR/vision service.</div></div>}
        {(mode === 'manual' || mode === 'photo') && <form onSubmit={submitManual} className="grid sm:grid-cols-2 gap-4">
          {field('sn', 'Serial number', true)}{field('dn', 'DN device number', true)}{field('deviceIdentifier', 'Device Identifier / GTIN')}{field('ref', 'REF / catalog')}{field('lotNumber', 'Lot number')}{field('hours', 'Run hours', true, 'number')}
          <label className="text-sm font-semibold">Manufacturer<input required value={form.manufacturer} onChange={(e) => setForm((c) => ({ ...c, manufacturer: e.target.value }))} className="mt-1 w-full border border-slate-300 px-3 py-2" /></label>
          <label className="text-sm font-semibold">Exact model *<input list="configured-models" required value={form.model} onChange={(e) => setForm((c) => ({ ...c, model: e.target.value }))} className="mt-1 w-full border border-slate-300 px-3 py-2" /><datalist id="configured-models">{models.filter((item) => item.active).map((item) => <option key={item.id} value={item.model} />)}</datalist></label>
          {field('therapyType', 'Therapy type', true)}
          <label className="text-sm font-semibold">Inventory class<select value={form.inventoryClass} onChange={(e) => setForm((c) => ({ ...c, inventoryClass: e.target.value as InventoryClass }))} className="mt-1 w-full border border-slate-300 px-3 py-2"><option>Refurbished</option><option>New</option></select></label>
          <label className="text-sm font-semibold">Condition<select value={form.condition} onChange={(e) => setForm((c) => ({ ...c, condition: e.target.value as MachineCondition }))} className="mt-1 w-full border border-slate-300 px-3 py-2"><option>Working</option><option>Not Working</option></select></label>
          {form.condition === 'Not Working' && <label className="sm:col-span-2 text-sm font-semibold">Warranty reason *<select required value={form.warrantyReason} onChange={(e) => setForm((c) => ({ ...c, warrantyReason: e.target.value }))} className="mt-1 w-full border border-red-300 px-3 py-2"><option value="">Select documented reason</option><option>Will not power on</option><option>Cigarette smell</option><option>Manufacturer repair required</option><option>Other documented defect</option></select></label>}
          <button className="sm:col-span-2 primary-button py-3 font-bold">Save Machine Intake</button>
        </form>}
      </section>
      <aside className="lg:col-span-7 space-y-5">
        <section className="border border-slate-200 bg-white p-5"><h2 className="font-bold">Latest selected record</h2>{selected ? <div className="mt-4 grid sm:grid-cols-3 gap-4 text-sm"><div><span className="text-slate-500">Model</span><p className="font-bold">{selected.model}</p></div><div><span className="text-slate-500">Serial</span><p className="font-mono font-bold">{selected.sn}</p></div><div><span className="text-slate-500">DN</span><p className="font-mono font-bold">{selected.dn || 'Required'}</p></div><div><span className="text-slate-500">Source</span><p>{selected.identificationSource}</p></div><div><span className="text-slate-500">Class / condition</span><p>{selected.inventoryClass} • {selected.condition}</p></div><div><span className="text-slate-500">Route</span><p className={selected.operationalRoute === 'Manufacturer Warranty' ? 'text-red-700 font-semibold' : 'text-emerald-700'}>{selected.operationalRoute}</p></div><button onClick={() => setCurrentView(selected.inventoryClass === 'New' ? 'boxes' : 'cleaning')} className="sm:col-span-3 primary-button py-3 font-bold">{selected.inventoryClass === 'New' ? 'Continue to Boxing' : 'Continue to Cleaning'}</button></div> : <p className="text-sm text-slate-500 mt-3">No record selected. Process a scan or create a manual intake.</p>}</section>
        <section className="border border-slate-200 p-5"><h2 className="font-bold flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-red-700" /> Inventory integrity</h2><ul className="mt-3 text-sm space-y-2 text-slate-600"><li>Duplicate serial records and conflicting associations are rejected.</li><li>Not-working, cigarette-smell, and manufacturer-service units stay searchable but are excluded from usable inventory.</li><li>New units bypass refurbishment cleaning; Refurbished units continue through the cleaning checklist.</li></ul></section>
      </aside>
    </div>
  </div>;
};
