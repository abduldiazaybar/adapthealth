import fs from 'fs';
let code = fs.readFileSync('src/mobile/MobileScanHub.tsx', 'utf-8');

const regex = /const handleSimulateScan = \(\) => \{[\s\S]*?navigateTo\('machine-detail', \{ sn: mockSN \}\);\n  \};/m;

const replacement = `const handleSimulateScan = () => {
    const mockSN = '23251105870';
    addToast('Scan Processed', \`Serial \${mockSN}\`, 'success');
    
    // Send over WS to paired desktop
    const ws = new WebSocket('ws://' + window.location.host);
    ws.onopen = () => {
       ws.send(JSON.stringify({ type: 'SCAN_EVENT', payload: mockSN }));
    };

    navigateTo('machine-detail', { sn: mockSN });
  };`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/mobile/MobileScanHub.tsx', code);
