import fs from 'fs';
let code = fs.readFileSync('src/views/BoxesView.tsx', 'utf-8');

// Replace the hardcoded slots mapping
const slotsRegex = /\{\[0, 1, 2, 3, 4\]\.map\(\(slotIdx\) => \{[\s\S]*?\}\)\}/m;

// Check if we need to fix removeMachineFromBoxSlot in context too
// It seems removeMachineFromBoxSlot uses an index (slotIdx)

const replacement = `
                    {activeBox.slots.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500 font-medium text-xs">
                          Box is empty. Scan a machine to add it.
                        </td>
                      </tr>
                    ) : (
                      activeBox.slots.map((sn, slotIdx) => {
                        const m = machines.find((m) => m.sn === sn);
                        if (!m) return null;
                        return (
                          <tr key={sn} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-3 font-mono font-bold text-slate-900">{slotIdx + 1}</td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-blue-700">{sn}</span>
                                {m.warrantyType && (
                                  <span className="text-[10px] font-bold text-red-700 bg-red-100 px-1.5 py-0.5 rounded-sm">
                                    WARRANTY
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-slate-800 font-bold">{m.model}</td>
                            <td className="py-3 px-3 text-slate-600 font-mono">{m.dn}</td>
                            <td className="py-3 px-3">
                              <span className={\`font-mono font-bold \${m.operatingHours > 1000 ? 'text-amber-600' : 'text-slate-700'}\`}>
                                {m.operatingHours.toLocaleString()}h
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                onClick={() => removeMachineFromBoxSlot(activeBox.id, slotIdx)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-sm transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
`;

code = code.replace(slotsRegex, replacement);

fs.writeFileSync('src/views/BoxesView.tsx', code);
