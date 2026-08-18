import fs from 'fs';
let code = fs.readFileSync('src/mobile/MobileInventory.tsx', 'utf-8');

code = code.replace(
  /<div className="space-y-0">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/,
  `
        <div className="table-container overflow-hidden overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-2 px-3">SN</th>
                <th className="py-2 px-3">Model</th>
                <th className="py-2 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMachines.map((machine, idx) => (
                <tr 
                  key={machine.sn}
                  onClick={() => navigateTo('machine-detail', { sn: machine.sn })}
                  className="list-row hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-2 px-3 font-mono font-bold text-slate-900">{machine.sn}</td>
                  <td className="py-2 px-3 text-slate-600">{machine.model}</td>
                  <td className="py-2 px-3">
                    <span className={\`text-[10px] font-bold uppercase \${getStatusColor(machine.status)}\`}>
                      {machine.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredMachines.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-500 text-sm">
                    No machines found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
);
fs.writeFileSync('src/mobile/MobileInventory.tsx', code);
