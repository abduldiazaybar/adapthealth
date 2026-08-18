import React, { useState } from 'react';
import { Search, HardDrive } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import type { MobileView } from './MobileApp';

export const MobileInventory: React.FC<{ navigateTo: (view: MobileView, params?: Record<string, string>) => void }> = ({ navigateTo }) => {
  const { machines } = useWarehouse();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'Ready' | 'Cleaning' | 'Boxed'>('All');

  const filteredMachines = machines.filter(m => {
    if (search && !m.sn.toLowerCase().includes(search.toLowerCase()) && !m.model.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter !== 'All') {
      if (filter === 'Ready' && m.status.toLowerCase() !== 'ready') return false;
      if (filter === 'Cleaning' && m.status.toLowerCase() !== 'cleaning') return false;
      if (filter === 'Boxed' && m.status.toLowerCase() !== 'boxed') return false;
    }
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'text-emerald-600 bg-emerald-100';
      case 'cleaning': return 'text-amber-600 bg-amber-100';
      case 'boxed': return 'text-blue-600 bg-blue-100';
      case 'in-use': return 'text-purple-600 bg-purple-100';
      case 'maintenance': return 'text-rose-600 bg-rose-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  const getBorderColor = (status: string) => {
    switch (status) {
      case 'ready': return 'border-l-emerald-500';
      case 'cleaning': return 'border-l-amber-500';
      case 'boxed': return 'border-l-blue-500';
      default: return 'border-l-slate-300';
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 text-slate-500 font-medium text-sm mb-2">
        <HardDrive className="w-4 h-4" />
        <span>Machine Inventory</span>
      </div>

      <div className="bg-white rounded-sm p-5  border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="section-title text-[var(--text)]">Inventory</h2>
        </div>

        <div className="relative mb-4">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input 
            type="text" 
            placeholder="Search SN / CM..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full  border border-slate-200 rounded-sm pl-10 pr-10 py-2.5 text-sm outline-hidden focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-2">
          {['All', 'Ready', 'Cleaning', 'Boxed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as typeof filter)}
              className={`px-4 py-1.5  text-xs font-bold whitespace-nowrap transition-colors ${
                filter === f 
                ? 'bg-[var(--blue)] text-white' 
                : 'bg-slate-100 text-slate-500 slate-200'
              }`}
            >
              {f} {f === 'All' ? '' : `(${machines.filter(m => {
                if (f === 'Ready') return m.status.toLowerCase() === 'ready';
                if (f === 'Cleaning') return m.status.toLowerCase() === 'cleaning';
                if (f === 'Boxed') return m.status.toLowerCase() === 'boxed';
                return false;
              }).length})`}
            </button>
          ))}
        </div>

        
        <div className="table-container overflow-hidden overflow-x-auto">
          <table className="w-full text-left">
            <thead className=" border-b border-slate-200 text-[12px] font-semibold text-slate-500  tracking-wider">
              <tr>
                <th className="py-2 px-3">SN</th>
                <th className="py-2 px-3">Model</th>
                <th className="py-2 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMachines.map((machine, idx) => (
                <tr 
                  key={machine.sn}
                  onClick={() => navigateTo('machine-detail', { sn: machine.sn })}
                  className="list-row cursor-pointer"
                >
                  <td className="py-2 px-3 font-mono font-bold text-slate-900">{machine.sn}</td>
                  <td className="py-2 px-3 text-slate-600">{machine.model}</td>
                  <td className="py-2 px-3">
                    <span className={`text-[10px] font-bold  ${getStatusColor(machine.status)}`}>
                      {machine.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredMachines.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-500 text-sm">
                    No machines found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  
  );
};
