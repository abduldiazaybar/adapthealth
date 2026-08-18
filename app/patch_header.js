import fs from 'fs';
let code = fs.readFileSync('src/components/Header.tsx', 'utf-8');

code = code.replace(
  "import { Barcode, Bell, Settings, Search, CheckCircle, RefreshCw, Printer, AlertTriangle, LogOut } from 'lucide-react';",
  "import { Barcode, Bell, Settings, Search, CheckCircle, RefreshCw, Printer, AlertTriangle, LogOut, ChevronDown, User } from 'lucide-react';"
);

code = code.replace(
  "import { account } from '../lib/appwrite';",
  ""
);

code = code.replace(
  `  const handleSignOut = async () => {
    try {
      await account.deleteSession("current");
      window.location.reload();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };`,
  `  const handleSignOut = () => {
    localStorage.removeItem("isAuthenticated");
    window.location.reload();
  };`
);

// The mockup has:
// <div style="display: flex; align-items: center; gap: ...">
//   <div className="flex items-center gap-2 border px-3 py-1.5 rounded-lg text-sm font-medium">Bronx Warehouse <ChevronDown className="w-4 h-4"/></div>
//   ... search ...
// </div>

code = code.replace(
  `      {/* Universal Scanner Field */}
      <form onSubmit={handleScanSubmit} className="flex-1 max-w-xl">
        <div className="relative flex items-center">
          <div className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center">
            <Barcode className="w-5 h-5 text-slate-500" />
          </div>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Scan SN, Box, or Order..."
            className="w-full bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-slate-900 placeholder-slate-400 pl-11 pr-10 py-2 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium transition-all outline-hidden"
          />
          <button
            type="submit"
            className="absolute right-2 text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-1 rounded-md font-mono font-medium transition-colors"
          >
            Enter
          </button>
        </div>
      </form>`,
  `      <div className="flex items-center gap-4 flex-1">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer hover:text-slate-900 border border-slate-200 px-3 py-1.5 rounded-lg bg-white shadow-sm">
          Bronx Warehouse <ChevronDown className="w-4 h-4" />
        </div>
        
        {/* Universal Scanner Field */}
        <form onSubmit={handleScanSubmit} className="flex-1 max-w-xl">
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search serial, DM or box"
              className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-slate-900 placeholder-slate-400 pl-10 pr-10 py-1.5 rounded-md border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm font-medium transition-all outline-hidden shadow-sm"
            />
          </div>
        </form>
      </div>`
);

code = code.replace(
  `            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>`,
  `            <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-600 rounded-full text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">3</span>`
);

code = code.replace(
  `        {/* Settings */}
        <div className="relative">
          <button
            onClick={() => {
              setShowSettings(!showSettings);
              setShowNotifications(false);
            }}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            title="Warehouse Settings"
          >
            <Settings className="w-5 h-5" />
          </button>`,
  `        {/* Settings */}
        <div className="relative flex items-center gap-2 cursor-pointer" onClick={() => {
              setShowSettings(!showSettings);
              setShowNotifications(false);
            }}>
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center overflow-hidden bg-slate-50">
             <User className="w-4 h-4 text-slate-600" />
          </div>
          <div className="flex items-center gap-1 text-sm font-medium text-slate-700">
            Abdul Diaz <ChevronDown className="w-4 h-4" />
          </div>`
);

fs.writeFileSync('src/components/Header.tsx', code);
