import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

// Update scanCode signature in context type
code = code.replace(
  "  scanCode: (code: string) => { success: boolean; message: string; view?: ViewMode };",
  "  scanCode: (code: string) => Promise<{ success: boolean; message: string; view?: ViewMode }>;"
);

// We need to inject the cache and the API call
// Find "const scanCode = (code: string) => {"
// and replace it up to "const createMachineIntake ="

const scanCodeStart = "  const scanCode = (code: string) => {";
const scanCodeEndStr = "  const createMachineIntake = (data: Partial<Machine>) => {";

const scanCodeOriginal = code.substring(code.indexOf(scanCodeStart), code.indexOf(scanCodeEndStr));

const newScanCode = `  const fetchFromAccessGUDID = async (di: string) => {
    try {
      const res = await fetch(\`/api/gudid?di=\${di}\`);
      if (res.ok) {
        const data = await res.json();
        // Parse result from GUDID
        if (data && data.gudid && data.gudid.device) {
           const d = data.gudid.device;
           return {
             manufacturer: d.companyName,
             model: d.brandName || d.versionModelNumber,
             di: di
           };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  };

  const scanCode = async (code: string) => {
    const query = code.trim().toUpperCase();
    if (!query) {
      return { success: false, message: 'Please enter or scan a valid code' };
    }

    // 1. Check if Box (starts with BX or matches box ID)
    const matchedBox = boxes.find((b) => b.id.toUpperCase() === query || b.id.toUpperCase().replace('-', '') === query.replace('-', ''));
    if (matchedBox) {
      setSelectedBoxId(matchedBox.id);
      setCurrentView('boxes');
      addToast('Barcode Scanned', \`Box \${matchedBox.id} loaded\`, 'success');
      logActivity(matchedBox.id, 'Box Scanned & Loaded', matchedBox.location, 'info');
      return { success: true, message: \`Loaded Box \${matchedBox.id}\`, view: 'boxes' as ViewMode };
    } else if (query.startsWith('BX')) {
      const newBoxId = query.startsWith('BX-') ? query : \`BX-\${query.substring(2)}\`;
      const newBox = {
          id: newBoxId,
          maxCapacity: 5,
          slots: [],
          status: 'IN USE' as any,
          location: 'Staging Area',
          lastUpdated: 'Just now',
          lastUpdatedBy: 'System',
          tareWeightKg: 0,
          estWeightKg: 0,
          dateCreated: new Date().toISOString().split('T')[0]
      };
      setBoxes(prev => [newBox, ...prev]);
      setSelectedBoxId(newBox.id);
      setCurrentView('boxes');
      addToast('New Box Created', \`Box \${newBox.id} was created\`, 'success');
      logActivity(newBox.id, 'Box Scanned & Created', newBox.location, 'info');
      return { success: true, message: \`Created Box \${newBox.id}\`, view: 'boxes' as ViewMode };
    }

    // 2. Check if Courier Transfer (starts with CT)
    const matchedCT = courierTransfers.find((ct) => ct.id.toUpperCase() === query);
    if (matchedCT) {
      setSelectedCTId(matchedCT.id);
      setCurrentView('courier');
      addToast('Barcode Scanned', \`Courier Transfer \${matchedCT.id} loaded\`, 'success');
      logActivity(matchedCT.id, 'Courier Transfer Scanned', 'Loading Dock 1', 'info');
      return { success: true, message: \`Loaded Courier Transfer \${matchedCT.id}\`, view: 'courier' as ViewMode };
    }

    // 3. Check if RMA (starts with RMA)
    const matchedRMA = rmas.find((r) => r.id.toUpperCase() === query);
    if (matchedRMA) {
      setCurrentView('warranty');
      addToast('Barcode Scanned', \`Warranty RMA \${matchedRMA.id} located\`, 'info');
      return { success: true, message: \`Loaded RMA \${matchedRMA.id}\`, view: 'warranty' as ViewMode };
    }

    // 4. Machine Logic
    // Parse GS1
    const gs1 = parseGS1(query);
    
    // Check if it's an 11-digit serial (or simple string) WITHOUT GS1 formatting
    if (!gs1?.deviceIdentifier && !gs1?.lotNumber && gs1?.serialNumber) {
      const matchedMachine = machines.find(m => m.sn.toUpperCase() === gs1.serialNumber!.toUpperCase());
      if (matchedMachine) {
        setSelectedSN(matchedMachine.sn);
        setCurrentView('cleaning');
        addToast('Machine Scanned', \`Loaded SN \${matchedMachine.sn} record\`, 'success');
        return { success: true, message: \`Loaded Machine SN \${matchedMachine.sn}\`, view: 'cleaning' as ViewMode };
      } else {
        // Not found, 11-digit scan
        addToast('Model Unavailable', \`Serial recognized: \${gs1.serialNumber}. Scan the square UDI barcode or select the model manually.\`, 'warning');
        setUnknownModelModal({
          isOpen: true,
          sn: gs1.serialNumber,
          rawCode: query
        });
        return { success: false, message: \`Model unavailable\`, view: currentView };
      }
    }

    if (gs1?.deviceIdentifier && gs1?.serialNumber) {
      // It's a UDI scan
      const matchedMachine = machines.find(m => m.sn.toUpperCase() === gs1.serialNumber!.toUpperCase());
      if (matchedMachine) {
        // Exists already
        // Update its model cache if not there
        const cache = JSON.parse(localStorage.getItem('di_cache') || '{}');
        if (!cache[gs1.deviceIdentifier]) {
           cache[gs1.deviceIdentifier] = matchedMachine.model;
           localStorage.setItem('di_cache', JSON.stringify(cache));
        }
        setSelectedSN(matchedMachine.sn);
        setCurrentView('cleaning');
        addToast('Machine Scanned', \`Loaded \${matchedMachine.sn} via FDA UDI\`, 'success');
        return { success: true, message: \`Loaded Machine SN \${matchedMachine.sn}\`, view: 'cleaning' as ViewMode };
      } else {
        // Unknown machine from UDI
        const cache = JSON.parse(localStorage.getItem('di_cache') || '{}');
        let modelName = cache[gs1.deviceIdentifier];
        let manufacturer = "Unknown";
        
        if (!modelName) {
           addToast('Looking up FDA UDI...', \`Querying AccessGUDID for DI \${gs1.deviceIdentifier}\`, 'info');
           const gudid = await fetchFromAccessGUDID(gs1.deviceIdentifier);
           if (gudid) {
             modelName = gudid.model;
             manufacturer = gudid.manufacturer;
             // Cache it
             cache[gs1.deviceIdentifier] = modelName;
             localStorage.setItem('di_cache', JSON.stringify(cache));
           } else {
             // AccessGUDID failed, request manual confirmation
             addToast('UDI Lookup Failed', 'Please manually confirm the model', 'warning');
             setUnknownModelModal({
                isOpen: true,
                sn: gs1.serialNumber,
                gtin: gs1.deviceIdentifier,
                rawCode: query
             });
             return { success: false, message: \`Model unavailable\`, view: currentView };
           }
        }

        // Normalize some common names if needed, but we'll use FDA model name
        if (modelName.toLowerCase().includes('airsense') || modelName.toLowerCase().includes('autoset')) {
           modelName = 'AirSense 11 AutoSet'; // Example normalization
        }

        // Create Intake
        createMachineIntake({
           sn: gs1.serialNumber,
           gtin: gs1.deviceIdentifier,
           ref: gs1.lotNumber,
           model: modelName,
           manufacturer: manufacturer
        });
        
        addToast('FDA UDI Verified', \`Identified \${modelName}. Created Intake.\`, 'success');
        return { success: true, message: \`Intake Created for SN \${gs1.serialNumber}\`, view: 'cleaning' as ViewMode };
      }
    }
    
    // Existing lookup fallback (if no GS1 but matches old machine logic)
    const matchedMachine = machines.find((m) => m.sn.toUpperCase() === query || m.sn.toUpperCase().replace(/[- ]/g, '') === query.replace(/[- ]/g, ''));
    if (matchedMachine) {
       setSelectedSN(matchedMachine.sn);
       setCurrentView('cleaning');
       return { success: true, message: \`Loaded Machine SN \${matchedMachine.sn}\`, view: 'cleaning' as ViewMode };
    }

    addToast('Unrecognized Scan', \`Please scan a UDI barcode or standard barcode\`, 'danger');
    return { success: false, message: 'Unrecognized barcode format' };
  };
`;

code = code.replace(scanCodeOriginal, newScanCode);

// Also add manufacturer to Machine interface if not there
// wait, I can just leave it as it doesn't break. I'll add it to createMachineIntake.

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
