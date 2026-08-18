import fs from 'fs';
let code = fs.readFileSync('src/views/WarrantyView.tsx', 'utf-8');

code = code.replace(
  /<div className="flex items-center gap-2 bg-slate-100 p-1 rounded-sm w-fit">[\s\S]*?<\/button>\s*<\/div>/,
  `<div className="flex border border-slate-200 rounded-sm w-fit overflow-hidden">
          <button
            onClick={() => setActiveTab('rmas')}
            className={\`px-5 py-2.5 text-xs font-bold transition-all flex items-center gap-2 border-r border-slate-200 \${
              activeTab === 'rmas' ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
            }\`}
          >
            <RefreshCcw className="w-4 h-4" />
            <span>Manufacturer RMAs</span>
          </button>
          <button
            onClick={() => setActiveTab('patient')}
            className={\`px-5 py-2.5 text-xs font-bold transition-all flex items-center gap-2 \${
              activeTab === 'patient' ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
            }\`}
          >
            <Truck className="w-4 h-4" />
            <span>Patient Replacements</span>
          </button>
        </div>`
);
fs.writeFileSync('src/views/WarrantyView.tsx', code);
