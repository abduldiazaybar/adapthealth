import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { ChevronRight, History, Check } from 'lucide-react';

export const CleaningView: React.FC = () => {
  const { machines, settings, selectedSN, setCurrentView, confirmCleaning: saveCleaning } = useWarehouse();
  
  const currentMachine = machines.find((m) => m.sn === selectedSN);
  const [cleaningNotes, setCleaningNotes] = useState('');
  const [runHours, setRunHours] = useState(() => String(currentMachine?.operatingHours ?? 0));
  const [replacementParts, setReplacementParts] = useState<string[]>(['Filter']);
  
  // Pre-check all department-default cleaning items
  const [exceptions, setExceptions] = useState<Record<string, boolean>>({
    'Filters replaced': true,
    'Tubing processed': true,
    'Carry case cleaned': true,
    'Power supply checked': true,
    'Data and Info deleted': true
  });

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
    saveCleaning(currentMachine.sn, {
      filtersReplaced: exceptions['Filters replaced'],
      tubingProcessed: exceptions['Tubing processed'],
      carryCaseCleaned: exceptions['Carry case cleaned'],
      powerSupplyChecked: exceptions['Power supply checked'],
      dataDeleted: exceptions['Data and Info deleted'],
    }, cleaningNotes, Number(runHours), replacementParts);
    setCurrentView('boxes');
  };

  return (
    <div className="mobile-page max-w-5xl mx-auto h-full flex flex-col">
      <div className="mb-6 flex flex-col gap-2">
        <div className="flex items-center text-sm font-semibold text-slate-500">
          <button onClick={() => setCurrentView('scan')} className="hover:text-slate-900 transition-colors">Scan & Intake</button>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-slate-900">SN {currentMachine.sn}</span>
        </div>
        <div className="flex justify-between items-end">
          <h1 className="page-title text-slate-900 tracking-tight">Cleaning Intake</h1>
          <div className="flex items-center gap-2 bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-bold border border-slate-200">
             IN PROGRESS
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Record */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          <div className="bg-white border border-slate-200 rounded-sm p-6">
             <div className="flex gap-6">
                <div className="flex-1 flex flex-col justify-between">
                   <div>
                     <h2 className="section-title text-slate-900 mb-1">{currentMachine.model}</h2>
                     <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">{currentMachine.manufacturer || 'Unknown Manufacturer'}</span>
                     </div>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-y-4 gap-x-6 mt-4 text-sm bg-white p-0 rounded-sm border-0">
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
                        <span className={`font-bold ${currentMachine.operatingHours > settings.highHoursThreshold ? 'text-amber-600' : 'text-slate-900'}`}>
                          {currentMachine.operatingHours.toLocaleString()}h
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-medium block text-xs">Class</span>
                        <span className="font-bold text-slate-900">{currentMachine.inventoryClass || 'Refurbished'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-medium block text-xs">Condition</span>
                        <span className={`font-bold ${currentMachine.condition === 'Working' ? 'text-green-700' : 'text-red-600'}`}>
                          {currentMachine.condition || 'Working'}
                        </span>
                      </div>
                   </div>
                </div>
             </div>
          </div>

          {(currentMachine.inventoryClass !== 'New') && (
            <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4">
               <h3 className="font-bold text-slate-900 text-sm">Refurbishment Checklist</h3>
               <p className="text-xs text-slate-500">Uncheck any incomplete items to mark as an exception.</p>
               <div className="space-y-3 mt-4">
                 {checklistItems.map((item) => (
                   <label key={item} className={`flex items-center gap-3 p-3 border rounded-sm cursor-pointer transition-colors ${exceptions[item] ? 'border-slate-200 bg-white' : 'border-amber-300 bg-amber-50'}`}>
                     <input 
                       type="checkbox" 
                       className="w-4 h-4 text-blue-600 border-slate-300 rounded-sm focus:ring-blue-500"
                       checked={exceptions[item]}
                       onChange={() => handleToggleException(item)}
                     />
                     <span className={`text-sm font-semibold ${exceptions[item] ? 'text-slate-900' : 'text-amber-800'}`}>
                       {item}
                     </span>
                     {!exceptions[item] && (
                       <span className="text-xs text-amber-700 ml-auto italic">Marked as Exception</span>
                     )}
                   </label>
                 ))}
               </div>
               
               <div className="pt-4 border-t border-slate-100">
                 <div className="grid sm:grid-cols-2 gap-4 mb-4">
                   <label className="block text-sm font-semibold text-slate-900">Current run hours
                     <input min={0} required type="number" value={runHours} onChange={(event) => setRunHours(event.target.value)} className="mt-1 w-full border border-slate-300 p-2 font-mono" />
                   </label>
                   <fieldset><legend className="text-sm font-semibold">Replacement parts</legend><div className="mt-2 grid grid-cols-2 gap-2">{['Filter', 'Tubing', 'Carry case', 'Power supply'].map((part) => <label key={part} className="text-xs flex gap-2"><input type="checkbox" checked={replacementParts.includes(part)} onChange={() => setReplacementParts((items) => items.includes(part) ? items.filter((item) => item !== part) : [...items, part])} />{part}</label>)}</div></fieldset>
                 </div>
                 <label className="block text-sm font-semibold text-slate-900 mb-2">Cleaning Notes</label>
                 <textarea
                   className="w-full bg-white border border-slate-200 rounded-sm p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all resize-none h-24"
                   placeholder="Add condition, odor, missing parts, or other notes"
                   value={cleaningNotes}
                   onChange={(e) => setCleaningNotes(e.target.value)}
                 ></textarea>
               </div>

               <button 
                 onClick={confirmCleaning}
                 className="w-full mt-4 px-6 py-4 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-sm flex justify-center items-center gap-2 transition-colors"
               >
                 <Check className="w-5 h-5" />
                 Confirm Cleaning
               </button>
            </div>
          )}

          {currentMachine.inventoryClass === 'New' && (
            <div className="bg-white border border-slate-200 rounded-sm p-6 text-center text-slate-600">
              <p className="font-semibold mb-2 text-slate-900">New Unit - No Cleaning Required</p>
              <button
                onClick={() => setCurrentView('boxes')}
                className="mt-4 px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-sm inline-flex items-center gap-2 transition-colors"
              >
                <Check className="w-5 h-5" />
                Continue to Boxing (No Cleaning Record)
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Mini Audit */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           <div className="bg-white border border-slate-200 rounded-sm p-6">
              <h3 className="font-bold text-slate-900 mb-4 text-sm flex items-center gap-2">
                 <History className="w-4 h-4 text-slate-400" />
                 Machine Audit Trail
              </h3>
              <div className="space-y-4">
                 {currentMachine.auditHistory.slice(0, 8).map((entry) => <div key={entry.id} className="border-b border-slate-100 pb-3"><p className="text-xs font-bold">{entry.action}</p><p className="text-[11px] text-slate-500">{entry.user} • {new Date(entry.timestamp).toLocaleString()}</p>{entry.details && <p className="text-xs mt-1">{entry.details}</p>}</div>)}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
