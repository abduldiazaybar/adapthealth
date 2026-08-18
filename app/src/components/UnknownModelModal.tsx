import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { X, Search } from 'lucide-react';
import { PAP_MODELS } from '../data/machineModels';
import type { InventoryClass, MachineCondition } from '../types';

export const UnknownModelModal: React.FC = () => {
  const { unknownModelModal, closeUnknownModelModal, createMachineIntake, addToast } = useWarehouse();
  const [searchTerm, setSearchTerm] = useState('');
  const [dn, setDn] = useState('');
  const [hours, setHours] = useState(0);
  const [inventoryClass, setInventoryClass] = useState<InventoryClass>('Refurbished');
  const [condition, setCondition] = useState<MachineCondition>('Working');
  const [warrantyReason, setWarrantyReason] = useState('');

  if (!unknownModelModal.isOpen) return null;

  const filteredModels = PAP_MODELS.filter(m => 
    m.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectModel = (modelDef: typeof PAP_MODELS[0]) => {
    if (!unknownModelModal.sn || !dn.trim()) { addToast('Serial and DN required', 'Scan/enter a valid serial and enter the separate DN before selecting the exact model.', 'danger'); return; }
    if (condition === 'Not Working' && !warrantyReason) { addToast('Warranty reason required', 'Document why the machine is excluded from usable inventory.', 'danger'); return; }
    addToast('Model Selected', `Proceeding with ${modelDef.model}.`, 'success');
    
    createMachineIntake({
      sn: unknownModelModal.sn,
      model: modelDef.model,
      manufacturer: modelDef.manufacturer,
      category: modelDef.therapyClass,
      exteriorGroup: modelDef.exteriorGroup,
      gtin: unknownModelModal.gtin,
      ref: unknownModelModal.ref,
      mfgDate: unknownModelModal.mfgDate,
      imageUrl: modelDef.referenceImage,
      identificationSource: 'Manual',
      dn,
      operatingHours: hours,
      inventoryClass,
      condition,
      warrantyReason,
      operationalRoute: condition === 'Not Working' ? 'Manufacturer Warranty' : 'Usable Inventory',
    });
    
    closeUnknownModelModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="unknown-model-title">
      <div className="bg-white rounded-sm  w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className=" border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="unknown-model-title" className="text-lg font-black text-slate-900">Unrecognized Model</h2>
            <p className="text-xs font-medium text-slate-500 mt-1">
              Select the correct model for this machine manually.
            </p>
          </div>
          <button
            aria-label="Close unrecognized model dialog"
            onClick={closeUnknownModelModal}
            className="p-2 text-slate-400 hover:text-slate-600 slate-200 rounded-sm transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        
        {/* Scanned Data Info */}
        <div className="px-6 py-4 bg-red-50/50 border-b border-red-100 flex flex-col gap-2 text-xs">
           <h3 className="text-red-700 font-bold text-sm">Wrong barcode scanned</h3>
           <p className="text-red-600 font-medium">This code does not contain a Device ID.<br/>Scan the right DataMatrix containing Device ID and Serial.</p>
           {unknownModelModal.sn ? (
             <p className="font-bold text-slate-800 mt-2">Serial <span className="font-mono text-blue-700">{unknownModelModal.sn}</span> retained.</p>
           ) : <p className="font-bold text-slate-800 mt-2">No valid serial was found. Scan the right machine DataMatrix or enter all fields manually.</p>}
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-slate-100"><div className="flex gap-2 mb-3"><button onClick={closeUnknownModelModal} className="secondary-button px-4">Try Again</button><span className="px-4 py-2 text-sm font-semibold text-slate-700">Enter Manually: complete fields and choose the exact model</span></div><div className="grid sm:grid-cols-4 gap-2 mb-3"><input aria-label="Manual DN" value={dn} onChange={(e) => setDn(e.target.value)} placeholder="DN device number *" className="border border-slate-300 p-2 text-sm" /><input aria-label="Manual hours" type="number" min={0} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="border border-slate-300 p-2 text-sm" /><select aria-label="Manual inventory class" value={inventoryClass} onChange={(e) => setInventoryClass(e.target.value as InventoryClass)} className="border border-slate-300 p-2 text-sm"><option>Refurbished</option><option>New</option></select><select aria-label="Manual condition" value={condition} onChange={(e) => setCondition(e.target.value as MachineCondition)} className="border border-slate-300 p-2 text-sm"><option>Working</option><option>Not Working</option></select>{condition === 'Not Working' && <select aria-label="Manual warranty reason" value={warrantyReason} onChange={(e) => setWarrantyReason(e.target.value)} className="sm:col-span-4 border border-red-300 p-2 text-sm"><option value="">Select warranty reason *</option><option>Will not power on</option><option>Cigarette smell</option><option>Manufacturer repair required</option><option>Other documented defect</option></select>}</div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              aria-label="Search configured machine models"
              type="text" 
              placeholder="Search by model or manufacturer..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2  border border-slate-200 rounded-sm text-sm font-medium focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-hidden transition-all"
            />
          </div>
        </div>

        {/* Model List */}
        <div className="overflow-y-auto flex-1 p-4 /50">
          {filteredModels.length === 0 ? (
            <div className="text-center text-slate-500 py-12 text-sm">
              No models found matching your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredModels.map((m, idx) => (
                <button
                  key={`${m.model}-${idx}`}
                  onClick={() => handleSelectModel(m)}
                  className="bg-white border border-slate-200 hover:border-blue-400 p-3 rounded-sm flex items-center gap-3 text-left transition-all group"
                >
                  {m.referenceImage ? <img src={m.referenceImage} alt={m.model} className="w-12 h-12 object-contain p-1 rounded-sm border border-slate-100 shrink-0" /> : <div className="w-12 h-12 border border-slate-100" aria-hidden="true" />}
                  <div>
                    <span className="block text-xs font-bold text-slate-900 leading-tight">{m.model}</span>
                    <span className="block text-[10px] font-medium text-slate-500 mt-0.5">{m.manufacturer} • {m.therapyClass}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
