import fs from 'fs';
let code = fs.readFileSync('src/views/BoxesView.tsx', 'utf-8');

const headerRegex = /\{\/\* Header Title \& Status \*\/\}\s*<div className="bg-white border border-blue-200\/80 rounded-sm p-6 ">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/m;

const replacement = `{/* Header Title & Status */}
          <div className="bg-white border border-slate-200 rounded-sm p-6 ">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-4">
                <h1 className="page-title font-mono text-slate-900 tracking-tight">{activeBox.id}</h1>
                <span className="text-slate-500 font-medium">{activeBox.location}</span>
                <span className="text-sm font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-sm">
                  {activeBox.slots.length} devices currently recorded
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                   onClick={() => openPrintModal('box', activeBox.id)}
                   className="flex items-center justify-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-sm text-xs font-semibold  transition-colors"
                 >
                   <Printer className="w-3.5 h-3.5" />
                   <span>Print Label</span>
                </button>
              </div>
            </div>
          </div>`;

code = code.replace(headerRegex, replacement);

fs.writeFileSync('src/views/BoxesView.tsx', code);
