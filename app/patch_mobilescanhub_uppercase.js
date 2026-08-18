import fs from 'fs';
let code = fs.readFileSync('src/mobile/MobileScanHub.tsx', 'utf-8');

code = code.replace(/uppercase/g, '');
code = code.replace(/CURRENTLY PACKING/g, 'Currently Packing');
code = code.replace(/CAPACITY/g, 'Capacity');
code = code.replace(/SCAN TO START/g, 'Scan to Start');
code = code.replace(/VIEW ALL/g, 'View All');

fs.writeFileSync('src/mobile/MobileScanHub.tsx', code);
