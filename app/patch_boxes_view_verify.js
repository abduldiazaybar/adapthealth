import fs from 'fs';
let code = fs.readFileSync('src/views/BoxesView.tsx', 'utf-8');

// Add state for verified
code = code.replace(
  /const \[searchBoxQuery, setSearchBoxQuery\] = useState\(''\);/,
  "const [searchBoxQuery, setSearchBoxQuery] = useState('');\n  const [boxVerified, setBoxVerified] = useState<Record<string, boolean>>({});"
);

// Add the checkbox and the action buttons
const actionsRegex = /\{\/\* Action Buttons \*\/\}\s*<div className="space-y-2\.5">/;

const replacement = `{/* Action Buttons */}
              <div className="space-y-2.5">
                <label className="flex items-start gap-3 p-4 border border-slate-200 bg-slate-50 cursor-pointer rounded-sm mb-4">
                  <input
                    type="checkbox"
                    className="w-4 h-4 mt-0.5"
                    checked={!!boxVerified[activeBox.id]}
                    onChange={(e) => setBoxVerified({ ...boxVerified, [activeBox.id]: e.target.checked })}
                  />
                  <span className="text-sm font-bold text-slate-800">I verified the physical box contents</span>
                </label>
`;

code = code.replace(actionsRegex, replacement);

fs.writeFileSync('src/views/BoxesView.tsx', code);
