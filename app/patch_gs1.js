import fs from 'fs';
let code = fs.readFileSync('src/lib/barcodeParser.ts', 'utf-8');

// Ensure GS1 parsing correctly resolves AccessGUDID
const replacement = `
export interface ParsedBarcode {
  deviceIdentifier?: string;
  lotNumber?: string;
  serialNumber?: string;
  raw?: string;
}

export function parseBarcode(code: string): ParsedBarcode {
  // Try GS1 syntax (01)DI(10)LOT(21)SN
  const gs1Regex = /\\(01\\)([0-9]{14})(?:\\(10\\)([^\\(]+))?\\(21\\)(.+)/;
  const match = code.match(gs1Regex);
  
  if (match) {
    return {
      deviceIdentifier: match[1],
      lotNumber: match[2] || undefined,
      serialNumber: match[3],
      raw: code
    };
  }
  
  // Try raw string parsing for \]d2 or FNC1 separators (simplified for example)
  if (code.includes(']d2') || code.includes(']d1')) {
    const clean = code.replace(']d2', '').replace(']d1', '');
    if (clean.startsWith('01') && clean.length > 16) {
      return {
        deviceIdentifier: clean.substring(2, 16),
        serialNumber: clean.substring(16).replace(/^21/, ''), // Simplified
        raw: code
      };
    }
  }

  // Fallback, just try to extract a serial if it's alphanumeric
  return {
    serialNumber: code,
    raw: code
  };
}

export async function lookupDevice(di: string): Promise<any> {
  try {
    const response = await fetch(\`/api/gudid?di=\${di}\`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error in lookupDevice:', error);
    return null;
  }
}
`;

fs.writeFileSync('src/lib/barcodeParser.ts', replacement);
