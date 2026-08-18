import fs from 'fs';
let code = fs.readFileSync('src/lib/appwrite.ts', 'utf-8');

// The VITE_ env access fails TS in this config without vite/client types.
// We'll cast import.meta to any or process.env depending on context, or use standard vite approach
code = code.replace(/import\.meta\.env/g, '(import.meta as any).env');

fs.writeFileSync('src/lib/appwrite.ts', code);
