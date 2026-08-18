import fs from 'fs';
let code = fs.readFileSync('src/components/UnknownModelModal.tsx', 'utf-8');

const replacement = `
        {/* Scanned Data Info */}
        <div className="px-6 py-4 bg-red-50/50 border-b border-red-100 flex flex-col gap-2 text-xs">
           <h3 className="text-red-700 font-bold text-sm">Wrong barcode scanned</h3>
           <p className="text-red-600 font-medium">This code does not contain a Device ID.<br/>Scan the right DataMatrix containing Device ID and Serial.</p>
           {unknownModelModal.sn && (
             <p className="font-bold text-slate-800 mt-2">Serial <span className="font-mono text-blue-700">{unknownModelModal.sn}</span> retained.</p>
           )}
        </div>
`;

code = code.replace(/\{\/\* Scanned Data Info \*\/\}[\s\S]*?\{\/\* Search Bar \*\/\}/, replacement + '\n        {/* Search Bar */}');

// Also fix the model lookup logic from 'createMachineIntake' to pass the missing fields.
code = code.replace(/createMachineIntake\(\{[\s\S]*?\}\);/, `createMachineIntake({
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
      inventoryClass: 'Refurbished', // Default assumption, user can change later or via batch
      condition: 'Working'
    });`);

fs.writeFileSync('src/components/UnknownModelModal.tsx', code);
