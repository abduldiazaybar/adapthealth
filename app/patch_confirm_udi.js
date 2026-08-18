import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

const rep = `const confirmUdiMachine = () => {
    createMachineIntake({
       sn: udiConfirmation.sn,
       gtin: udiConfirmation.di,
       lotNumber: udiConfirmation.lot,
       model: udiConfirmation.model,
       category: udiConfirmation.category as any,
       manufacturer: udiConfirmation.manufacturer || 'Unknown',
       identificationSource: 'FDA UDI',
       inventoryClass: 'Refurbished',
       condition: 'Working'
    });`;

code = code.replace(/const confirmUdiMachine = \(\) => \{[\s\S]*?\}\);/m, rep);

// Also let's make sure setUdiConfirmation gets populated with manufacturer.
code = code.replace(/setUdiConfirmation\(\{[\s\S]*?isOpen: true,[\s\S]*?model: modelName,[\s\S]*?category: 'APAP',[\s\S]*?source: 'AccessGUDID'[\s\S]*?\}\);/m, `setUdiConfirmation({
           isOpen: true,
           model: modelName,
           manufacturer: manufacturer,
           category: 'APAP', // Fallback
           sn: gs1.serialNumber || '',
           di: gs1.deviceIdentifier || '',
           lot: gs1.lotNumber || '',
           source: 'AccessGUDID'
        });`);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
