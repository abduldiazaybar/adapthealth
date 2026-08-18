import React from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { PRINTER_PROFILES } from '../data/printerProfiles';
import { X, Settings, Printer, CheckCircle2 } from 'lucide-react';

export const PrintSettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { printPreferences, updatePrintPreferences, openPrintModal } = useWarehouse();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-sm  border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col">
        
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between ">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-800">Printing Settings</h2>
          </div>
          <button onClick={onClose} className="p-1 slate-200  transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Printer Profile</label>
            <select
              value={printPreferences.printerProfile}
              onChange={(e) => updatePrintPreferences({ printerProfile: e.target.value })}
              className="w-full  border border-slate-200 rounded-sm px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
            >
              {PRINTER_PROFILES.map(p => (
                <option key={p.id} value={p.id}>{p.displayName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Printing Mode</label>
            <select
              value={printPreferences.printMode}
              onChange={(e) => updatePrintPreferences({ printMode: e.target.value as any })}
              className="w-full  border border-slate-200 rounded-sm px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
            >
              <option value="WINDOWS_PRINT">Windows Driver (Default)</option>
              <option value="ZEBRA_ZPL">Zebra ZPL (Advanced)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Label Size</label>
              <select
                value={`${printPreferences.width}x${printPreferences.height}`}
                onChange={(e) => {
                  const [w, h] = e.target.value.split('x');
                  updatePrintPreferences({ width: w, height: h });
                }}
                className="w-full  border border-slate-200 rounded-sm px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              >
                <option value="4inx6in">4" x 6"</option>
                <option value="4inx4in">4" x 4"</option>
                <option value="4inx2in">4" x 2"</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Orientation</label>
              <select
                value={printPreferences.orientation}
                onChange={(e) => updatePrintPreferences({ orientation: e.target.value as any })}
                className="w-full  border border-slate-200 rounded-sm px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Scale (%)</label>
            <input
              type="number"
              min="10"
              max="200"
              value={Math.round(printPreferences.scale * 100)}
              onChange={(e) => updatePrintPreferences({ scale: parseInt(e.target.value) / 100 })}
              className="w-full  border border-slate-200 rounded-sm px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
            />
          </div>

        </div>

        <div className="px-6 py-4  border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              openPrintModal('test');
            }}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2 bg-white border border-slate-200 rounded-sm "
          >
            Test Label
          </button>
          
          <div className="flex gap-3">
             <button
              onClick={onClose}
              className="text-sm font-medium text-slate-500 hover:text-slate-700 px-4 py-2"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
