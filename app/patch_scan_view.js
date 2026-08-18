import fs from 'fs';
let code = fs.readFileSync('src/views/ScanView.tsx', 'utf-8');

const scanSubmitRegex = /const handleScanSubmit = async \([\s\S]*?setScanInput\(''\);\n  \};/m;
const scanSubmitReplacement = `
  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    
    // Check GS1
    const parsed = parseBarcode(scanInput.trim());
    if (!parsed.deviceIdentifier && parsed.serialNumber) {
      addToast('Wrong barcode scanned', 'This code does not contain a Device ID. Scan the right DataMatrix containing Device ID and Serial. Serial retained.', 'danger');
      setScanInput(parsed.serialNumber);
      return;
    }
    
    scanCode(scanInput.trim());
    setScanInput('');
  };
`;

code = code.replace(scanSubmitRegex, scanSubmitReplacement);
fs.writeFileSync('src/views/ScanView.tsx', code);
