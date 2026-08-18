import fs from 'fs';
let code = fs.readFileSync('src/views/MachinesView.tsx', 'utf-8');

const regex = /\{\/\* Key Meta Stats \*\/\}[\s\S]*?\{\/\* Quality Control & Status \*\/\}/;

const rep = `{/* Key Meta Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">DM / Asset ID</span>
                  <span className="font-mono font-bold text-slate-900">{activeMachine.dn}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">Device Identifier</span>
                  <span className="font-mono font-bold text-slate-900">{activeMachine.deviceIdentifier || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">Lot Number</span>
                  <span className="font-mono font-bold text-slate-900">{activeMachine.lotNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">Total Run Hours</span>
                  <span className={\`font-mono font-bold \${activeMachine.operatingHours > 1000 ? 'text-amber-600' : 'text-slate-900'}\`}>
                    {activeMachine.operatingHours.toLocaleString()}h {activeMachine.operatingHours > 1000 && '(HIGH HOURS)'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">Identification Source</span>
                  <span className="font-bold text-slate-900">{activeMachine.identificationSource}</span>
                </div>
              </div>
              
              <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">Inventory Class</span>
                  <span className="font-bold text-slate-900">{activeMachine.inventoryClass}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">Condition</span>
                  <span className={\`font-bold \${activeMachine.condition === 'Working' ? 'text-emerald-700' : 'text-red-600'}\`}>
                    {activeMachine.condition}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">Current Location</span>
                  <span className="font-bold text-slate-900">{activeMachine.currentLocation}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-slate-500 font-bold">Current Box</span>
                  <span className="font-mono font-bold text-blue-700">{activeMachine.boxId || 'Unboxed'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">Warranty Routing</span>
                  <span className={\`font-bold \${activeMachine.warrantyType ? 'text-red-600' : 'text-slate-400'}\`}>
                    {activeMachine.warrantyType || 'None'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quality Control & Status */}`;

code = code.replace(regex, rep);

fs.writeFileSync('src/views/MachinesView.tsx', code);
