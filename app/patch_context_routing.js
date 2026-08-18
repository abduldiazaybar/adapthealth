import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

// In createMachineIntake
code = code.replace(
  "    setCurrentView('machines');",
  "    setCurrentView('cleaning');"
);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
