import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import {
  ShieldCheck,
  Download,
  Plus,
  Search,
  Filter,
  RefreshCcw,
  Truck,
  AlertTriangle,
  X,
  FileText,
} from 'lucide-react';

export const WarrantyView: React.FC = () => {
  const { rmas, patientReplacements, createRMA, createPatientReplacement, updateRMAStatus, addToast, machines, selectedSN } = useWarehouse();
  const [activeTab, setActiveTab] = useState<'rmas' | 'patient'>('rmas');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewRmaModal, setShowNewRmaModal] = useState(false);
  const [selectedRmaId, setSelectedRmaId] = useState(rmas[0]?.id ?? '');
  const [nextStatus, setNextStatus] = useState('In-Repair');
  const [statusNotes, setStatusNotes] = useState('');
  const [patientForm, setPatientForm] = useState({ patientCaseId: '', originalSN: '', replacementSN: '', trackingNumber: '', status: 'Draft' });

  // New RMA form state
  const [newSn, setNewSn] = useState(selectedSN || machines[0]?.sn || '');
  const [newMfr, setNewMfr] = useState('ResMed');
  const [newDefect, setNewDefect] = useState('Will not power on');
  const [newTracking, setNewTracking] = useState('1Z992019283712');

  const filteredRMAs = rmas.filter(
    (r) =>
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.sn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.manufacturer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPatientRepl = patientReplacements.filter(
    (p) =>
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.patientCaseId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.originalSN.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRmaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSn || !newDefect) return;

    if (!window.confirm(`Route ${newSn} to Manufacturer Warranty for “${newDefect}” and create an immutable RMA case?`)) return;
    createRMA({
      sn: newSn,
      manufacturer: newMfr,
      defectReported: newDefect,
      trackingNumber: newTracking || '1Z-PENDING',
      status: 'In-Repair',
    });

    setShowNewRmaModal(false);
  };
  const exportWarranty = () => {
    const rows = [['RMA','Serial','Model','Manufacturer','Defect','Tracking','Status','Created'], ...filteredRMAs.map((item) => [item.id,item.sn,machines.find((machine) => machine.sn === item.sn)?.model ?? '',item.manufacturer,item.defectReported,item.trackingNumber,item.status,item.createdAt])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"','""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'warranty-rma.csv'; anchor.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="mobile-page max-w-7xl mx-auto space-y-4 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="bg-white border border-slate-200 rounded-sm p-6  flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="section-title text-slate-900">Warranty Management</h1>
            <p className="text-xs text-slate-500">
              Track active return merchandise authorizations (RMAs) and patient equipment replacements.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'rmas' && <button
            onClick={exportWarranty}
            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-sm text-xs font-bold flex items-center gap-2  transition-all"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export</span>
          </button>}

          {activeTab === 'rmas' && <button
            onClick={() => setShowNewRmaModal(true)}
            className="px-4 py-2 bg-blue-700 blue-800 text-white rounded-sm text-xs font-bold flex items-center gap-2  transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Warranty Case</span>
          </button>}
        </div>
      </div>

      {/* Main Content Card with Tabs */}
      <div className="bg-white border border-slate-200 rounded-sm p-6  space-y-4">
        {/* Navigation Tabs */}
        <div className="flex border border-slate-200 rounded-sm w-fit overflow-hidden">
          <button
            onClick={() => setActiveTab('rmas')}
            className={`px-5 py-2.5 text-xs font-bold transition-all flex items-center gap-2 border-r border-slate-200 ${
              activeTab === 'rmas' ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 hover:'
            }`}
          >
            <RefreshCcw className="w-4 h-4" />
            <span>Manufacturer RMAs</span>
          </button>
          <button
            onClick={() => setActiveTab('patient')}
            className={`px-5 py-2.5 text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'patient' ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 hover:'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Patient Replacements</span>
          </button>
        </div>

        {/* Filter and Search Input Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search RMAs..."
              className="w-full  border border-slate-200 rounded-sm pl-9 pr-3 py-2 text-xs font-medium text-slate-800 focus:bg-white focus:border-blue-600 transition-all outline-hidden"
            />
          </div>

          <span className="text-xs text-slate-500 font-semibold">
            Showing {activeTab === 'rmas' ? filteredRMAs.length : filteredPatientRepl.length} cases
          </span>
        </div>

        {/* Tab Content Tables */}
        {activeTab === 'rmas' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 /80 text-slate-500 font-bold text-[10px]">
                  <th className="py-3 px-4">RMA ID</th>
                  <th className="py-3 px-4">Serial Number</th>
                  <th className="py-3 px-4">Manufacturer</th>
                  <th className="py-3 px-4">Defect Reported</th>
                  <th className="py-3 px-4">Tracking #</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredRMAs.map((rma) => {
                  let badgeClass = 'bg-blue-100 text-blue-800';
                  if (rma.status === 'Shipped') badgeClass = 'bg-amber-100 text-amber-800';
                  if (rma.status === 'Approved') badgeClass = 'bg-emerald-100 text-emerald-800';

                  return (
                    <tr key={rma.id} className="transition-colors">
                      <td className="py-3.5 px-4"><button onClick={() => setSelectedRmaId(rma.id)} className="font-mono font-bold text-blue-700 hover:underline">{rma.id}</button></td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{rma.sn}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">{rma.manufacturer}</td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">{rma.defectReported}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{rma.trackingNumber}</td>
                      <td className="py-3.5 px-4 text-right">
                        <span className={`text-[10px] font-bold px-2.5 py-1  ${badgeClass}`}>
                          ● {rma.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div><form onSubmit={(event) => { event.preventDefault(); createPatientReplacement(patientForm); setPatientForm({ patientCaseId: '', originalSN: '', replacementSN: '', trackingNumber: '', status: 'Draft' }); }} className="grid sm:grid-cols-5 gap-2 border border-slate-200 p-4 mb-4"><input aria-label="Non-PHI case reference" required value={patientForm.patientCaseId} onChange={(e) => setPatientForm((c) => ({ ...c, patientCaseId: e.target.value }))} placeholder="Non-PHI case reference" className="border border-slate-300 p-2" /><input aria-label="Original serial" required value={patientForm.originalSN} onChange={(e) => setPatientForm((c) => ({ ...c, originalSN: e.target.value }))} placeholder="Original serial" className="border border-slate-300 p-2" /><input aria-label="Replacement serial" required value={patientForm.replacementSN} onChange={(e) => setPatientForm((c) => ({ ...c, replacementSN: e.target.value }))} placeholder="Replacement serial" className="border border-slate-300 p-2" /><input aria-label="Replacement tracking" value={patientForm.trackingNumber} onChange={(e) => setPatientForm((c) => ({ ...c, trackingNumber: e.target.value }))} placeholder="Tracking" className="border border-slate-300 p-2" /><button className="primary-button px-3">Create Replacement</button><p className="sm:col-span-5 text-xs text-slate-500">Do not enter patient names, addresses, or other patient information. Use the approved non-PHI case reference only.</p></form><div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 /80 text-slate-500 font-bold text-[10px]">
                  <th className="py-3 px-4">Case ID</th>
                  <th className="py-3 px-4">Non-PHI Case Reference</th>
                  <th className="py-3 px-4">Original SN</th>
                  <th className="py-3 px-4">Replacement SN</th>
                  <th className="py-3 px-4">Tracking #</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredPatientRepl.map((pr) => (
                  <tr key={pr.id} className="transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-700">{pr.patientCaseId}</td>
                    <td className="py-3.5 px-4 text-slate-500">No patient data stored</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{pr.originalSN}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">{pr.replacementSN}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{pr.trackingNumber}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 ">
                        ● {pr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )}
      </div>

      {activeTab === 'rmas' && rmas.find((item) => item.id === selectedRmaId) && (() => {
        const selected = rmas.find((item) => item.id === selectedRmaId)!;
        return <section className="border border-slate-200 bg-white p-5"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-mono font-bold">{selected.id}</h2><p className="text-sm">SN {selected.sn} • {selected.manufacturer} • {selected.defectReported}</p><p className="text-xs text-slate-500">Tracking {selected.trackingNumber} • {selected.sample ? 'SAMPLE RECORD' : 'USER-CREATED'}</p></div><div className="flex flex-wrap gap-2"><select aria-label="Next warranty status" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="border border-slate-300 p-2 text-sm"><option>Submitted</option><option>In-Repair</option><option>Shipped</option><option>Approved</option><option>Closed</option></select><input aria-label="Warranty status notes" value={statusNotes} onChange={(e) => setStatusNotes(e.target.value)} placeholder="Required status notes" className="border border-slate-300 p-2 text-sm" /><button onClick={() => { updateRMAStatus(selected.id, nextStatus, statusNotes); setStatusNotes(''); }} className="primary-button px-4 text-sm">Append status</button></div></div><h3 className="font-bold mt-5">Warranty History</h3><div className="divide-y divide-slate-100">{selected.auditHistory.map((entry) => <div key={entry.id} className="py-3 text-sm"><div className="flex justify-between"><strong>{entry.action}</strong><span className="text-xs text-slate-500">{new Date(entry.timestamp).toLocaleString()}</span></div><p>{entry.details}</p><p className="text-xs text-slate-500">{entry.user} • {entry.location}</p></div>)}</div></section>;
      })()}

      {/* New Warranty Case Modal */}
      {showNewRmaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-labelledby="new-rma-title">
          <div className="bg-white rounded-sm  border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 id="new-rma-title" className="font-bold text-slate-900 text-base">File Manufacturer RMA</h3>
              <button
                aria-label="Close manufacturer RMA form"
                onClick={() => setShowNewRmaModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRmaSubmit} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-slate-500 font-bold text-[10px] mb-1">
                  Machine Serial Number (SN)
                </label>
                <select
                  value={newSn}
                  onChange={(e) => setNewSn(e.target.value)}
                  className="w-full  border border-slate-200 rounded-sm p-2.5 font-mono font-bold text-slate-900"
                >
                  {machines.map((m) => (
                    <option key={m.sn} value={m.sn}>
                      {m.sn} - {m.model} ({m.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-bold text-[10px] mb-1">
                  Manufacturer
                </label>
                <select
                  value={newMfr}
                  onChange={(e) => setNewMfr(e.target.value)}
                  className="w-full  border border-slate-200 rounded-sm p-2.5 text-slate-900 font-bold"
                >
                  <option value="ResMed">ResMed</option>
                  <option value="Philips">Philips Respironics</option>
                  <option value="Fisher & Paykel">Fisher & Paykel</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-bold text-[10px] mb-1">
                  Defect Description
                </label>
                <select
                  value={newDefect}
                  onChange={(e) => setNewDefect(e.target.value)}
                  className="w-full  border border-slate-200 rounded-sm p-2.5 text-slate-900 font-medium"
                ><option>Will not power on</option><option>Cigarette smell</option><option>Manufacturer repair required</option><option>Other documented defect</option></select>
              </div>

              <div>
                <label className="block text-slate-500 font-bold text-[10px] mb-1">
                  Courier Tracking #
                </label>
                <input
                  type="text"
                  value={newTracking}
                  onChange={(e) => setNewTracking(e.target.value)}
                  className="w-full  border border-slate-200 rounded-sm p-2.5 font-mono font-bold text-slate-900"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewRmaModal(false)}
                  className="px-4 py-2 text-slate-600 font-bold text-[11px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-700 blue-800 text-white rounded-sm font-bold text-[11px] "
                >
                  Create RMA Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
