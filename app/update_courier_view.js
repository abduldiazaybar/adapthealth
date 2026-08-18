import fs from 'fs';

const code = `import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { Truck, FileText, CheckCircle2, Box as BoxIcon, Download, Search, AlertTriangle, ShieldCheck } from 'lucide-react';

export const CourierView: React.FC = () => {
  const { courierTransfers, selectedCTId, boxes, releaseCourierTransfer, addToast, scanCode, machines } = useWarehouse();
  
  const [scanInput, setScanInput] = useState('');
  
  const activeCT = courierTransfers.find((ct) => ct.id === selectedCTId) || courierTransfers[0];

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    scanCode(scanInput);
    setScanInput('');
  };

  const handleConfirmTransfer = () => {
    releaseCourierTransfer(activeCT.id);
  };

  if (!activeCT) {
    return <div className="p-8 text-center text-slate-500">No active transfers.</div>;
  }

  // Calculate actuals
  let totalUsable = 0;
  let totalHighHours = 0;
  let hasWarranty = false;
  
  const includedBoxes = boxes.filter(b => activeCT.boxIds.includes(b.id));
  
  includedBoxes.forEach(box => {
     box.slots.forEach(sn => {
        const m = machines.find(mach => mach.sn === sn);
        if (m) {
           if (m.warrantyType) hasWarranty = true;
           if (!m.warrantyType && m.condition === 'Working') totalUsable++;
           if (m.operatingHours > 1000) totalHighHours++;
        }
     });
  });

  const isConfirmed = activeCT.status !== 'Draft';

  return (
    <div className="mobile-page max-w-7xl mx-auto space-y-4 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={\`text-[10px] font-bold px-2 py-0.5 border \${isConfirmed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}\`}>
                {activeCT.status.toUpperCase()}
              </span>
              <span className="text-[10px] font-bold text-slate-500">FACILITY TRANSFER</span>
            </div>
            <h1 className="text-3xl font-black font-mono text-slate-900 tracking-tight">{activeCT.id}</h1>
            <p className="text-sm text-slate-600 font-medium mt-1 flex items-center gap-2">
              <span className="font-bold text-slate-800">Dest: {activeCT.destination}</span>
              <span>•</span>
              <span>{activeCT.type} Inventory</span>
              <span>•</span>
              <span>Req: {activeCT.requestedUsableQuantity} Usable</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => addToast('Manifest Exported', 'CSV/PDF generated', 'success')}
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-sm text-xs font-bold flex items-center gap-2 transition-all"
            >
              <FileText className="w-4 h-4 text-slate-500" />
              <span>Manifest</span>
            </button>
            <button
              onClick={handleConfirmTransfer}
              disabled={isConfirmed || hasWarranty}
              className={\`px-5 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2 transition-all \${
                isConfirmed
                  ? 'bg-emerald-700 text-white cursor-not-allowed'
                  : hasWarranty 
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-blue-700 hover:bg-blue-800 text-white'
              }\`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isConfirmed ? 'Confirmed & Sent' : 'Confirm & Send Email'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
         <div className="lg:col-span-8 space-y-6">
            
            {hasWarranty && !isConfirmed && (
               <div className="bg-red-50 border border-red-200 p-4 rounded-sm flex items-start gap-3">
                 <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                 <div>
                    <h3 className="text-sm font-bold text-red-800">Warranty Machine Detected</h3>
                    <p className="text-xs text-red-700 mt-1">
                      A box in this transfer contains a machine routed for manufacturer warranty. 
                      You must physically remove it and re-verify the box before confirming.
                    </p>
                 </div>
               </div>
            )}

            <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
               <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                 <h3 className="font-bold text-slate-900 text-sm">Grouped Manifest ({includedBoxes.length} Boxes)</h3>
               </div>
               <div className="divide-y divide-slate-100">
                 {includedBoxes.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-sm">No boxes added to this draft yet.</div>
                 ) : (
                    includedBoxes.map(box => (
                       <div key={box.id} className="p-0">
                          <div className="bg-slate-50/50 p-3 flex justify-between items-center border-b border-slate-100">
                             <div className="flex items-center gap-3">
                               <BoxIcon className="w-4 h-4 text-slate-400" />
                               <span className="font-mono font-bold text-slate-800 text-sm">{box.id}</span>
                               <span className="text-xs text-slate-500">— {box.slots.length} UNITS</span>
                             </div>
                          </div>
                          <div className="p-3">
                             {box.slots.map(sn => {
                               const m = machines.find(mach => mach.sn === sn);
                               if (!m) return null;
                               return (
                                 <div key={sn} className="flex justify-between items-center py-2 text-xs border-b border-slate-50 last:border-0">
                                   <div className="flex flex-col gap-1">
                                     <span className="font-mono font-bold text-slate-900">SN: {m.sn}</span>
                                     <span className="text-slate-500">Model: {m.model} • DN: {m.dn}</span>
                                   </div>
                                   <div className="text-right flex flex-col gap-1">
                                     <span className={\`font-mono font-bold \${m.operatingHours > 1000 ? 'text-amber-600' : 'text-slate-700'}\`}>
                                       {m.operatingHours.toLocaleString()}h {m.operatingHours > 1000 && '— HIGH HOURS'}
                                     </span>
                                     {m.warrantyType && <span className="text-red-600 font-bold flex items-center justify-end gap-1"><ShieldCheck className="w-3 h-3"/> WARRANTY</span>}
                                   </div>
                                 </div>
                               );
                             })}
                          </div>
                       </div>
                    ))
                 )}
               </div>
            </div>
         </div>

         <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-4">
               <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Scan Boxes</h3>
               {!isConfirmed ? (
                 <form onSubmit={handleScanSubmit} className="relative">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                   <input
                     type="text"
                     value={scanInput}
                     onChange={(e) => setScanInput(e.target.value)}
                     placeholder="Scan Box QR (e.g. BX-123)..."
                     className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-sm text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                   />
                 </form>
               ) : (
                 <p className="text-xs text-slate-500">Transfer is locked and sent. Scan disabled.</p>
               )}
            </div>

            <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-3">
               <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Transfer Summary</h3>
               <div className="flex justify-between items-center text-xs">
                 <span className="text-slate-500 font-bold">Total Boxes</span>
                 <span className="font-mono font-bold text-slate-900">{includedBoxes.length}</span>
               </div>
               <div className="flex justify-between items-center text-xs border-t border-slate-100 pt-2">
                 <span className="text-slate-500 font-bold">Target Usable</span>
                 <span className="font-mono font-bold text-slate-900">{activeCT.requestedUsableQuantity}</span>
               </div>
               <div className="flex justify-between items-center text-xs">
                 <span className="text-slate-500 font-bold">Current Usable</span>
                 <span className={\`font-mono font-bold \${totalUsable >= activeCT.requestedUsableQuantity ? 'text-emerald-600' : 'text-slate-900'}\`}>
                   {totalUsable}
                 </span>
               </div>
               <div className="flex justify-between items-center text-xs">
                 <span className="text-slate-500 font-bold">High Hours Included</span>
                 <span className="font-mono font-bold text-amber-600">{totalHighHours}</span>
               </div>
               <div className="flex justify-between items-center text-xs border-t border-slate-100 pt-2">
                 <span className="text-slate-500 font-bold">Recipient</span>
                 <span className="font-bold text-slate-900">{activeCT.recipient}</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
`;

fs.writeFileSync('src/views/CourierView.tsx', code);
