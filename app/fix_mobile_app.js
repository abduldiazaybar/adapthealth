import fs from 'fs';
let code = fs.readFileSync('src/mobile/MobileApp.tsx', 'utf-8');

if (!code.includes("import { DashboardView }")) {
  code = code.replace(
    "import { MobileMachineDetail } from './MobileMachineDetail';",
    "import { MobileMachineDetail } from './MobileMachineDetail';\nimport { DashboardView } from '../views/DashboardView';"
  );
  code = code.replace(
    "// Reuse Dashboard for home for now\n        return <div className=\"p-4\">Home Operations View</div>;",
    "return <div className=\"pt-4\"><DashboardView /></div>;"
  );
  fs.writeFileSync('src/mobile/MobileApp.tsx', code);
}
