import fs from 'fs';

// 1. MobileScanHub.tsx
let hub = fs.readFileSync('src/mobile/MobileScanHub.tsx', 'utf-8');
hub = hub.replace(/bg-\[#1E3A5F\] hover:bg-slate-800 text-white font-bold py-4 rounded-sm flex/g, 'primary-button w-full font-bold py-3 flex');
hub = hub.replace(/text-2xl font-black font-mono text-slate-900/g, 'text-[26px] font-[650] text-slate-900');
hub = hub.replace(/bg-[#1E3A5F]/g, 'bg-[var(--blue)]'); // for progress bar
fs.writeFileSync('src/mobile/MobileScanHub.tsx', hub);

// 2. MobileInventory.tsx
let inv = fs.readFileSync('src/mobile/MobileInventory.tsx', 'utf-8');
inv = inv.replace(/bg-\[#1E3A5F\] text-white/g, 'bg-[var(--blue)] text-white');
inv = inv.replace(/text-\[#1E3A5F\]/g, 'text-[var(--text)]');
fs.writeFileSync('src/mobile/MobileInventory.tsx', inv);

// 3. MobileMachineDetail.tsx
let mmd = fs.readFileSync('src/mobile/MobileMachineDetail.tsx', 'utf-8');
mmd = mmd.replace(/bg-[#1E3A5F] hover:bg-slate-800 text-white font-bold py-4 rounded-sm flex/g, 'primary-button w-full font-bold py-3 flex');
mmd = mmd.replace(/bg-[#1E3A5F] text-white/g, 'bg-[var(--blue)] text-white');
fs.writeFileSync('src/mobile/MobileMachineDetail.tsx', mmd);
