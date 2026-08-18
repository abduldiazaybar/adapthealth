import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { ChevronRight, Printer, Settings, CheckCircle2, History, Copy, Eye } from 'lucide-react';

export const PrintLabelView: React.FC = () => {
  const { machines, selectedSN, setCurrentView, addToast } = useWarehouse();
  const [copies, setCopies] = useState(1);
  
  const currentMachine = machines.find((m) => m.sn === selectedSN);

  if (!currentMachine) {
    return (
      <div className="mobile-page max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <p>No machine selected for printing.</p>
        <button 
          onClick={() => setCurrentView('scan')}
          className="mt-4 text-blue-600 font-bold hover:underline"
        >
          Return to Scan & Intake
        </button>
      </div>
    );
  }

  return (
    <div className="mobile-page max-w-7xl mx-auto h-full flex flex-col">
      {/* Breadcrumb & Header */}
      <div className="mb-6 flex flex-col gap-2">
        <div className="flex items-center text-sm font-semibold text-slate-500">
          <button onClick={() => setCurrentView('scan')} className="hover:text-slate-900 transition-colors">Scan & Intake</button>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-slate-900">Print Label</span>
        </div>
        <div className="flex justify-between items-end">
          <h1 className="page-title text-slate-900 tracking-tight">LogiPrint Pro</h1>
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('OPEN_PRINT_SETTINGS'))}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-semibold text-sm transition-colors"
          >
            <Settings className="w-4 h-4" />
            Printer Settings
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Machine Data */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           <div className="bg-white border border-slate-200 rounded-sm p-6 ">
              <h3 className="font-bold text-slate-900 mb-6">Machine Data</h3>
              <div className="space-y-4">
                 <div className=" rounded-sm p-3 border border-slate-100">
                    <span className="block text-xs font-semibold text-slate-500 mb-1">Model</span>
                    <span className="font-bold text-slate-900">{currentMachine.model}</span>
                 </div>
                 <div className=" rounded-sm p-3 border border-slate-100">
                    <span className="block text-xs font-semibold text-slate-500 mb-1">Serial Number</span>
                    <div className="flex items-center justify-between">
                       <span className="font-bold text-slate-900">{currentMachine.sn}</span>
                       <button className="text-blue-600 hover:text-blue-700" onClick={() => addToast('Copied', 'Serial number copied', 'info')}><Copy className="w-4 h-4" /></button>
                    </div>
                 </div>
                 <div className=" rounded-sm p-3 border border-slate-100">
                    <span className="block text-xs font-semibold text-slate-500 mb-1">DM Number</span>
                    <span className="font-bold text-slate-900">{currentMachine.dn}</span>
                 </div>
                 <div className=" rounded-sm p-3 border border-slate-100">
                    <span className="block text-xs font-semibold text-slate-500 mb-1">Operating Hours</span>
                    <span className="font-bold text-slate-900">{currentMachine.operatingHours.toLocaleString()}</span>
                 </div>
                 <div className="bg-emerald-50 rounded-sm p-3 border border-emerald-100 flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-semibold text-emerald-700 mb-1">Status</span>
                      <span className="font-bold text-emerald-900">Cleaned & Ready</span>
                    </div>
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                 </div>
              </div>
           </div>
        </div>

        {/* Middle Column: Label Preview */}
        <div className="lg:col-span-5 flex flex-col gap-6">
           <div className="bg-white border border-slate-200 rounded-sm p-6  flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold text-slate-900">Label Preview (4x6 in)</h3>
                 <button className="text-slate-400 hover:text-slate-600"><Eye className="w-5 h-5" /></button>
              </div>
              
              <div className="flex-1 bg-slate-100 rounded-sm mobile-page flex items-center justify-center">
                 {/* The Label */}
                 <div className="bg-white w-full max-w-[300px] aspect-[4/6]  border border-slate-200 p-6 flex flex-col">
                    <div className="flex justify-between items-start border-b-2 border-black pb-2 mb-2">
                       <span className="font-black text-xl tracking-tighter">CPAP<br/>RETURN</span>
                       <span className="font-bold text-sm bg-black text-white px-2 py-0.5 rounded-sm">Q-PASS</span>
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-center items-center py-4 space-y-4">
                       <div className="text-center w-full">
                          <span className="block font-bold text-sm text-slate-500">DM NUMBER</span>
                          <span className="block font-black text-2xl tracking-tight">{currentMachine.dn}</span>
                       </div>
                       
                       {/* Barcode Mock */}
                       <div className="w-full h-20 bg-slate-100 flex items-center justify-center p-2 relative">
                         <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30">
                           <svg width="100%" height="40" preserveAspectRatio="none">
                             <rect x="10%" width="2%" height="100%" />
                             <rect x="14%" width="4%" height="100%" />
                             <rect x="22%" width="1%" height="100%" />
                             <rect x="26%" width="5%" height="100%" />
                             <rect x="34%" width="2%" height="100%" />
                             <rect x="38%" width="1%" height="100%" />
                             <rect x="42%" width="6%" height="100%" />
                             <rect x="52%" width="2%" height="100%" />
                             <rect x="56%" width="4%" height="100%" />
                             <rect x="64%" width="3%" height="100%" />
                             <rect x="70%" width="1%" height="100%" />
                             <rect x="74%" width="5%" height="100%" />
                             <rect x="82%" width="2%" height="100%" />
                             <rect x="86%" width="4%" height="100%" />
                           </svg>
                         </div>
                       </div>
                       
                       <div className="text-center w-full">
                          <span className="block font-bold text-sm text-slate-500">SERIAL NO.</span>
                          <span className="block font-bold text-lg font-mono">{currentMachine.sn}</span>
                       </div>
                    </div>
                    
                    <div className="border-t-2 border-black pt-2 mt-2 flex justify-between text-xs font-bold">
                       <span>{new Date().toLocaleDateString()}</span>
                       <span>{currentMachine.model}</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Right Column: Print Settings */}
        <div className="lg:col-span-3 flex flex-col gap-6">
           <div className="bg-white border border-slate-200 rounded-sm p-6 ">
              <h3 className="font-bold text-slate-900 mb-6">Print Job</h3>
              
              <div className="space-y-4">
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">Printer</label>
                    <select className="w-full  border border-slate-200 rounded-sm p-2.5 font-bold text-slate-900 text-sm focus:ring-2 focus:ring-blue-100 outline-none">
                       <option>Zebra ZD421 (Station 1)</option>
                       <option>Zebra ZD421 (Station 2)</option>
                       <option>Brother QL-820NWB</option>
                    </select>
                 </div>
                 
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">Label Type</label>
                    <select className="w-full  border border-slate-200 rounded-sm p-2.5 font-bold text-slate-900 text-sm focus:ring-2 focus:ring-blue-100 outline-none">
                       <option>4x6 Standard Intake</option>
                       <option>2x1 Asset Tag</option>
                    </select>
                 </div>
                 
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">Copies</label>
                    <div className="flex items-center gap-2">
                       <button onClick={() => setCopies(Math.max(1, copies - 1))} className="w-10 h-10 rounded-sm bg-slate-100 text-slate-600 font-bold slate-200">-</button>
                       <input type="number" value={copies} onChange={e => setCopies(Number(e.target.value))} className="flex-1 w-full h-10 text-center font-bold text-lg border border-slate-200 rounded-sm" />
                       <button onClick={() => setCopies(copies + 1)} className="w-10 h-10 rounded-sm bg-slate-100 text-slate-600 font-bold slate-200">+</button>
                    </div>
                 </div>

                 <button 
                   className="w-full py-4 bg-blue-600 text-white rounded-sm font-bold flex items-center justify-center gap-2  blue-700 transition-colors"
                   onClick={() => {
                     addToast('Printing', `Sent ${copies} labels to Zebra ZD421`, 'success');
                     setTimeout(() => setCurrentView('scan'), 1500);
                   }}
                 >
                    <Printer className="w-5 h-5" /> Print Label
                 </button>
              </div>
           </div>

           {/* Recent Prints */}
           <div className="bg-white border border-slate-200 rounded-sm p-6  flex-1">
              <div className="flex items-center gap-2 mb-4">
                 <History className="w-4 h-4 text-slate-400" />
                 <h3 className="font-bold text-slate-900 text-sm">Recent Prints</h3>
              </div>
              <div className="space-y-3">
                 {[1, 2, 3].map(i => (
                   <div key={i} className="flex justify-between items-center text-sm p-2 rounded-sm border border-transparent hover:border-slate-100">
                      <div>
                        <span className="block font-bold text-slate-900">SN 992834{i}</span>
                        <span className="text-xs text-slate-500">10:4{i} AM</span>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 text-xs font-bold">Reprint</button>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
