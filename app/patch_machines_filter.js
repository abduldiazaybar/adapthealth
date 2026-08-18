import fs from 'fs';
let code = fs.readFileSync('src/views/MachinesView.tsx', 'utf-8');

code = code.replace(
  /<div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">[\s\S]*?<\/button>\s*\)\)}\s*<\/div>/,
  `<div className="flex border border-slate-200 rounded-sm w-full md:w-auto overflow-hidden">
          {['ALL', 'BiPAP ST', 'CPAP', 'AutoCPAP', 'ASV'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={\`px-4 py-2 text-[12px] font-bold transition-all whitespace-nowrap border-r border-slate-200 last:border-r-0 \${
                filterCategory === cat
                  ? 'bg-blue-700 text-white'
                  : 'bg-white hover:bg-slate-50 text-slate-700'
              }\`}
            >
              {cat}
            </button>
          ))}
        </div>`
);
fs.writeFileSync('src/views/MachinesView.tsx', code);
