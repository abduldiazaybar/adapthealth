import React, { useState } from 'react';
import { MobileScanner } from './MobileScanner';
import { ArrowLeft, Box, Scan, Trash2, HardDrive, Printer } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { MobileView } from './MobileApp';

export const MobileBoxManagement: React.FC<{ boxId: string, navigateTo: (view: MobileView, params?: Record<string, string>) => void }> = ({ boxId, navigateTo }) => {
  const { boxes, machines, removeMachineFromBox, verifyBox, openPrintModal } = useWarehouse();
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  
  const activeBox = boxes.find(b => b.id === boxId) || { id: boxId, slots: [], status: 'Open' };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open': return 'text-emerald-600 bg-emerald-100 border border-emerald-200';
      case 'sealed': return 'text-amber-600 bg-amber-100 border border-amber-200';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <>
      {isScannerOpen && <MobileScanner onClose={() => setIsScannerOpen(false)} navigateTo={navigateTo} />}
      <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 text-slate-500 font-medium text-sm mb-2">
        <Box className="w-4 h-4" />
        <span className="truncate">Box Management: {activeBox.id}</span>
      </div>

      <div className="bg-white rounded-sm p-5  border border-slate-200">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigateTo('scan')} className="p-1 -ml-1 text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="font-bold text-slate-900 text-lg">Active Scan</h2>
        </div>

        <div className="mb-6 flex justify-between items-start">
          <div>
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">ACTIVE BOX</p>
             <h3 className="text-2xl font-black text-slate-900 leading-tight mb-2 font-mono">{activeBox.id}</h3>
             
             <div className="flex gap-6 mt-4">
               <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Recorded devices</p>
                  <p className="font-bold text-slate-800 text-sm">{activeBox.slots.length} Units</p>
               </div>
               <div><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Location</p><p className="font-bold text-slate-800 text-sm">{'location' in activeBox ? activeBox.location : 'Unknown'}</p></div>
             </div>
          </div>
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1  text-[10px] font-bold uppercase tracking-wider ${getStatusColor(activeBox.status)}`}>
            <span className={`w-1.5 h-1.5  ${activeBox.status.toLowerCase() === 'open' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
            {activeBox.status}
          </div>
        </div>

        <button 
          onClick={() => {
            setIsScannerOpen(true);
          }}
          className="w-full bg-[#1E3A5F] slate-800 text-white font-bold py-3.5 rounded-sm flex items-center justify-center gap-2 mb-6 transition-transform active:scale-95"
        >
          <Scan className="w-5 h-5" />
          Scan to Add Machine
        </button>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
             <h4 className="font-bold text-slate-900">Scanned Contents</h4>
             <span className="text-xs font-semibold text-slate-500">{activeBox.slots.length} items</span>
          </div>
          
          <div className="space-y-3">
             {activeBox.slots.map((sn, idx) => {
              const machine = machines.find(m => m.sn === sn);
              if (!machine) return null;
              return (
                <div key={sn} className="flex items-center justify-between p-3 rounded-sm border border-slate-100 ">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-sm bg-white flex items-center justify-center border border-slate-200">
                      <HardDrive className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-800">{machine.model}</p>
                      <button onClick={() => navigateTo('machine-detail', { sn: machine.sn })} className="text-[10px] font-mono text-sky-700 underline">SN: {machine.sn}</button><p className="text-[10px] text-slate-500">DN {machine.dn} • {machine.operatingHours}h • {machine.condition}</p>
                    </div>
                  </div>
                  <button aria-label={`Remove ${machine.sn}`} onClick={() => { if (window.confirm(`Remove ${machine.sn} and reset verification?`)) removeMachineFromBox(machine.sn, activeBox.id); }} className="text-slate-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <button 
          onClick={() => {
            verifyBox(activeBox.id);
            navigateTo('inventory');
          }}
          className="w-full bg-slate-100 slate-200 text-slate-700 border border-slate-200 font-bold py-3.5 rounded-sm flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
          <Box className="w-5 h-5" />
          Verify Physical Contents
        </button>
        <button onClick={() => openPrintModal('box', activeBox.id)} className="secondary-button w-full mt-2 py-3 flex items-center justify-center gap-2"><Printer className="w-4 h-4" /> Generate Box Label</button>

      </div>
    </div>
    </>
  );
};
