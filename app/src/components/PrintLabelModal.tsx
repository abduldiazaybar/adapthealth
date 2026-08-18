import React from 'react';
import { Box, Download, Mail, Printer, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useWarehouse } from '../context/WarehouseContext';

const zplFor = (recordId: string) => `^XA
^PW812^LL1218
^FO50,45^A0N,42,42^FDWAREHOUSE^FS
^FO50,95^A0N,42,42^FDBOX^FS
^FO650,42^GB110,110,3^FS
^FO684,73^GB42,42,3^FS
^FO40,175^GB732,3,3^FS
^FO170,260^BQN,2,11^FDLA,${recordId}^FS
^FO205,780^A0N,58,58^FD${recordId}^FS
^FO50,1110^GB712,2,2^FS
^FO75,1130^A0N,18,18^FDUPS LABEL STOCK - USE ONLY AS DIRECTED BY FACILITY PROCEDURE^FS
^XZ`;

function download(name: string, content: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export const PrintLabelModal: React.FC = () => {
  const { printModal, closePrintModal, queuePrintJob, emailBoxLabel, recordLabelAction } = useWarehouse();
  if (!printModal.isOpen) return null;
  const isBox = printModal.recordType === 'box';
  const zpl = zplFor(printModal.recordId);

  return <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="label-title">
    <div className="bg-white border border-slate-300 w-full max-w-4xl max-h-[96vh] overflow-auto">
      <header className="p-4 border-b border-slate-200 flex justify-between"><div><h2 id="label-title" className="font-bold">4×6 Warehouse Box Label</h2><p className="text-xs text-slate-500">QR payload is the stable box ID only: {printModal.recordId}</p></div><button aria-label="Close label preview" onClick={closePrintModal}><X className="w-5 h-5" /></button></header>
      {!isBox && <p className="m-4 border border-amber-200 bg-amber-50 p-3 text-sm">The supplied 4×6 design applies to warehouse boxes. Machine/transfer output uses the same local print adapter without misrepresenting it as a box label.</p>}
      <div className="p-6 bg-white">
        <div id="warehouse-box-label" className="mx-auto w-[384px] h-[576px] border-2 border-black bg-white px-7 py-6 text-black flex flex-col">
          <div className="flex justify-between items-start"><div className="font-black text-2xl leading-none tracking-tight">WAREHOUSE<br /><span className="text-3xl">BOX</span></div><div className="border-[3px] border-black w-20 h-20 flex items-center justify-center"><Box strokeWidth={2.5} className="w-12 h-12" /></div></div>
          <div className="border-t-[3px] border-black mt-5" />
          <div className="flex-1 flex items-center justify-center"><QRCodeSVG value={printModal.recordId} size={245} level="H" marginSize={0} /></div>
          <p className="text-center font-mono text-3xl font-black tracking-wide">{printModal.recordId}</p>
          <div className="border-t border-black mt-6 pt-2 text-[7px] leading-tight text-center uppercase">UPS label stock · Use only as directed by facility procedure · Do not cover carrier service markings</div>
        </div>
      </div>
      <footer className="p-4 border-t border-slate-200 flex flex-wrap justify-end gap-2">
        <button onClick={() => { recordLabelAction(printModal.recordType, printModal.recordId, 'PDF label preview printed'); window.print(); }} className="secondary-button px-4 py-2 flex gap-2 items-center"><Printer className="w-4 h-4" /> PDF / Print</button>
        <button onClick={() => { recordLabelAction(printModal.recordType, printModal.recordId, 'ZPL downloaded'); download(`${printModal.recordId}.zpl`, zpl); }} className="secondary-button px-4 py-2 flex gap-2 items-center"><Download className="w-4 h-4" /> Download ZPL</button>
        {isBox && <button onClick={() => emailBoxLabel(printModal.recordId)} className="secondary-button px-4 py-2 flex gap-2 items-center"><Mail className="w-4 h-4" /> Email Label</button>}
        <button onClick={() => queuePrintJob(printModal.recordType, printModal.recordId)} className="primary-button px-4 py-2 flex items-center gap-2"><Printer className="w-4 h-4" /> Queue Printer Job</button>
      </footer>
    </div>
  </div>;
};
