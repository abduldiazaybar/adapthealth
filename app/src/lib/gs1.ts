export interface GS1ParseResult {
  deviceIdentifier?: string;
  lotNumber?: string;
  serialNumber?: string;
}

export function parseGS1(barcode: string): GS1ParseResult | null {
  // Strip prefix e.g., ]d2
  const raw = barcode.trim().replace(/^\]d2/i, '');
  const result: GS1ParseResult = {};

  if (raw.includes('(01)')) {
    const regex = /\((\d{2,4})\)([^()]+)/g;
    let match;
    let hasMatch = false;
    while ((match = regex.exec(raw)) !== null) {
      hasMatch = true;
      const ai = match[1];
      const val = match[2];
      if (ai === '01') result.deviceIdentifier = val;
      if (ai === '10') result.lotNumber = val;
      if (ai === '21') result.serialNumber = val;
    }
    if (hasMatch) return result;
  } 
  
  // Try to parse raw string assuming FNC1 separators (ASCII 29)
  if (raw.startsWith('01') && raw.length >= 16) {
    result.deviceIdentifier = raw.substring(2, 16);
    let remainder = raw.substring(16);
    
    const parts = remainder.split(String.fromCharCode(29));
    let currentPart = parts.shift() || "";
    
    // We need to parse remaining AIs. 
    // This is a naive parser for the specific use case.
    while (currentPart) {
      if (currentPart.startsWith('10')) {
        result.lotNumber = currentPart.substring(2);
      } else if (currentPart.startsWith('21')) {
        result.serialNumber = currentPart.substring(2);
      }
      currentPart = parts.shift() || "";
    }
    return result;
  }
  
  // If it's just an 11 digit serial number or simple SN
  if (/^\d{8,20}$/.test(raw)) {
    return { serialNumber: raw }; // Just a serial number
  }

  return null;
}
