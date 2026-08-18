import fs from 'fs';
let code = fs.readFileSync('src/views/CourierView.tsx', 'utf-8');

const scanRegex = /const handleScanSubmit = \(e: React\.FormEvent\) => \{[\s\S]*?setScanInput\(''\);\n  \};/m;

const replacement = `const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    
    // Check if box exists
    const box = boxes.find(b => b.id === scanInput.trim() || b.id.toLowerCase() === scanInput.trim().toLowerCase());
    if (box) {
      // Validation rules:
      // 1. Is it already in another active transfer?
      const inOther = courierTransfers.find(ct => ct.id !== activeCT.id && ct.status === 'Draft' && ct.boxIds.includes(box.id));
      if (inOther) {
        addToast('Box in use', \`Box \${box.id} is already assigned to Transfer \${inOther.id}\`, 'danger');
        return;
      }
      // 2. Do the machines match the transfer type (New vs Refurb)?
      let mismatch = false;
      box.slots.forEach(sn => {
        const m = machines.find(mach => mach.sn === sn);
        if (m && m.inventoryClass !== activeCT.type) mismatch = true;
      });
      if (mismatch) {
        addToast('Class Mismatch', \`Cannot add a box with \${activeCT.type === 'New' ? 'Refurbished' : 'New'} machines to a \${activeCT.type} transfer.\`, 'danger');
        return;
      }
    }
    
    scanCode(scanInput);
    setScanInput('');
  };`;

code = code.replace(scanRegex, replacement);
fs.writeFileSync('src/views/CourierView.tsx', code);
