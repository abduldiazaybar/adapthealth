import fs from 'fs';
let code = fs.readFileSync('src/mobile/MobileInventory.tsx', 'utf-8');

code = code.replace(
  /<div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-2">[\s\S]*?<\/button>\s*}\)\}\s*<\/div>/,
  `<div className="flex border border-slate-200 rounded-sm mb-4 w-full overflow-hidden">
          {['All', 'Ready', 'Cleaning', 'Boxed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={\`flex-1 py-2 text-[14px] font-medium transition-colors \${
                filter === f 
                 ? 'bg-[var(--blue)] text-white' 
                 : 'bg-white text-slate-600 border-r border-slate-200 last:border-r-0 hover:bg-slate-50'
              }\`}
            >
              {f}
            </button>
          ))}
        </div>`
);
fs.writeFileSync('src/mobile/MobileInventory.tsx', code);
