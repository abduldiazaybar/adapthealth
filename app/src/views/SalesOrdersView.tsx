import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { Search, ArrowRight } from 'lucide-react';

export const SalesOrdersView: React.FC = () => {
  const { salesOrders, setSelectedSN, setCurrentView, addToast } = useWarehouse();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = salesOrders.filter(
    (so) =>
      so.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      so.caseReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      so.machineSN.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="mobile-page max-w-7xl mx-auto space-y-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-sm p-6  flex justify-between items-center">
        <div>
          <h1 className="section-title text-slate-900">Non-PHI Fulfillment Cases</h1>
          <p className="text-xs text-slate-500">
            Legacy local case list stores only approved non-PHI references.
          </p>
        </div>
        <div className="relative w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders..."
            className="w-full  border border-slate-200 rounded-sm pl-9 pr-3 py-2 text-xs font-medium"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-sm p-6 ">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 /80 text-slate-500 font-bold text-[10px]">
              <th className="py-3 px-4">Order ID</th>
              <th className="py-3 px-4">Case reference</th>
              <th className="py-3 px-4">Machine Assigned</th>
              <th className="py-3 px-4">Delivery zone</th>
              <th className="py-3 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filteredOrders.map((so) => (
              <tr key={so.id} className="transition-colors">
                <td className="py-3.5 px-4 font-mono font-bold text-blue-700">{so.id}</td>
                <td className="py-3.5 px-4 font-bold text-slate-900">{so.caseReference}</td>
                <td className="py-3.5 px-4">
                  <button
                    onClick={() => {
                      setSelectedSN(so.machineSN);
                      setCurrentView('machines');
                    }}
                    className="font-mono font-bold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <span>{so.machineSN}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </td>
                <td className="py-3.5 px-4 text-slate-500">{so.deliveryZone}</td>
                <td className="py-3.5 px-4 text-right">
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2.5 py-1 ">
                    ● {so.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
