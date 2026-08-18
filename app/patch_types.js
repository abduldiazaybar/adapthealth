import fs from 'fs';
let code = fs.readFileSync('src/types.ts', 'utf-8');

code = code.replace(/export interface Machine {[\s\S]*?}/, `export interface Machine {
  sn: string;
  dn: string;
  model: string;
  category: MachineCategory;
  status: MachineStatus;
  
  deviceIdentifier?: string;
  ref?: string;
  lotNumber?: string;
  manufacturer: string;
  
  inventoryClass: 'New' | 'Refurbished';
  condition: 'Working' | 'Not Working';
  identificationSource: 'FDA UDI' | 'Stored Record' | 'Manual';
  
  warrantyType?: 'Manufacturer Repair/RMA' | 'Patient Warranty Replacement';
  warrantyReason?: string;
  
  currentLocation: string;
  createdAt: string;
  updatedAt: string;

  boxId?: string;
  courierId?: string;
  operatingHours: number;
  acquisitionDate: string; // Deprecated by createdAt but kept for compatibility
  cleaningStatus: 'Dirty' | 'In Progress' | 'Cleaned';
  qcStatus: 'Pending' | 'Passed' | 'Failed';
  components: ComponentChecklist;
  qcValidatedBy?: string;
  auditHistory: AuditLogEntry[];
  imageUrl?: string;
}`);

fs.writeFileSync('src/types.ts', code);
