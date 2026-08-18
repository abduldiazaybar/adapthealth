import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

code = code.replace(/import \{ parseGS1 \} from '\.\.\/lib\/gs1';/, `import { parseBarcode, lookupDevice } from '../lib/barcodeParser';`);
code = code.replace(/const gs1 = parseGS1\(query\);/, `const gs1 = parseBarcode(query);`);
code = code.replace(/const gudid = await fetchFromAccessGUDID\(gs1\.deviceIdentifier\);/g, `const gudid = await lookupDevice(gs1.deviceIdentifier!);`);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
