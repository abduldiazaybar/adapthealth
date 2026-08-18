export type InventoryClass = 'New' | 'Refurbished';
export type MachineCondition = 'Working' | 'Not Working';
export type IdentificationSource = 'FDA UDI' | 'Stored Record' | 'Manual';
export type TransferStatus = 'Draft' | 'Sent' | 'Awaiting Receipt' | 'Received' | 'Amended';
export type ComponentState = 'PENDING' | 'CLEANED' | 'REPLACED' | 'TESTED';
export type ViewId =
  | 'dashboard'
  | 'scan'
  | 'machines'
  | 'boxes'
  | 'cleaning'
  | 'warranty'
  | 'courier'
  | 'activity'
  | 'reports'
  | 'settings';

export interface AuditEntry {
  id: string;
  action: string;
  timestamp: string;
  user: string;
  location: string;
  details?: string;
  sourceDevice?: string;
  previousValue?: string;
  newValue?: string;
}

export interface Machine {
  sn: string;
  deviceIdentifier: string;
  gtin: string;
  ref: string;
  lotNumber: string;
  manufacturer: string;
  model: string;
  category: string;
  therapyType: string;
  dn: string;
  operatingHours: number;
  inventoryClass: InventoryClass;
  condition: MachineCondition;
  operationalRoute: 'Usable Inventory' | 'Manufacturer Warranty' | 'Patient Warranty';
  warrantyType: 'None' | 'Manufacturer Repair/RMA' | 'Patient Warranty Replacement';
  warrantyReason: string;
  currentLocation: string;
  boxId?: string;
  identificationSource: IdentificationSource;
  status: string;
  cleaningStatus: string;
  qcStatus: string;
  qcValidated: boolean;
  components: {
    filter: ComponentState;
    tubing: ComponentState;
    carryCase: ComponentState;
    powerSupply: ComponentState;
    dataDeleted: ComponentState;
  };
  imageUrl?: string;
  mfgDate?: string;
  exteriorGroup?: string;
  acquisitionDate: string;
  createdAt: string;
  updatedAt: string;
  auditHistory: AuditEntry[];
  originalFdaResponse?: string;
  sample: boolean;
}

export interface BoxMembershipEvent {
  id: string;
  boxId: string;
  machineSN: string;
  action: 'Added' | 'Removed';
  worker: string;
  timestamp: string;
  sourceDevice: string;
}

export interface BoxVerification {
  verifiedBy: string;
  verifiedAt: string;
  sourceDevice: string;
  recordedSerials: string[];
  discrepancyNotes: string;
  transferId?: string;
}

export interface Box {
  id: string;
  location: string;
  status: string;
  slots: string[];
  items?: string[];
  createdAt: string;
  updatedAt: string;
  lastUpdatedBy: string;
  verification?: BoxVerification;
  auditHistory: AuditEntry[];
  sample: boolean;
}

export interface CleaningChecklist {
  filtersReplaced: boolean;
  tubingProcessed: boolean;
  carryCaseCleaned: boolean;
  powerSupplyChecked: boolean;
  dataDeleted: boolean;
}

export interface CleaningRecord {
  id: string;
  worker: string;
  timestamp: string;
  machineSN: string;
  checklist: CleaningChecklist;
  exceptions: string[];
  notes: string;
  sourceDevice: string;
  previousStatus: string;
  resultingStatus: string;
  runHours: number;
  replacementParts: string[];
  warrantyDisposition: string;
  sample: boolean;
}

export interface TransferMachineSnapshot {
  sn: string;
  model: string;
  dn: string;
  hours: number;
  highHours: boolean;
  inventoryClass: InventoryClass;
}

export interface TransferBoxSnapshot {
  boxId: string;
  machines: TransferMachineSnapshot[];
  verifiedBy: string;
  verifiedAt: string;
}

export interface TransferAmendment {
  id: string;
  timestamp: string;
  user: string;
  notes: string;
}

export interface CourierTransfer {
  id: string;
  destination: string;
  type: InventoryClass;
  requestedUsableQuantity: number;
  recipient: string;
  recipientEmail: string;
  status: TransferStatus;
  boxIds: string[];
  createdDate: string;
  sentDate?: string;
  receivedDate?: string;
  sender: string;
  snapshot?: TransferBoxSnapshot[];
  manifestCsv?: string;
  manifestText?: string;
  emailState?: string;
  amendments: TransferAmendment[];
  confirmedAt?: string;
  receiptConfirmedBy?: string;
  receiptConfirmedAt?: string;
  manifestFiles?: string[];
  auditHistory: AuditEntry[];
  sample: boolean;
}

export interface RMA {
  id: string;
  sn: string;
  manufacturer: string;
  defectReported: string;
  trackingNumber: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  auditHistory: AuditEntry[];
  sample: boolean;
}

export interface PatientReplacement {
  id: string;
  patientCaseId: string;
  originalSN: string;
  replacementSN: string;
  trackingNumber: string;
  status: string;
  createdAt: string;
}

export interface WarehouseActivity {
  id: string;
  timestamp: string;
  time: string;
  serialOrId: string;
  event: string;
  eventType: string;
  location: string;
  user: string;
  sourceDevice: string;
  machineSN?: string;
  boxId?: string;
  transferId?: string;
  previousValue?: string;
  newValue?: string;
  notes?: string;
  attachments: string[];
  syncStatus: 'Synced' | 'Pending';
}

export interface PrinterJob {
  id: string;
  recordType: 'machine' | 'box' | 'transfer';
  recordId: string;
  labelType: string;
  printer: string;
  worker: string;
  timestamp: string;
  status: 'Queued' | 'Printing' | 'Printed' | 'Error';
  zpl: string;
  error?: string;
  pairedSessionId?: string;
}

export interface EmailRecord {
  id: string;
  kind: 'Cleaning Digest' | 'Transfer Manifest' | 'Box Label';
  recipient: string;
  recipientEmail: string;
  subject: string;
  body: string;
  sentTimestamp: string;
  status: 'Delivered' | 'Failed' | 'Draft';
  error?: string;
  attachments: string[];
  relatedRecordId?: string;
  csvCopy?: string;
  printableCopy?: string;
}

export interface DailyCleaningReport {
  id: string;
  date: string;
  generatedAt: string;
  cleaningRecordIds: string[];
  emailRecordId: string;
  csv: string;
  printableText: string;
}

export interface WarehouseUser {
  id: string;
  name: string;
  role: string;
  active: boolean;
  warehouseAccess: string[];
  sample: boolean;
}

export interface DeviceModel {
  id: string;
  manufacturer: string;
  model: string;
  therapyType: string;
  deviceIdentifiers: string[];
  active: boolean;
  sample: boolean;
}

export interface PairingScan {
  id: string;
  idempotencyKey: string;
  code: string;
  mode: 'Machine' | 'Box' | 'Transfer';
  status: 'Accepted' | 'Pending' | 'Duplicate' | 'Rejected';
  message: string;
  timestamp: string;
}

export interface PairingSession {
  id: string;
  token: string;
  shortCode: string;
  createdAt: string;
  expiresAt: string;
  warehouse: string;
  station: string;
  browser: string;
  user: string;
  phoneName?: string;
  status: 'Waiting' | 'Connected' | 'Paused' | 'Ended' | 'Expired';
  selectedRecord?: { type: 'Machine' | 'Box' | 'Transfer'; id: string };
  scans: PairingScan[];
  sample: boolean;
}

export interface WarehouseSettings {
  warehouseName: string;
  stationName: string;
  highHoursThreshold: number;
  emailRecipientName: string;
  emailRecipient: string;
  digestEnabled: boolean;
  digestTime: string;
  digestTimezone: string;
  printerName: string;
  printerBridgeUrl: string;
  printerMode: 'Local Download' | 'Zebra Browser Print' | 'Local Print Bridge';
  appwriteEndpoint: string;
  appwriteProjectId: string;
  appwriteBucketId: string;
  appwriteDatabaseId: string;
  appwriteCollectionPrefix: string;
  emailProvider: 'Not configured' | 'Resend' | 'SMTP';
  emailSender: string;
  visionEndpoint: string;
  realtimeEndpoint: string;
  browserPrintUrl: string;
}

export interface SalesOrder {
  id: string;
  caseReference: string;
  machineSN: string;
  status: string;
  requestedDate: string;
  deliveryZone: string;
}

export interface PrinterProfile {
  id: string;
  displayName: string;
  printMode: 'WINDOWS_PRINT' | 'BROWSER_PRINT';
  defaultLabelWidth: string;
  defaultLabelHeight: string;
  dpi: number;
  orientation: 'portrait' | 'landscape';
}

export interface PrintPreferences {
  printerProfile: string;
  printMode: 'WINDOWS_PRINT' | 'BROWSER_PRINT';
  width: string;
  height: string;
  orientation: 'portrait' | 'landscape';
  scale: number;
}

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'danger';
}

export interface WarehouseData {
  version: number;
  revision: number;
  machines: Machine[];
  boxes: Box[];
  transfers: CourierTransfer[];
  cleaningRecords: CleaningRecord[];
  rmas: RMA[];
  patientReplacements: PatientReplacement[];
  salesOrders: SalesOrder[];
  activities: WarehouseActivity[];
  printerJobs: PrinterJob[];
  emailRecords: EmailRecord[];
  locations: string[];
  boxMembershipEvents: BoxMembershipEvent[];
  dailyCleaningReports: DailyCleaningReport[];
  pairingSessions: PairingSession[];
  users: WarehouseUser[];
  models: DeviceModel[];
  settings: WarehouseSettings;
}
