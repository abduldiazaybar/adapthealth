import React from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { CheckCircle2, Edit3, ShieldCheck } from 'lucide-react';
import type { InventoryClass, MachineCondition } from '../types';

export const UDIConfirmationModal: React.FC = () => {
  const { udiConfirmation, setUdiConfirmation, confirmUdiMachine, setUnknownModelModal } = useWarehouse();

  if (!udiConfirmation.isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="udi-confirmation-title">
      <div className="bg-white rounded-sm  w-full max-w-md overflow-hidden">
        <div className="p-6 text-center space-y-4">
           <div className="w-16 h-16 bg-blue-100  flex items-center justify-center mx-auto mb-2 ">
             <ShieldCheck className="w-8 h-8 text-blue-600" />
           </div>
           
           <h2 id="udi-confirmation-title" className="page-title text-slate-900">{udiConfirmation.model}</h2>
           <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">{udiConfirmation.category}</p>
           
           <div className=" rounded-sm p-4 text-sm text-left border border-slate-100 space-y-3 font-mono mt-6">
             <div className="flex justify-between">
                <span className="text-slate-500">Serial:</span>
                <span className="font-bold text-slate-900">{udiConfirmation.sn}</span>
             </div>
             {udiConfirmation.lot && (
             <div className="flex justify-between">
                <span className="text-slate-500">Lot:</span>
                <span className="font-bold text-slate-900">{udiConfirmation.lot}</span>
             </div>
             )}
             <div className="flex justify-between">
                <span className="text-slate-500">Device ID:</span>
                <span className="font-bold text-slate-900">{udiConfirmation.di}</span>
             </div>
             <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="text-slate-500">Source:</span>
                <span className="font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-sm">{udiConfirmation.source}</span>
             </div>
           </div>
           <div className="grid grid-cols-2 gap-3 text-left">
             <label className="text-xs font-semibold">DN device number *<input aria-label="DN device number" required value={udiConfirmation.dn} onChange={(e) => setUdiConfirmation((current) => ({ ...current, dn: e.target.value }))} className="mt-1 w-full border border-slate-300 p-2 font-mono" /></label>
             <label className="text-xs font-semibold">Run hours<input aria-label="Run hours" type="number" min={0} value={udiConfirmation.hours} onChange={(e) => setUdiConfirmation((current) => ({ ...current, hours: Number(e.target.value) }))} className="mt-1 w-full border border-slate-300 p-2" /></label>
             <label className="text-xs font-semibold">Inventory class<select value={udiConfirmation.inventoryClass} onChange={(e) => setUdiConfirmation((current) => ({ ...current, inventoryClass: e.target.value as InventoryClass }))} className="mt-1 w-full border border-slate-300 p-2"><option>Refurbished</option><option>New</option></select></label>
             <label className="text-xs font-semibold">Condition<select value={udiConfirmation.condition} onChange={(e) => setUdiConfirmation((current) => ({ ...current, condition: e.target.value as MachineCondition }))} className="mt-1 w-full border border-slate-300 p-2"><option>Working</option><option>Not Working</option></select></label>
             {udiConfirmation.condition === 'Not Working' && <label className="col-span-2 text-xs font-semibold">Warranty reason *<select required value={udiConfirmation.warrantyReason} onChange={(e) => setUdiConfirmation((current) => ({ ...current, warrantyReason: e.target.value }))} className="mt-1 w-full border border-red-300 p-2"><option value="">Select reason</option><option>Will not power on</option><option>Cigarette smell</option><option>Manufacturer repair required</option><option>Other documented defect</option></select></label>}
           </div>
        </div>
        
        <div className="p-4  border-t border-slate-200 flex gap-3">
           <button 
             onClick={() => {
                setUdiConfirmation({ ...udiConfirmation, isOpen: false });
                setUnknownModelModal({
                   isOpen: true,
                   sn: udiConfirmation.sn,
                   gtin: udiConfirmation.di
                });
             }}
             className="flex-1 py-3 bg-white border border-slate-300 text-slate-700 rounded-sm font-bold flex items-center justify-center gap-2 transition-colors"
           >
             <Edit3 className="w-4 h-4" /> Correct Model
           </button>
           <button 
             onClick={confirmUdiMachine}
             className="flex-1 py-3 bg-blue-600 text-white rounded-sm font-bold flex items-center justify-center gap-2  blue-700 transition-colors"
           >
             <CheckCircle2 className="w-5 h-5" /> Confirm Machine
           </button>
        </div>
      </div>
    </div>
  );
};
