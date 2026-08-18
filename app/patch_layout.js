import fs from 'fs';

// 1. MobileApp.tsx
let mobile = fs.readFileSync('src/mobile/MobileApp.tsx', 'utf-8');
// Fix bottom navigation
mobile = mobile.replace(
  /<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around pb-4 pt-2 px-2 z-50">/g,
  `<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around h-[64px] z-50">`
);

mobile = mobile.replace(
  /w-16 h-14 space-y-1 rounded-sm transition-all \${isActive \? 'text-blue-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}/g,
  `flex-1 h-full space-y-1 transition-all \${isActive ? 'text-[var(--blue)]' : 'text-[var(--muted)] hover:bg-slate-50'}`
);

mobile = mobile.replace(/className="w-6 h-6"/g, 'className="w-[22px] h-[22px]"');
mobile = mobile.replace(/text-\[10px\] font-medium tracking-wide/g, 'text-[12px] font-medium mt-0.5');

// Also remove pb-16 from main
mobile = mobile.replace(/className="flex-1 overflow-y-auto pb-16"/g, 'className="flex-1 overflow-y-auto pb-[64px]"');

fs.writeFileSync('src/mobile/MobileApp.tsx', mobile);

// 2. Header.tsx
let header = fs.readFileSync('src/components/Header.tsx', 'utf-8');
header = header.replace(/className="h-16 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6 shrink-0"/g, 'className="h-[64px] bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0"');
header = header.replace(/rounded-full/g, 'rounded-sm');
fs.writeFileSync('src/components/Header.tsx', header);

// 3. Sidebar.tsx
let sidebar = fs.readFileSync('src/components/Sidebar.tsx', 'utf-8');
sidebar = sidebar.replace(/className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 transition-all duration-300"/g, 'className="w-64 bg-white border-r border-slate-200 text-slate-700 flex flex-col shrink-0 transition-all duration-300"');
sidebar = sidebar.replace(/text-white/g, 'text-slate-900');
sidebar = sidebar.replace(/bg-blue-600\/20 text-blue-400 border-r-4 border-blue-500/g, 'bg-slate-50 text-[var(--blue)] border-r-4 border-[var(--blue)]');
sidebar = sidebar.replace(/hover:bg-slate-800 hover:text-slate-100/g, 'hover:bg-slate-50 hover:text-slate-900');
sidebar = sidebar.replace(/bg-slate-800/g, 'bg-white border-t border-slate-200');
fs.writeFileSync('src/components/Sidebar.tsx', sidebar);
