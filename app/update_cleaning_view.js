import fs from 'fs';

const cleaningViewContent = `import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { ChevronRight, Image as ImageIcon, CheckCircle2, History, Printer, Save, Check } from 'lucide-react';

export const CleaningView: React.FC = () => {
  const { machines, selectedSN, setCurrentView, addToast, updateMachineHours } = useWarehouse();
  
  const currentMachine = machines.find((m) => m.sn === selectedSN);
  const [cleaningNotes, setCleaningNotes] = useState('');
  const [exceptions, setExceptions] = useState<Record<string, boolean>>({});

  if (!currentMachine) {
    return (
      <div className="mobile-page max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <p>No machine selected for cleaning.</p>
        <button 
          onClick={() => setCurrentView('scan')}
          className="mt-4 text-blue-600 font-bold hover:underline"
        >
          Return to Scan & Intake
        </button>
      </div>
    );
  }

  const checklistItems = [
    'Filters replaced',
    'Tubing processed',
    'Carry case cleaned',
    'Power supply checked',
    'Data and Info deleted'
  ];

  const handleToggleException = (item: string) => {
    setExceptions(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const confirmCleaning = () => {
    // Generate event, update status, etc.
    const exceptionList = checklistItems.filter(item => exceptions[item]);
    
    // Simulating the save event
    addToast('Cleaning Confirmed', \`Recorded for \${currentMachine.sn}\`, 'success');
    setCurrentView('boxes');
  };

  return (
    <div className="mobile-page max-w-7xl mx-auto h-full flex flex-col">
      <div className="mb-6 flex flex-col gap-2">
        <div className="flex items-center text-sm font-semibold text-slate-500">
          <button onClick={() => setCurrentView('scan')} className="hover:text-slate-900 transition-colors">Scan & Intake</button>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-slate-900">SN {currentMachine.sn}</span>
        </div>
        <div className="flex justify-between items-end">
          <h1 className="page-title text-slate-900 tracking-tight">Machine Intake & Cleaning</h1>
          <div className="flex items-center gap-2 bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-bold border border-slate-200">
             IN PROGRESS
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Record */}
        <div className="lg:col-span-7 flex flex-col gap-6">
           
           <div className="bg-white border border-slate-200 rounded-sm p-6">
             <div className="flex gap-6">
                <div className="w-32 h-32 bg-white rounded-sm border border-slate-200 flex items-center justify-center p-2">
                   {currentMachine.imageUrl ? (
                     <img src={currentMachine.imageUrl} alt={currentMachine.model} className="w-full h-full object-contain mix-blend-multiply" />
                   ) : (
                     <ImageIcon className="w-10 h-10 text-slate-300" />
                   )}
                </div>
                <div className="flex-1 flex flex-col justify-between">
                   <div>
                     <h2 className="section-title text-slate-900 mb-1">{currentMachine.model}</h2>
                     <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">{currentMachine.manufacturer}</span>
                     </div>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-y-4 gap-x-6 mt-4 text-sm bg-white p-4 rounded-sm border border-slate-200">
                      <div>
                        <span className="text-slate-500 font-medium block text-xs">Serial</span>
                        <span className="font-bold text-slate-900">{currentMachine.sn}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-medium block text-xs">DN</span>
                        <span className="font-bold text-slate-900">{currentMachine.dn}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-medium block text-xs">Device Identifier</span>
                        <span className="font-bold text-slate-900">{currentMachine.deviceIdentifier || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-medium block text-xs">Hours</span>
                        <span className={\`font-bold \${currentMachine.operatingHours > 1000 ? 'text-amber-600' : 'text-slate-900'}\`}>
                          {currentMachine.operatingHours.toLocaleString()}
                          {currentMachine.operatingHours > 1000 && ' (HIGH)'}
                        </span>
                      </div>
                   </div>
                </div>
             </div>
             
             <div className="grid grid-cols-3 gap-4 mt-4 text-xs font-semibold">
               <div className="p-3 border border-slate-200 rounded-sm bg-slate-50 flex justify-between items-center">
                 <span className="text-slate-500">Source</span>
                 <span className="text-slate-900">{currentMachine.identificationSource}</span>
               </div>
               <div className="p-3 border border-slate-200 rounded-sm bg-slate-50 flex justify-between items-center">
                 <span className="text-slate-500">Class</span>
                 <span className="text-slate-900">{currentMachine.inventoryClass}</span>
               </div>
               <div className="p-3 border border-slate-200 rounded-sm bg-slate-50 flex justify-between items-center">
                 <span className="text-slate-500">Condition</span>
                 <span className={\`\${currentMachine.condition === 'Working' ? 'text-emerald-700' : 'text-red-600'}\`}>
                   {currentMachine.condition}
                 </span>
               </div>
             </div>
           </div>

           {currentMachine.inventoryClass === 'Refurbished' && (
             <div className="bg-white border border-slate-200 rounded-sm p-6">
               <h3 className="font-bold text-slate-900 mb-4 text-sm">Rapid Cleaning Confirmation</h3>
               <div className="space-y-2 mb-6 border border-slate-200 rounded-sm overflow-hidden">
                  {checklistItems.map((item, i) => {
                    const isException = exceptions[item];
                    return (
                      <div key={i} className={\`flex items-center justify-between p-3 border-b border-slate-200 last:border-0 \${isException ? 'bg-amber-50' : 'bg-white'}\`}>
                         <div className="flex items-center gap-3">
                           {!isException ? (
                             <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                           ) : (
                             <div className="w-5 h-5 rounded-full border-2 border-amber-500 bg-amber-100 flex items-center justify-center">
                               <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                             </div>
                           )}
                           <span className={\`font-semibold text-sm \${isException ? 'text-amber-900' : 'text-slate-900'}\`}>{item}</span>
                         </div>
                         <button 
                           onClick={() => handleToggleException(item)}
                           className={\`text-xs font-bold px-3 py-1 border rounded-sm transition-colors \${isException ? 'border-amber-300 text-amber-700 hover:bg-amber-100' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}\`}
                         >
                           {isException ? 'Clear Exception' : 'Mark Exception'}
                         </button>
                      </div>
                    );
                  })}
               </div>
               
               <div className="mb-6">
                 <label className="block text-xs font-bold text-slate-700 mb-2">Cleaning Notes (Optional)</label>
                 <textarea 
                   value={cleaningNotes}
                   onChange={e => setCleaningNotes(e.target.value)}
                   placeholder="Add condition, odor, missing parts, or other notes..."
                   className="w-full bg-white border border-slate-200 rounded-sm p-3 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none"
                   rows={3}
                 />
               </div>

               <button
                 onClick={confirmCleaning}
                 className="w-full py-4 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-sm flex items-center justify-center gap-2 transition-colors"
               >
                 <Check className="w-5 h-5" />
                 Confirm Cleaning
               </button>
             </div>
           )}

           {currentMachine.inventoryClass === 'New' && (
             <div className="bg-white border border-slate-200 rounded-sm p-6 text-center text-slate-600">
               <p className="font-semibold mb-2">New Unit - No Cleaning Required</p>
               <button
                 onClick={confirmCleaning}
                 className="mt-4 px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-sm inline-flex items-center gap-2 transition-colors"
               >
                 <Check className="w-5 h-5" />
                 Continue to Boxing
               </button>
             </div>
           )}

        </div>
        
        {/* Right Column: Mini Audit */}
        <div className="lg:col-span-5 flex flex-col gap-6">
           <div className="bg-white border border-slate-200 rounded-sm p-6">
              <h3 className="font-bold text-slate-900 mb-4 text-sm flex items-center gap-2">
                 <History className="w-4 h-4 text-slate-400" />
                 Machine Audit Trail
              </h3>
              <div className="space-y-4">
                 {currentMachine.auditHistory.map((audit, i) => (
                    <div key={i} className="flex gap-4 relative">
                       {i !== currentMachine.auditHistory.length - 1 && (
                         <div className="absolute top-6 left-2.5 w-px h-full bg-slate-200"></div>
                       )}
                       <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center shrink-0 mt-0.5 z-10">
                         <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>
                       </div>
                       <div>
                          <p className="font-bold text-slate-800 text-sm">{audit.action}</p>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-xs font-semibold text-slate-500">{audit.user}</span>
                             <span className="text-slate-300">•</span>
                             <span className="text-xs text-slate-400">{audit.timestamp}</span>
                          </div>
                          {audit.details && (
                             <p className="text-xs text-slate-500 mt-1">{audit.details}</p>
                          )}
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
`;

fs.writeFileSync('src/views/CleaningView.tsx', cleaningViewContent);
