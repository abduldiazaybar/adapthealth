import fs from 'fs';
let code = fs.readFileSync('src/views/BoxesView.tsx', 'utf-8');

code = code.replace(
  /<div className="flex items-center gap-3 overflow-x-auto w-full md:w-auto">[\s\S]*?<\/button>\s*\)\)}\s*<\/div>/,
  `<div className="flex items-center gap-3 overflow-x-auto w-full md:w-auto">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0">Containers:</span>
          <div className="flex border border-slate-200 rounded-sm overflow-hidden">
            {filteredBoxes.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBoxId(b.id)}
                className={\`px-3.5 py-1.5 text-xs font-mono font-bold transition-all shrink-0 border-r border-slate-200 last:border-r-0 \${
                  activeBox?.id === b.id
                    ? 'bg-blue-700 text-white '
                    : 'bg-white hover:bg-slate-50 text-slate-700'
                }\`}
              >
                {b.id} ({b.slots.length})
              </button>
            ))}
          </div>
        </div>`
);
fs.writeFileSync('src/views/BoxesView.tsx', code);
