import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

code = code.replace(/const newMachine: Machine = \{[\s\S]*?components: \{/m, `const newMachine: Machine = {
      sn: data.sn || \`SN-\${Math.floor(10000 + Math.random() * 89999)}\`,
      dn: data.dn || \`DM-\${Math.floor(10000 + Math.random() * 89999)}\`,
      deviceIdentifier: data.deviceIdentifier || data.gtin,
      model: data.model || 'Unknown Model',
      category: data.category || 'CPAP',
      manufacturer: data.manufacturer || 'Unknown',
      inventoryClass: data.inventoryClass || 'Refurbished',
      condition: data.condition || 'Working',
      identificationSource: data.identificationSource || 'Manual',
      currentLocation: data.currentLocation || 'Bronx Warehouse',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      exteriorGroup: data.exteriorGroup,
      gtin: data.gtin,
      ref: data.ref,
      lotNumber: data.lotNumber,
      mfgDate: data.mfgDate,
      imageUrl: data.imageUrl,
      status: 'Returned',
      operatingHours: data.operatingHours || 0,
      acquisitionDate: 'Today',
      cleaningStatus: 'Dirty',
      qcStatus: 'Pending',
      components: {`);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
