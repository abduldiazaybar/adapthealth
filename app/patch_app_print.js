import fs from 'fs';

// Update types.ts
let types = fs.readFileSync('src/types.ts', 'utf-8');
types = types.replace(
  "'dashboard' | 'scan' | 'machines' | 'boxes' | 'cleaning' | 'warranty' | 'courier' | 'sales-orders' | 'activity' | 'reports' | 'documents'",
  "'dashboard' | 'scan' | 'machines' | 'boxes' | 'cleaning' | 'warranty' | 'courier' | 'sales-orders' | 'activity' | 'reports' | 'documents' | 'print-label'"
);
fs.writeFileSync('src/types.ts', types);

// Update App.tsx
let app = fs.readFileSync('src/App.tsx', 'utf-8');
app = app.replace(
  "import { DocumentsView } from './views/DocumentsView';",
  "import { DocumentsView } from './views/DocumentsView';\nimport { PrintLabelView } from './views/PrintLabelView';"
);
app = app.replace(
  "      case 'documents':\n        return <DocumentsView />;",
  "      case 'documents':\n        return <DocumentsView />;\n      case 'print-label':\n        return <PrintLabelView />;"
);
fs.writeFileSync('src/App.tsx', app);
