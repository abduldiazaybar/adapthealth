import fs from 'fs';
let code = fs.readFileSync('src/views/DashboardView.tsx', 'utf-8');

code = code.replace(
  /<div className="grid grid-cols-3 gap-4">[\s\S]*?<\/div>\s*<\/div>/,
  `<div className="grid grid-cols-3 border border-slate-200 rounded-sm overflow-hidden mb-6">
        <div className="bg-white p-4 flex flex-col items-center justify-center text-center border-r border-slate-200">
          <p className="text-[12px] text-slate-500 font-semibold mb-1">Cleaned Today</p>
          <p className="text-2xl font-bold text-blue-600">{cleanedToday}</p>
        </div>
        <div className="bg-white p-4 flex flex-col items-center justify-center text-center border-r border-slate-200">
          <p className="text-[12px] text-slate-500 font-semibold mb-1">Open Boxes</p>
          <p className="text-2xl font-bold text-green-700">{openBoxes}</p>
        </div>
        <div className="bg-white p-4 flex flex-col items-center justify-center text-center">
          <p className="text-[12px] text-slate-500 font-semibold mb-1">Ready to Transfer</p>
          <p className="text-2xl font-bold text-blue-600">{readyToTransfer}</p>
        </div>
      </div>`
);

code = code.replace(
  /<div className="flex bg-slate-100 p-1 rounded-sm mb-4 w-full">[\s\S]*?<\/div>\s*<div className="panel overflow-hidden">/,
  `<div className="flex border border-slate-200 rounded-sm mb-4 w-full overflow-hidden">
          <button 
            onClick={() => setFilter('all')}
            className={\`flex-1 py-2 text-[14px] font-medium transition-colors \${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border-r border-slate-200 hover:bg-slate-50'}\`}
          >
            All
          </button>
          <button 
            onClick={() => setFilter('new')}
            className={\`flex-1 py-2 text-[14px] font-medium transition-colors \${filter === 'new' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border-r border-slate-200 hover:bg-slate-50'}\`}
          >
            New
          </button>
          <button 
            onClick={() => setFilter('refurbished')}
            className={\`flex-1 py-2 text-[14px] font-medium transition-colors \${filter === 'refurbished' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}\`}
          >
            Refurbished
          </button>
        </div>

        <div className="panel overflow-hidden">`
);

code = code.replace(
  /<div className="mt-4 panel p-4 bg-red-50\/30 border-red-200 flex items-center justify-between">/,
  `<div className="mt-4 border border-slate-200 p-3 flex items-center justify-between">`
);

code = code.replace(
  /className="p-8 max-w-5xl mx-auto space-y-6 bg-white min-h-full"/,
  `className="mobile-page max-w-5xl mx-auto space-y-4 bg-white min-h-full"`
);

code = code.replace(
  /<h1 className="text-2xl font-bold text-slate-900 tracking-tight">Operations<\/h1>/,
  `<h1 className="page-title text-slate-900">Operations</h1>`
);
code = code.replace(
  /<p className="text-slate-500 mt-1">Good afternoon, Abdul<\/p>/,
  `<p className="page-subtitle text-slate-500 mt-1">Good afternoon, Abdul</p>`
);

code = code.replace(
  /<h2 className="text-lg font-bold text-slate-900 mb-4">Inventory by Model<\/h2>/,
  `<h2 className="section-title text-slate-900 mb-4">Inventory by Model</h2>`
);

code = code.replace(
  /bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-sm font-semibold/,
  `primary-button w-full py-2 font-semibold`
);

fs.writeFileSync('src/views/DashboardView.tsx', code);
