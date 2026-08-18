import fs from 'fs';
let code = fs.readFileSync('src/data/mockData.ts', 'utf-8');

const regex = /export const INITIAL_COURIER_TRANSFERS: CourierTransfer\[\] = \[[\s\S]*?\];/m;

const replacement = `export const INITIAL_COURIER_TRANSFERS: CourierTransfer[] = [
  {
    id: 'TR-2026-0812-04',
    destination: 'Plainview',
    type: 'Refurbished',
    requestedUsableQuantity: 50,
    recipient: 'Freddy Cassinelli',
    status: 'Draft',
    boxIds: [],
    createdDate: new Date().toISOString()
  },
];`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/data/mockData.ts', code);
