const fs = require('fs');
let code = fs.readFileSync('src/views/DashboardView.tsx', 'utf-8');

// Replace mock calculations with real context calculations
const replaceTarget = `  // Calculate totals
  const cleanedToday = 47; // Mock for now or calculate from actual events
  const openBoxes = 8;
  const readyToTransfer = 126;
  const manufacturerWarrantyCount = 7;

  // Mock inventory by model data
  const inventory = [
    { model: 'AirSense 11 AutoSet', new: 24, refurb: 38 },
    { model: 'AirSense 10 AutoSet', new: 8, refurb: 21 },
    { model: 'AirCurve 10 VAuto', new: 6, refurb: 14 },
    { model: 'AirCurve 11 ASV', new: 4, refurb: 11 },
    { model: 'AirSense 11 CPAP', new: 10, refurb: 9 },
  ];`;

const replacement = `  // Calculate totals
  const cleanedToday = machines.filter(m => m.cleaningStatus === 'Cleaned').length;
  const openBoxes = 0; // Will be calculated from boxes
  const readyToTransfer = 0;
  const manufacturerWarrantyCount = machines.filter(m => m.status === 'Warranty').length;

  // Calculate inventory by model
  const inventoryMap = new Map<string, { model: string, new: number, refurb: number }>();
  machines.forEach(m => {
    if (!inventoryMap.has(m.model)) {
      inventoryMap.set(m.model, { model: m.model, new: 0, refurb: 0 });
    }
    const stats = inventoryMap.get(m.model)!;
    if (m.operatingHours > 0) {
      stats.refurb += 1;
    } else {
      stats.new += 1;
    }
  });
  
  let inventory = Array.from(inventoryMap.values()).sort((a, b) => (b.new + b.refurb) - (a.new + a.refurb));
  
  if (filter === 'new') {
    inventory = inventory.filter(i => i.new > 0);
  } else if (filter === 'refurbished') {
    inventory = inventory.filter(i => i.refurb > 0);
  }`;

code = code.replace(replaceTarget, replacement);
code = code.replace("const { setCurrentView, machines } = useWarehouse();", "const { setCurrentView, machines, boxes } = useWarehouse();\n\n  const openBoxesCount = boxes.filter(b => b.status === 'IN USE' || b.status === 'FILLING').length;\n  const readyToTransferCount = boxes.filter(b => b.status === 'FULL' || b.status === 'STAGED').reduce((acc, b) => acc + b.slots.length, 0);");

code = code.replace("const openBoxes = 0; // Will be calculated from boxes", "const openBoxes = openBoxesCount;");
code = code.replace("const readyToTransfer = 0;", "const readyToTransfer = readyToTransferCount;");

fs.writeFileSync('src/views/DashboardView.tsx', code);
