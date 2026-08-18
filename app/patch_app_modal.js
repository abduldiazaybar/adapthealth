import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  "import { UnknownModelModal } from './components/UnknownModelModal';",
  "import { UnknownModelModal } from './components/UnknownModelModal';\nimport { UDIConfirmationModal } from './components/UDIConfirmationModal';"
);

code = code.replace(
  "      {/* Global Modals & Notifications */}",
  "      {/* Global Modals & Notifications */}\n      <UDIConfirmationModal />"
);

fs.writeFileSync('src/App.tsx', code);
