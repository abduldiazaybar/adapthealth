import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');
code = code.replace(/const fetchFromAccessGUDID = async \([\s\S]*?return null;\n    \}\n  \};/m, '');
fs.writeFileSync('src/context/WarehouseContext.tsx', code);
