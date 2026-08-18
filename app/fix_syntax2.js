import fs from 'fs';
let code = fs.readFileSync('src/views/DashboardView.tsx', 'utf-8');

// Replace all occurrences of literal backslash-backtick with just backtick
code = code.replace(/\\\`/g, '\`');
// Replace all occurrences of literal backslash-dollar with just dollar
code = code.replace(/\\\$/g, '$');

fs.writeFileSync('src/views/DashboardView.tsx', code);
