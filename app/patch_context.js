import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

// Line 801 refers to adding manufacturer, which isn't in Machine type
code = code.replace(/manufacturer: udiConfirmation\.manufacturer/g, '// manufacturer: udiConfirmation.manufacturer');

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
