import React from 'react';
import { FileText, Mail, Printer } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';

export const DocumentsView: React.FC = () => {
  const { emailRecords, printerJobs, transfers } = useWarehouse();
  const manifests = transfers.filter((transfer) => transfer.snapshot);

  const downloadText = (name: string, contents: string, type = 'text/plain') => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([contents], { type }));
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="page-content max-w-6xl mx-auto p-6 space-y-5">
      <div><h1 className="page-title">Stored Outputs</h1><p className="text-sm text-slate-500">Manifest, email and printer records persist with the warehouse state in Appwrite Cloud.</p></div>
      <section className="border border-slate-200 bg-white"><div className="p-4 border-b border-slate-200"><h2 className="font-bold flex items-center gap-2"><FileText className="w-4 h-4" /> Transfer manifests</h2></div>{manifests.map((transfer) => <div key={transfer.id} className="p-4 border-b border-slate-100 flex justify-between items-center"><div><p className="font-mono font-bold">{transfer.id}</p><p className="text-xs text-slate-500">Immutable PDF/CSV-equivalent local demo snapshot</p></div><div className="flex gap-2"><button onClick={() => downloadText(`${transfer.id}.txt`, transfer.manifestText ?? '')} className="secondary-button px-3 py-2 text-xs">Manifest</button><button onClick={() => downloadText(`${transfer.id}.csv`, transfer.manifestCsv ?? '', 'text/csv')} className="secondary-button px-3 py-2 text-xs">CSV</button></div></div>)}{!manifests.length && <p className="p-5 text-sm text-slate-500">Confirm a transfer to create immutable manifest outputs.</p>}</section>
      <section className="border border-slate-200 bg-white"><div className="p-4 border-b border-slate-200"><h2 className="font-bold flex items-center gap-2"><Mail className="w-4 h-4" /> Email records</h2></div>{emailRecords.map((email) => <div key={email.id} className="p-4 border-b border-slate-100"><div className="flex justify-between"><p className="font-semibold">{email.subject}</p><span className="text-xs text-emerald-700">{email.status}</span></div><p className="text-xs text-slate-500">{email.recipient} &lt;{email.recipientEmail}&gt; • {new Date(email.sentTimestamp).toLocaleString()}</p><p className="text-xs mt-2">Attachments: {email.attachments.join(', ')}</p></div>)}{!emailRecords.length && <p className="p-5 text-sm text-slate-500">No email outputs stored yet.</p>}</section>
      <section className="border border-slate-200 bg-white"><div className="p-4 border-b border-slate-200"><h2 className="font-bold flex items-center gap-2"><Printer className="w-4 h-4" /> Printer jobs</h2></div>{printerJobs.map((job) => <div key={job.id} className="p-4 border-b border-slate-100 flex justify-between"><div><p className="font-semibold">{job.labelType} — {job.recordId}</p><p className="text-xs text-slate-500">{job.printer} • {job.worker}</p></div><span className="text-xs text-sky-700">{job.status}</span></div>)}{!printerJobs.length && <p className="p-5 text-sm text-slate-500">No local print jobs queued.</p>}</section>
    </div>
  );
};
