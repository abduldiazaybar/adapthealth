import fs from 'fs';
let code = fs.readFileSync('src/types.ts', 'utf-8');

const regex = /export interface CourierTransfer \{[\s\S]*?routeHub: string;[\s\S]*?\}/m;

const replacement = `export interface CourierTransfer {
  id: string; // e.g., TR-2026-0812-04
  destination: string; // Plainview, Ronkonkoma, etc.
  type: 'New' | 'Refurbished';
  requestedUsableQuantity: number;
  recipient: string;
  status: 'Draft' | 'Sent' | 'Awaiting Receipt' | 'Received' | 'Amended';
  boxIds: string[];
  createdDate: string;
  sentDate?: string;
}`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/types.ts', code);
