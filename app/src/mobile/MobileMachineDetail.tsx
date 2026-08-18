import React from 'react';
import { ArrowLeft, HardDrive, Sparkles, Wrench } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { MobileView } from './MobileApp';

export const MobileMachineDetail: React.FC<{ sn: string, navigateTo: (view: MobileView, params?: Record<string, string>) => void }> = ({ sn, navigateTo }) => {
  const { machines, cleaningRecords, transfers, settings } = useWarehouse();
  const machine = machines.find(m => m.sn === sn);

  if (!machine) {
    return <div className="p-4 text-slate-500">Machine not found</div>;
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 text-slate-500 font-medium text-sm mb-2">
        <HardDrive className="w-4 h-4" />
        <span className="truncate">Machine Detail: SN {sn}</span>
      </div>

      <div className="bg-white rounded-sm p-5 border border-slate-200">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigateTo('inventory')} className="p-1 -ml-1 text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="font-bold text-slate-900 text-lg">Machine Record</h2>
        </div>

        <div className="mb-6 border-b border-slate-200 pb-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-2xl font-black text-slate-900 leading-tight">{machine.model}</h3>
              <p className="text-xs font-semibold text-slate-500">{machine.manufacturer}</p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-800 text-[10px] font-bold border border-slate-200">
              {machine.status}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-4 gap-x-4 mb-6 text-sm">
          <div>
            <p className="text-[10px] font-bold text-slate-400 mb-0.5">SN</p>
            <p className="font-bold text-slate-800">{machine.sn}</p>
          </div>
          <div><p className="text-[10px] font-bold text-slate-400">LOCATION / BOX</p><p className="font-bold">{machine.currentLocation} • {machine.boxId ?? 'Unboxed'}</p></div><div><p className="text-[10px] font-bold text-slate-400">ROUTE</p><p className={machine.operationalRoute === 'Manufacturer Warranty' ? 'font-bold text-red-700' : 'font-bold text-emerald-700'}>{machine.operationalRoute}</p></div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 mb-0.5">DN</p>
            <p className="font-bold text-slate-800">{machine.dn}</p>
          </div>
          <div className="col-span-2">
            <p className="text-[10px] font-bold text-slate-400 mb-0.5">DEVICE IDENTIFIER</p>
            <p className="font-bold text-slate-800">{machine.deviceIdentifier || 'N/A'}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 mb-0.5">HOURS</p>
            <p className={`font-bold ${machine.operatingHours > settings.highHoursThreshold ? 'text-amber-600' : 'text-slate-800'}`}>
              {machine.operatingHours.toLocaleString()}h {machine.operatingHours > settings.highHoursThreshold && '(HIGH)'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 mb-0.5">CLASS</p>
            <p className="font-bold text-slate-800">{machine.inventoryClass}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 mb-0.5">CONDITION</p>
            <p className={`font-bold ${machine.condition === 'Working' ? 'text-emerald-700' : 'text-red-600'}`}>
              {machine.condition}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 mb-0.5">SOURCE</p>
            <p className="font-bold text-slate-800">{machine.identificationSource}</p>
          </div>
        </div>

        <div className="mb-2">
          <h4 className="font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">Audit Trail</h4>
          <div className="space-y-4">
            {machine.auditHistory.map((audit, idx) => (
              <div key={idx} className="flex justify-between items-start">
                <div className="flex gap-3">
                  <Wrench className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">{audit.action}</p>
                    <p className="text-xs text-slate-500">User: {audit.user}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-500">{new Date(audit.timestamp).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-slate-200 pt-3 text-xs"><p className="font-bold">Related records</p><p>Cleaning: {cleaningRecords.filter((item) => item.machineSN === machine.sn).length} immutable record(s)</p><p>Transfers: {transfers.filter((item) => item.snapshot?.some((box) => box.machines.some((entry) => entry.sn === machine.sn))).map((item) => item.id).join(', ') || 'None'}</p></div>
        </div>
        {machine.inventoryClass === 'Refurbished' && <button onClick={() => navigateTo('cleaning', { sn: machine.sn })} className="primary-button w-full mt-4 py-3 flex justify-center items-center gap-2"><Sparkles className="w-4 h-4" /> Start Cleaning</button>}
      </div>
    </div>
  );
};
