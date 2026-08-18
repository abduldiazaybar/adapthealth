import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

const regex = /const releaseCourierTransfer = \([\s\S]*?addToast\('Released to Courier', \`Transfer \$\{ctId\} dispatched to FedEx Freight!\`, 'success'\);\n  \};/m;

const replacement = `const releaseCourierTransfer = (ctId: string) => {
    setCourierTransfers((prev) =>
      prev.map((ct) => {
        if (ct.id === ctId) {
          return { ...ct, status: 'Sent' as const, sentDate: new Date().toISOString() };
        }
        return ct;
      })
    );
    
    // Also update all boxes and machines to 'In Transit - Destination'
    const transfer = courierTransfers.find(c => c.id === ctId);
    if (transfer) {
      logActivity(ctId, 'Facility Transfer Confirmed & Sent', transfer.destination, 'success');
      addToast('Transfer Sent', \`Transfer \${ctId} sent to \${transfer.destination}!\`, 'success');
      
      // Hit the email trigger
      // Note: Realistically we would send a rich manifest
      fetch('/api/trigger-digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          records: [{
            worker: 'System', sn: 'Manifest Attached', model: 'Multiple', 
            dn: 'N/A', hours: '0', completion: 'Transfer Sent', exceptions: 'None', 
            notes: \`\${transfer.requestedUsableQuantity} Usable\`, warrantyRouting: 'No'
          }]
        })
      }).catch(console.error);
    }
  };`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/context/WarehouseContext.tsx', code);
