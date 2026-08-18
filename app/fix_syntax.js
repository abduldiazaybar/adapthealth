import fs from 'fs';
let code = fs.readFileSync('src/views/DashboardView.tsx', 'utf-8');

code = code.replace(
  "style={{ height: \\`\\${\\(d.value / 100\\) \\* 100}%\\`, minHeight: '4px' }}",
  "style={{ height: `${(d.value / 100) * 100}%`, minHeight: '4px' }}"
);
code = code.replace(
  "style={{ height: \\`\\${(d.value / 100) * 100}%\\`, minHeight: '4px' }}",
  "style={{ height: `${(d.value / 100) * 100}%`, minHeight: '4px' }}"
);

code = code.replace(
  "style={{ width: \\`\\${dept.pct}%\\` }}",
  "style={{ width: `${dept.pct}%` }}"
);

code = code.replace(
  "className={\\`px-2.5 py-1 text-xs font-semibold rounded-md \\${",
  "className={`px-2.5 py-1 text-xs font-semibold rounded-md ${"
);

code = code.replace(
  "}\\`}>",
  "}`}>"
);


fs.writeFileSync('src/views/DashboardView.tsx', code);
