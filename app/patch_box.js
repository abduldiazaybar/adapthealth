import fs from 'fs';
let code = fs.readFileSync('src/views/BoxesView.tsx', 'utf-8');

// The box displays only box ID, Location, and exact unit count. No limits.
const regex = /\{activeBox\.slots\.length\} devices currently recorded/m;
const replacement = `{activeBox.slots.length} devices currently recorded`;
code = code.replace(regex, replacement);

fs.writeFileSync('src/views/BoxesView.tsx', code);
