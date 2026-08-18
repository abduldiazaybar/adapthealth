import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

const replacement = `  const closeUnknownModelModal = () => {
    setUnknownModelModal({ isOpen: false });
  };
  
  const confirmUdiMachine = () => {
    createMachineIntake({
       sn: udiConfirmation.sn,
       gtin: udiConfirmation.di,
       lotNumber: udiConfirmation.lot,
       model: udiConfirmation.model,
       category: udiConfirmation.category as any,
       manufacturer: udiConfirmation.manufacturer
    });
    addToast('Confirmed', \`Created Intake for \${udiConfirmation.sn}\`, 'success');
    
    // Notify via backend
    fetch('/api/notify-processed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ machine: { sn: udiConfirmation.sn, model: udiConfirmation.model, di: udiConfirmation.di } })
    }).catch(console.error);
    
    setUdiConfirmation(prev => ({ ...prev, isOpen: false }));
  };`;

code = code.replace(
  /  const closeUnknownModelModal = \(\) => \{\n    setUnknownModelModal\(\{ isOpen: false \}\);\n  \};/,
  replacement
);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
