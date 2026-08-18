import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

code = code.replace(
  "import { PAP_MODELS, parseGS1, lookupPapMachine, canClaimExactModel } from '../data/machineModels';",
  "import { PAP_MODELS, lookupPapMachine, canClaimExactModel } from '../data/machineModels';\nimport { parseGS1 } from '../lib/gs1';"
);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
