import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

// The current logic is:
// if (!gs1?.deviceIdentifier && !gs1?.lotNumber && gs1?.serialNumber) {
//   ... if found, load it.
//   ... if not found, show "Model Unavailable ... Scan the square UDI barcode ..."
// }
//
// We need to implement the strict rule: "If a scan lacks GS1 (01): 1. Reject it for model identification. 2. Retain any valid serial... 3. Display warning".

const replacement = `
    if (!gs1?.deviceIdentifier && gs1?.serialNumber) {
      const matchedMachine = machines.find(m => m.sn.toUpperCase() === gs1.serialNumber!.toUpperCase());
      if (matchedMachine) {
        setSelectedSN(matchedMachine.sn);
        setCurrentView('cleaning');
        addToast('Machine Scanned', \`Loaded SN \${matchedMachine.sn} record\`, 'success');
        return { success: true, message: \`Loaded Machine SN \${matchedMachine.sn}\`, view: 'cleaning' as ViewMode };
      } else {
        // Not found, missing (01) Device Identifier
        addToast('Wrong barcode scanned', 'This code does not contain a Device ID. Scan the right DataMatrix containing Device ID and Serial.', 'warning');
        setUnknownModelModal({
          isOpen: true,
          sn: gs1.serialNumber,
          rawCode: query
        });
        return { success: false, message: \`Missing Device Identifier\`, view: currentView };
      }
    }
`;

code = code.replace(/if \(\!gs1\?\.deviceIdentifier && \!gs1\?\.lotNumber && gs1\?\.serialNumber\) \{[\s\S]*?return \{ success: false, message: \`Model unavailable\`, view: currentView \};\n      \}\n    \}/m, replacement.trim());

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
