import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// The App.tsx is currently hardcoded with <div className="flex h-screen bg-white text-slate-900 font-sans antialiased overflow-hidden select-none app-shell">
// Wait, the user wants the background to be #ffffff explicitly. Let's make sure that's everywhere.

code = code.replace(/bg-slate-50/g, 'bg-white')
           .replace(/bg-gray-50/g, 'bg-white');

fs.writeFileSync('src/App.tsx', code);
