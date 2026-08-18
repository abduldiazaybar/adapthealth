import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf-8');

// Replace nav menu with exact desktop menu requested:
// Operations, Scan & Intake, Boxes, Transfers, Warranty RMA, Activity, Reports, Settings
const regex = /const navItems = \[[\s\S]*?\];/m;
const replacement = `const navItems = [
    { id: 'dashboard', label: 'Operations', icon: Home },
    { id: 'scan', label: 'Scan & Intake', icon: ScanLine },
    { id: 'boxes', label: 'Boxes', icon: Box },
    { id: 'courier', label: 'Transfers', icon: ArrowRightLeft },
    { id: 'warranty', label: 'Warranty RMA', icon: ShieldPlus },
    { id: 'activity', label: 'Activity', icon: Clock },
    { id: 'reports', label: 'Reports', icon: BarChart2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/Sidebar.tsx', code);
