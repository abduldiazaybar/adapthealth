import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_PRINT_PREFERENCES } from '../data/printerProfiles';
import { lookupPapMachine } from '../data/machineModels';
import { parseGS1 } from '../lib/gs1';
import {
  AppwriteWarehouseCloud,
  resolveAppwriteConfig,
  type CloudIdentity,
} from '../lib/appwrite';
import type {
  AuditEntry,
  Box,
  CleaningChecklist,
  DeviceModel,
  CourierTransfer,
  InventoryClass,
  Machine,
  PairingSession,
  PrintPreferences,
  RMA,
  PatientReplacement,
  Toast,
  ViewId,
  WarehouseActivity,
  WarehouseData,
  WarehouseSettings,
  WarehouseUser,
} from '../types';

const STORAGE_KEY = 'adapthealth-warehouse-demo-v4';
const DEVICE_CACHE_KEY = 'adapthealth-gudid-cache-v1';
const worker = () => localStorage.getItem('warehouseDemoWorker') || 'Local Operator';
const WAREHOUSE = 'Bronx Warehouse';

const now = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const sourceDevice = () => (window.innerWidth < 768 ? 'Mobile scanner' : 'Bronx Station 04');
const dateInZone = (value: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(value);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
};

function audit(action: string, details = '', location = WAREHOUSE): AuditEntry {
  return { id: uid('AUD'), action, timestamp: now(), user: worker(), location, details, sourceDevice: sourceDevice(), previousValue: '', newValue: details || action };
}

function activity(
  eventType: string,
  event: string,
  serialOrId: string,
  related: Partial<Pick<WarehouseActivity, 'machineSN' | 'boxId' | 'transferId'>> = {},
  notes = '',
): WarehouseActivity {
  const timestamp = now();
  return {
    id: uid('EVT'),
    timestamp,
    time: new Date(timestamp).toLocaleString(),
    serialOrId,
    event,
    eventType,
    location: WAREHOUSE,
    user: worker(),
    sourceDevice: sourceDevice(),
    notes,
    previousValue: '',
    newValue: notes || event,
    attachments: [],
    syncStatus: 'Synced',
    ...related,
  };
}

function machine(seed: Partial<Machine> & Pick<Machine, 'sn' | 'model' | 'dn'>): Machine {
  const timestamp = seed.createdAt ?? '2026-08-12T12:00:00.000Z';
  const initialAudit: AuditEntry = {
    id: `AUD-${seed.sn}`,
    action: 'Machine intake',
    timestamp,
    user: worker(),
    location: seed.currentLocation ?? WAREHOUSE,
    details: `${seed.identificationSource ?? 'Stored Record'} identification confirmed`,
    sourceDevice: 'Seed import',
  };

  return {
    sn: seed.sn,
    model: seed.model,
    dn: seed.dn,
    deviceIdentifier: seed.deviceIdentifier ?? seed.gtin ?? '',
    gtin: seed.gtin ?? seed.deviceIdentifier ?? '',
    ref: seed.ref ?? '',
    lotNumber: seed.lotNumber ?? '',
    manufacturer: seed.manufacturer ?? 'ResMed',
    category: seed.category ?? 'AutoCPAP',
    therapyType: seed.therapyType ?? seed.category ?? 'Auto-adjusting CPAP',
    operatingHours: seed.operatingHours ?? 0,
    inventoryClass: seed.inventoryClass ?? 'Refurbished',
    condition: seed.condition ?? 'Working',
    operationalRoute: seed.operationalRoute ?? 'Usable Inventory',
    warrantyType: seed.warrantyType ?? 'None',
    warrantyReason: seed.warrantyReason ?? '',
    currentLocation: seed.currentLocation ?? WAREHOUSE,
    boxId: seed.boxId,
    identificationSource: seed.identificationSource ?? 'Stored Record',
    status: seed.status ?? (seed.boxId ? 'Boxed' : 'Ready'),
    cleaningStatus: seed.cleaningStatus ?? (seed.inventoryClass === 'New' ? 'Not Required' : 'Cleaned'),
    qcStatus: seed.qcStatus ?? 'Passed',
    qcValidated: seed.qcValidated ?? true,
    components: seed.components ?? {
      filter: 'REPLACED',
      tubing: 'CLEANED',
      carryCase: 'CLEANED',
      powerSupply: 'CLEANED',
      dataDeleted: 'CLEANED',
    },
    imageUrl: seed.imageUrl,
    mfgDate: seed.mfgDate,
    exteriorGroup: seed.exteriorGroup ?? 'Standard PAP',
    acquisitionDate: seed.acquisitionDate ?? '2026-08-12',
    createdAt: timestamp,
    updatedAt: seed.updatedAt ?? timestamp,
    auditHistory: seed.auditHistory ?? [initialAudit],
    originalFdaResponse: seed.originalFdaResponse,
    sample: seed.sample ?? true,
  };
}

function createSeedData(): WarehouseData {
  const machines = [
    machine({ sn: '23251105870', model: 'AirSense 11 AutoSet', dn: 'DN-643', deviceIdentifier: '00619498395170', ref: '39000', operatingHours: 412, boxId: 'BX-615582', imageUrl: '/resmed-airsense-11.jpg' }),
    machine({ sn: '23254790116', model: 'AirCurve 10 VAuto', dn: 'DN-712', deviceIdentifier: '00619498635832', ref: '37211', category: 'BiPAP ST', operatingHours: 1284, boxId: 'BX-615582', imageUrl: '/aircurve-10-st-and-s.jpeg' }),
    machine({ sn: '23251105899', model: 'AirSense 11 AutoSet', dn: 'DN-651', deviceIdentifier: '00619498395170', ref: '39000', operatingHours: 87, boxId: 'BX-615582', imageUrl: '/resmed-airsense-11.jpg' }),
    machine({ sn: '23251106102', model: 'AirSense 11 AutoSet', dn: 'DN-819', deviceIdentifier: '00619498395170', ref: '39000', operatingHours: 0, inventoryClass: 'New', boxId: 'BX-615579', cleaningStatus: 'Not Required', imageUrl: '/resmed-airsense-11.jpg' }),
    machine({ sn: '23251106103', model: 'AirSense 11 CPAP', dn: 'DN-820', deviceIdentifier: '00619498395217', ref: '39001', operatingHours: 0, inventoryClass: 'New', boxId: 'BX-615579', category: 'CPAP', cleaningStatus: 'Not Required', imageUrl: '/resmed-airsense-11.jpg' }),
    machine({ sn: '23249011742', model: 'AirSense 10 AutoSet', dn: 'DN-588', deviceIdentifier: '00619498635252', ref: '37208', operatingHours: 904, status: 'Ready', imageUrl: '/airsense-10-autoset-and-cpap-and-elite.jpg' }),
    machine({ sn: '23248099213', model: 'AirCurve 11 ASV', dn: 'DN-734', deviceIdentifier: '00619498512409', operatingHours: 1108, category: 'ASV', status: 'Ready', imageUrl: '/aircurve-11-vauto-and-asv.jpg' }),
    machine({ sn: '23246670128', model: 'Luna G3 CPAP', dn: 'DN-445', deviceIdentifier: '06973971800031', manufacturer: 'React Health', operatingHours: 356, category: 'CPAP', status: 'Ready', imageUrl: '/luna-g3-cpap-apap.png' }),
    machine({ sn: '23245518802', model: 'AirCurve 10 ST-A', dn: 'DN-399', deviceIdentifier: '00619498635184', operatingHours: 775, category: 'BiPAP ST', condition: 'Not Working', operationalRoute: 'Manufacturer Warranty', warrantyType: 'Manufacturer Repair/RMA', warrantyReason: 'Will not power on', status: 'Warranty', cleaningStatus: 'Exception', imageUrl: '/aircurve-10-st-a.jpg' }),
    machine({ sn: '23243384190', model: 'Luna G3 BPAP', dn: 'DN-378', deviceIdentifier: '06973971800116', manufacturer: 'React Health', operatingHours: 219, category: 'BiPAP ST', status: 'Cleaning', cleaningStatus: 'Pending', qcStatus: 'Pending', qcValidated: false, imageUrl: '/luna-g3-bpap.jpg' }),
  ];

  const boxes: Box[] = [
    {
      id: 'BX-615582', location: WAREHOUSE, status: 'Verified', slots: ['23251105870', '23254790116', '23251105899'],
      createdAt: '2026-08-12T12:20:00.000Z', updatedAt: '2026-08-12T14:15:00.000Z', lastUpdatedBy: worker(),
      verification: { verifiedBy: worker(), verifiedAt: '2026-08-12T14:15:00.000Z', sourceDevice: 'Mobile scanner', recordedSerials: ['23251105870', '23254790116', '23251105899'], discrepancyNotes: '' },
      auditHistory: [{ id: 'AUD-BX-615582', action: 'Physical contents verified', timestamp: '2026-08-12T14:15:00.000Z', user: worker(), location: WAREHOUSE, details: '3 recorded devices matched physical contents' }],
      sample: true,
    },
    {
      id: 'BX-615579', location: WAREHOUSE, status: 'Verified', slots: ['23251106102', '23251106103'],
      createdAt: '2026-08-12T12:30:00.000Z', updatedAt: '2026-08-12T14:25:00.000Z', lastUpdatedBy: worker(),
      verification: { verifiedBy: worker(), verifiedAt: '2026-08-12T14:25:00.000Z', sourceDevice: 'Mobile scanner', recordedSerials: ['23251106102', '23251106103'], discrepancyNotes: '' },
      auditHistory: [{ id: 'AUD-BX-615579', action: 'Physical contents verified', timestamp: '2026-08-12T14:25:00.000Z', user: worker(), location: WAREHOUSE, details: '2 new devices matched physical contents' }],
      sample: true,
    },
    {
      id: 'BX-615590', location: 'Warranty Hold', status: 'Open', slots: [], createdAt: '2026-08-12T13:00:00.000Z', updatedAt: '2026-08-12T13:00:00.000Z', lastUpdatedBy: worker(),
      auditHistory: [{ id: 'AUD-BX-615590', action: 'Box created', timestamp: '2026-08-12T13:00:00.000Z', user: worker(), location: 'Warranty Hold' }],
      sample: true,
    },
  ];

  const receivedSnapshot = [{
    boxId: 'BX-614900', verifiedBy: 'Maria Chen', verifiedAt: '2026-08-11T14:00:00.000Z',
    machines: [{ sn: '23240000011', model: 'AirSense 10 AutoSet', dn: 'DN-301', hours: 610, highHours: false, inventoryClass: 'Refurbished' as const }],
  }];

  return {
    version: 4,
    revision: 1,
    machines,
    boxes,
    transfers: [
      { id: 'TR-2026-0812-04', destination: 'Plainview', type: 'Refurbished', requestedUsableQuantity: 3, recipient: 'Freddy Cassinelli', recipientEmail: 'freddy.cassinelli@adapthealth.com', status: 'Draft', boxIds: [], createdDate: '2026-08-12T14:30:00.000Z', sender: worker(), amendments: [], auditHistory: [audit('Transfer draft created', 'Refurbished to Plainview')], sample: true },
      { id: 'TR-2026-0811-02', destination: 'Ronkonkoma', type: 'Refurbished', requestedUsableQuantity: 1, recipient: 'Freddy Cassinelli', recipientEmail: 'freddy.cassinelli@adapthealth.com', status: 'Received', boxIds: ['BX-614900'], createdDate: '2026-08-11T13:30:00.000Z', sentDate: '2026-08-11T14:10:00.000Z', receivedDate: '2026-08-11T16:45:00.000Z', sender: 'Maria Chen', snapshot: receivedSnapshot, emailState: 'Sample historical delivery record', amendments: [], auditHistory: [audit('Transfer received', 'Receipt confirmed at Ronkonkoma', 'Ronkonkoma'), audit('Transfer sent', 'Immutable manifest frozen')], sample: true },
    ],
    cleaningRecords: [
      { id: 'CLN-23251105870', worker: worker(), timestamp: '2026-08-12T13:10:00.000Z', machineSN: '23251105870', checklist: { filtersReplaced: true, tubingProcessed: true, carryCaseCleaned: true, powerSupplyChecked: true, dataDeleted: true }, exceptions: [], notes: 'Normal wear; all accessories present.', sourceDevice: 'Bronx Station 04', previousStatus: 'Cleaning', resultingStatus: 'Ready', runHours: 412, replacementParts: ['Filter'], warrantyDisposition: 'Usable Inventory', sample: true },
    ],
    rmas: [{ id: 'RMA-2026-1042', sn: '23245518802', manufacturer: 'ResMed', defectReported: 'Will not power on', trackingNumber: '1Z992019283712', status: 'In-Repair', createdAt: '2026-08-12T13:40:00.000Z', updatedAt: '2026-08-12T13:40:00.000Z', auditHistory: [{ id: 'AUD-RMA-1042', action: 'RMA created', timestamp: '2026-08-12T13:40:00.000Z', user: worker(), location: 'Warranty Hold', details: 'Will not power on' }], sample: true }],
    patientReplacements: [{ id: 'PWR-2026-031', patientCaseId: 'CASE-NONPHI-031', originalSN: '23240109011', replacementSN: '23251106144', trackingNumber: '1Z992019283811', status: 'Shipped', createdAt: '2026-08-11T15:00:00.000Z' }],
    salesOrders: [],
    activities: [
      { ...activity('Box verification', 'Physical box contents verified', 'BX-615582', { boxId: 'BX-615582' }), id: 'EVT-SEED-1', timestamp: '2026-08-12T14:15:00.000Z', time: '8/12/2026, 2:15 PM' },
      { ...activity('Cleaning', 'Rapid cleaning confirmed', '23251105870', { machineSN: '23251105870' }), id: 'EVT-SEED-2', timestamp: '2026-08-12T13:10:00.000Z', time: '8/12/2026, 1:10 PM' },
      { ...activity('Warranty routing', 'Machine routed to Manufacturer Warranty', '23245518802', { machineSN: '23245518802' }), id: 'EVT-SEED-3', timestamp: '2026-08-12T12:55:00.000Z', time: '8/12/2026, 12:55 PM' },
    ],
    printerJobs: [],
    emailRecords: [],
    locations: [WAREHOUSE, 'Cleaning Station', 'Warranty Hold', 'Plainview', 'Ronkonkoma'],
    boxMembershipEvents: [],
    dailyCleaningReports: [],
    pairingSessions: [],
    users: [
      { id: 'USR-001', name: 'Abdul Diaz', role: 'Warehouse Associate', active: true, warehouseAccess: [WAREHOUSE], sample: true },
      { id: 'USR-002', name: 'Maria Chen', role: 'Warehouse Lead', active: true, warehouseAccess: [WAREHOUSE, 'Plainview', 'Ronkonkoma'], sample: true },
    ],
    models: machines.reduce<DeviceModel[]>((list, item) => list.some((modelItem) => modelItem.model === item.model) ? list : [...list, { id: `MOD-${list.length + 1}`, manufacturer: item.manufacturer, model: item.model, therapyType: item.therapyType, deviceIdentifiers: item.deviceIdentifier ? [item.deviceIdentifier] : [], active: true, sample: true }], []),
    settings: {
      warehouseName: WAREHOUSE,
      stationName: 'Bronx Station 04',
      highHoursThreshold: 1000,
      emailRecipientName: 'Freddy Cassinelli',
      emailRecipient: 'freddy.cassinelli@adapthealth.com',
      digestEnabled: true,
      digestTime: '17:00',
      digestTimezone: 'America/New_York',
      printerName: 'Local ZPL download',
      printerBridgeUrl: '',
      printerMode: 'Local Download',
      appwriteEndpoint: 'https://nyc.cloud.appwrite.io/v1',
      appwriteProjectId: '6a7a00980020099b4244',
      appwriteBucketId: '6a7a01e90023f3e33aa6',
      appwriteDatabaseId: '',
      appwriteCollectionPrefix: 'warehouse_',
      emailProvider: 'Not configured',
      emailSender: '',
      visionEndpoint: '',
      realtimeEndpoint: '',
      browserPrintUrl: 'http://127.0.0.1:9100',
    },
  };
}

function createInitialData(): WarehouseData {
  const defaults = createSeedData();
  return {
    ...defaults,
    revision: 1,
    machines: [],
    boxes: [],
    transfers: [],
    cleaningRecords: [],
    rmas: [],
    patientReplacements: [],
    salesOrders: [],
    activities: [],
    printerJobs: [],
    emailRecords: [],
    boxMembershipEvents: [],
    dailyCleaningReports: [],
    pairingSessions: [],
    users: [],
    models: [],
  };
}

function removeSampleData(data: WarehouseData): WarehouseData {
  const sampleMachines = new Set(data.machines.filter((item) => item.sample).map((item) => item.sn));
  const sampleBoxes = new Set(data.boxes.filter((item) => item.sample).map((item) => item.id));
  const sampleTransfers = new Set(data.transfers.filter((item) => item.sample).map((item) => item.id));
  const retainedMachines = data.machines.filter((item) => !item.sample);
  const retainedMachineIds = new Set(retainedMachines.map((item) => item.sn));
  const retainedCleaning = data.cleaningRecords.filter((item) => !item.sample && retainedMachineIds.has(item.machineSN));
  const retainedCleaningIds = new Set(retainedCleaning.map((item) => item.id));
  const retainedUsers = data.users.filter((item) => !item.sample);
  const selectedWorker = localStorage.getItem('warehouseDemoWorker');
  if (selectedWorker && !retainedUsers.some((item) => item.name === selectedWorker)) localStorage.removeItem('warehouseDemoWorker');

  return {
    ...data,
    machines: retainedMachines,
    boxes: data.boxes.filter((item) => !item.sample).map((item) => ({
      ...item,
      slots: item.slots.filter((sn) => retainedMachineIds.has(sn)),
      items: item.items?.filter((sn) => retainedMachineIds.has(sn)),
    })),
    transfers: data.transfers.filter((item) => !item.sample),
    cleaningRecords: retainedCleaning,
    rmas: data.rmas.filter((item) => !item.sample && retainedMachineIds.has(item.sn)),
    patientReplacements: data.patientReplacements.filter((item) => item.id !== 'PWR-2026-031'),
    salesOrders: data.salesOrders.filter((item) => !sampleMachines.has(item.machineSN)),
    activities: data.activities.filter((item) => (
      !item.id.startsWith('EVT-SEED-')
      && !sampleMachines.has(item.machineSN ?? '')
      && !sampleBoxes.has(item.boxId ?? '')
      && !sampleTransfers.has(item.transferId ?? '')
      && !sampleMachines.has(item.serialOrId)
      && !sampleBoxes.has(item.serialOrId)
      && !sampleTransfers.has(item.serialOrId)
    )),
    printerJobs: data.printerJobs.filter((item) => !sampleMachines.has(item.recordId) && !sampleBoxes.has(item.recordId) && !sampleTransfers.has(item.recordId)),
    emailRecords: data.emailRecords.filter((item) => !sampleBoxes.has(item.relatedRecordId ?? '') && !sampleTransfers.has(item.relatedRecordId ?? '')),
    boxMembershipEvents: data.boxMembershipEvents.filter((item) => !sampleBoxes.has(item.boxId) && !sampleMachines.has(item.machineSN)),
    dailyCleaningReports: data.dailyCleaningReports.filter((item) => item.cleaningRecordIds.some((id) => retainedCleaningIds.has(id))),
    pairingSessions: data.pairingSessions.filter((item) => !item.sample),
    users: retainedUsers,
    models: data.models.filter((item) => !item.sample),
  };
}

function loadData(): WarehouseData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as WarehouseData;
      if (parsed.version === 4) {
        const sanitized = JSON.parse(JSON.stringify(parsed), (key, value) => key === 'patientName' ? undefined : value) as WarehouseData;
        const defaults = createInitialData();
        const mergedSettings = { ...defaults.settings, ...sanitized.settings };
        const configuredCloud = resolveAppwriteConfig(mergedSettings);
        return {
          ...removeSampleData(sanitized),
          revision: sanitized.revision ?? 1,
          transfers: sanitized.transfers.map((item) => ({ ...item, auditHistory: item.auditHistory ?? [audit('Imported transfer history', item.status)] })),
          settings: {
            ...mergedSettings,
            appwriteEndpoint: configuredCloud.endpoint,
            appwriteProjectId: configuredCloud.projectId,
            appwriteBucketId: configuredCloud.bucketId,
          },
        };
      }
    }
  } catch (error) {
    console.warn('Unable to read saved warehouse demo data', error);
  }
  return createInitialData();
}

interface UdiConfirmationState {
  isOpen: boolean;
  sn: string;
  di: string;
  lot?: string;
  model: string;
  manufacturer: string;
  category: string;
  source: string;
  imageUrl?: string;
  originalFdaResponse?: string;
  dn: string;
  hours: number;
  inventoryClass: InventoryClass;
  condition: 'Working' | 'Not Working';
  warrantyReason: string;
}

interface UnknownModelState {
  isOpen: boolean;
  sn: string;
  gtin?: string;
  ref?: string;
  mfgDate?: string;
}

interface PrintModalState {
  isOpen: boolean;
  recordType: 'machine' | 'box' | 'transfer';
  recordId: string;
}

interface WarehouseContextValue extends WarehouseData {
  currentView: ViewId;
  setCurrentView: (view: ViewId) => void;
  selectedSN: string;
  setSelectedSN: (sn: string) => void;
  selectedBoxId: string;
  setSelectedBoxId: (id: string) => void;
  selectedTransferId: string;
  setSelectedTransferId: (id: string) => void;
  shiftGoal: number;
  shiftCount: number;
  toasts: Toast[];
  addToast: (title: string, message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
  cloudSync: {
    status: 'Connecting' | 'Syncing' | 'Synced' | 'Offline' | 'Error';
    identity: CloudIdentity | null;
    endpoint: string;
    bucketId: string;
    lastSyncedAt?: string;
    error?: string;
  };
  signInCloud: (email: string, password: string) => Promise<boolean>;
  signOutCloud: () => Promise<void>;
  retryCloud: () => void;
  resetData: () => void;
  scanCode: (code: string) => Promise<void>;
  createMachineIntake: (input: Partial<Machine> & Pick<Machine, 'sn' | 'model'>) => void;
  updateMachineHours: (sn: string, hours: number) => void;
  updateComponentStatus: (sn: string, key: keyof Machine['components'], value: Machine['components'][keyof Machine['components']]) => void;
  qcValidateMachine: (sn: string) => void;
  createBox: (location?: string) => string;
  addMachineToBox: (sn: string, boxId: string) => boolean;
  removeMachineFromBox: (sn: string, boxId: string) => void;
  verifyBox: (boxId: string, discrepancyNotes?: string) => void;
  verifyBoxForTransfer: (boxId: string, transferId: string, discrepancyNotes?: string) => void;
  createTransfer: (destination: string, type: InventoryClass, requested: number) => string;
  addBoxToTransfer: (transferId: string, boxId: string) => boolean;
  removeBoxFromTransfer: (transferId: string, boxId: string) => void;
  confirmTransfer: (transferId: string) => boolean;
  setTransferAwaitingReceipt: (transferId: string) => void;
  confirmReceipt: (transferId: string) => void;
  createAmendment: (transferId: string, notes: string) => void;
  createRMA: (input: Pick<RMA, 'sn' | 'manufacturer' | 'defectReported' | 'trackingNumber' | 'status'>) => void;
  createPatientReplacement: (input: Pick<PatientReplacement, 'patientCaseId' | 'originalSN' | 'replacementSN' | 'trackingNumber' | 'status'>) => void;
  updateRMAStatus: (id: string, status: string, notes: string) => void;
  confirmCleaning: (sn: string, checklist: CleaningChecklist, notes: string, runHours?: number, replacementParts?: string[]) => void;
  sendDailyDigest: () => void;
  attemptEmailDelivery: (emailId: string) => void;
  openPrintModal: (recordType: PrintModalState['recordType'] | 'test', recordId?: string) => void;
  closePrintModal: () => void;
  printModal: PrintModalState;
  queuePrintJob: (recordType: PrintModalState['recordType'], recordId: string) => void;
  printPreferences: PrintPreferences;
  updatePrintPreferences: (next: Partial<PrintPreferences>) => void;
  updateSettings: (next: Partial<WarehouseSettings>) => void;
  addLocation: (name: string) => boolean;
  removeLocation: (name: string) => boolean;
  addUser: (user: Pick<WarehouseUser, 'name' | 'role'>) => boolean;
  setActiveWorker: (name: string) => void;
  setUserActive: (id: string, active: boolean) => void;
  addModel: (model: Pick<DeviceModel, 'manufacturer' | 'model' | 'therapyType'> & { deviceIdentifier?: string }) => boolean;
  setModelActive: (id: string, active: boolean) => void;
  startPairing: () => string;
  findPairing: (code: string) => Promise<string | null>;
  connectPairing: (code: string) => Promise<boolean>;
  setPairingStatus: (id: string, status: 'Connected' | 'Paused' | 'Ended') => void;
  recordPairingScan: (sessionId: string, code: string, mode: 'Machine' | 'Box' | 'Transfer', idempotencyKey?: string) => Promise<void>;
  updatePrinterJobStatus: (jobId: string, status: 'Printing' | 'Printed' | 'Error', error?: string) => void;
  emailBoxLabel: (boxId: string) => void;
  recordLabelAction: (recordType: PrintModalState['recordType'], recordId: string, action: string) => void;
  udiConfirmation: UdiConfirmationState;
  setUdiConfirmation: React.Dispatch<React.SetStateAction<UdiConfirmationState>>;
  confirmUdiMachine: () => void;
  unknownModelModal: UnknownModelState;
  setUnknownModelModal: React.Dispatch<React.SetStateAction<UnknownModelState>>;
  closeUnknownModelModal: () => void;
}

const WarehouseContext = createContext<WarehouseContextValue | null>(null);

export const WarehouseProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [data, rawSetData] = useState<WarehouseData>(loadData);
  const setData = useCallback((update: React.SetStateAction<WarehouseData>) => {
    rawSetData((current) => {
      const next = typeof update === 'function' ? update(current) : update;
      return { ...next, revision: Math.max(current.revision ?? 0, next.revision ?? 0) + 1 };
    });
  }, []);
  const [currentView, setCurrentView] = useState<ViewId>('dashboard');
  const [selectedSN, setSelectedSN] = useState(data.machines[0]?.sn ?? '');
  const [selectedBoxId, setSelectedBoxId] = useState(data.boxes[0]?.id ?? '');
  const [selectedTransferId, setSelectedTransferId] = useState(data.transfers[0]?.id ?? '');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [printPreferences, setPrintPreferences] = useState<PrintPreferences>(() => {
    try {
      return JSON.parse(localStorage.getItem('adapthealth-print-preferences') ?? '') as PrintPreferences;
    } catch {
      return DEFAULT_PRINT_PREFERENCES;
    }
  });
  const [printModal, setPrintModal] = useState<PrintModalState>({ isOpen: false, recordType: 'machine', recordId: '' });
  const [udiConfirmation, setUdiConfirmation] = useState<UdiConfirmationState>({ isOpen: false, sn: '', di: '', model: '', manufacturer: '', category: '', source: '', dn: '', hours: 0, inventoryClass: 'Refurbished', condition: 'Working', warrantyReason: '' });
  const [unknownModelModal, setUnknownModelModal] = useState<UnknownModelState>({ isOpen: false, sn: '' });
  const channelRef = useRef<BroadcastChannel | null>(null);
  const suppressBroadcast = useRef(false);
  const digestRunDate = useRef('');
  const dataRef = useRef(data);
  dataRef.current = data;
  const cloudRef = useRef<AppwriteWarehouseCloud | null>(null);
  const cloudIdentityRef = useRef<CloudIdentity | null>(null);
  const cloudReadyRef = useRef(false);
  const cloudLatestFileRef = useRef('');
  const cloudLatestSavedAtRef = useRef('');
  const cloudLastRevisionRef = useRef(-1);
  const cloudWriteTimerRef = useRef<number | null>(null);
  const [cloudGeneration, setCloudGeneration] = useState(0);
  const cloudConfig = resolveAppwriteConfig(data.settings);
  const cloudConfigKey = `${cloudConfig.endpoint}|${cloudConfig.projectId}|${cloudConfig.bucketId}`;
  const [cloudSync, setCloudSync] = useState<WarehouseContextValue['cloudSync']>({
    status: 'Connecting',
    identity: null,
    endpoint: cloudConfig.endpoint,
    bucketId: cloudConfig.bucketId,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (suppressBroadcast.current) {
      suppressBroadcast.current = false;
    } else {
      try {
        channelRef.current?.postMessage({ type: 'WAREHOUSE_STATE', data });
      } catch (error) {
        console.warn('Warehouse tab synchronization is unavailable:', error);
        channelRef.current = null;
      }
    }
  }, [data]);

  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => Promise<void>) | undefined;
    cloudReadyRef.current = false;
    cloudLatestFileRef.current = '';
    cloudLatestSavedAtRef.current = '';
    cloudLastRevisionRef.current = -1;
    const cloud = new AppwriteWarehouseCloud(cloudConfig);
    cloudRef.current = cloud;
    setCloudSync({ status: 'Connecting', identity: null, endpoint: cloudConfig.endpoint, bucketId: cloudConfig.bucketId });

    const pullLatest = async () => {
      const snapshot = await cloud.loadLatest();
      if (!snapshot || snapshot.fileId === cloudLatestFileRef.current || snapshot.savedAt <= cloudLatestSavedAtRef.current) return;
      cloudLatestFileRef.current = snapshot.fileId;
      cloudLatestSavedAtRef.current = snapshot.savedAt;
      cloudLastRevisionRef.current = snapshot.data.revision ?? 0;
      const defaults = createInitialData();
      const mergedSettings = { ...defaults.settings, ...snapshot.data.settings };
      const configuredCloud = resolveAppwriteConfig(mergedSettings);
      const remote = removeSampleData({
        ...snapshot.data,
        settings: { ...mergedSettings, appwriteEndpoint: configuredCloud.endpoint, appwriteProjectId: configuredCloud.projectId, appwriteBucketId: configuredCloud.bucketId },
      });
      suppressBroadcast.current = true;
      rawSetData(remote);
      setCloudSync((current) => ({ ...current, status: 'Synced', lastSyncedAt: snapshot.savedAt, error: undefined }));
    };

    const connect = async () => {
      try {
        const identity = await cloud.ensureSession();
        if (disposed) return;
        cloudIdentityRef.current = identity;
        setCloudSync((current) => ({ ...current, identity }));
        const snapshot = await cloud.loadLatest();
        if (disposed) return;
        if (snapshot) {
          cloudLatestFileRef.current = snapshot.fileId;
          cloudLatestSavedAtRef.current = snapshot.savedAt;
          cloudLastRevisionRef.current = snapshot.data.revision ?? 0;
          const defaults = createInitialData();
          suppressBroadcast.current = true;
          const mergedSettings = { ...defaults.settings, ...snapshot.data.settings };
          const configuredCloud = resolveAppwriteConfig(mergedSettings);
          rawSetData(removeSampleData({
            ...snapshot.data,
            settings: { ...mergedSettings, appwriteEndpoint: configuredCloud.endpoint, appwriteProjectId: configuredCloud.projectId, appwriteBucketId: configuredCloud.bucketId },
          }));
        } else {
          const saved = await cloud.save(dataRef.current, identity.id);
          if (disposed) return;
          cloudLatestFileRef.current = saved.fileId;
          cloudLatestSavedAtRef.current = saved.savedAt;
          cloudLastRevisionRef.current = saved.data.revision ?? 0;
        }
        const subscription = await cloud.subscribe(() => { void pullLatest().catch((error: unknown) => {
          setCloudSync((current) => ({ ...current, status: 'Error', error: error instanceof Error ? error.message : String(error) }));
        }); });
        unsubscribe = () => subscription.unsubscribe();
        if (disposed) {
          await subscription.unsubscribe();
          return;
        }
        cloudReadyRef.current = true;
        setCloudSync((current) => ({
          ...current,
          status: 'Synced',
          lastSyncedAt: cloudLatestSavedAtRef.current || new Date().toISOString(),
          error: undefined,
        }));
      } catch (error) {
        if (disposed) return;
        cloudReadyRef.current = false;
        setCloudSync((current) => ({
          ...current,
          status: navigator.onLine ? 'Error' : 'Offline',
          error: error instanceof Error ? error.message : String(error),
        }));
      }
    };
    void connect();

    return () => {
      disposed = true;
      cloudReadyRef.current = false;
      if (cloudWriteTimerRef.current !== null) window.clearTimeout(cloudWriteTimerRef.current);
      void unsubscribe?.();
      void cloud.disconnect();
      if (cloudRef.current === cloud) cloudRef.current = null;
    };
  // The resolved values are intentionally represented by one stable primitive.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloudConfigKey, cloudGeneration]);

  useEffect(() => {
    if (!cloudReadyRef.current || !cloudRef.current || !cloudIdentityRef.current) return;
    if ((data.revision ?? 0) <= cloudLastRevisionRef.current) return;
    if (cloudWriteTimerRef.current !== null) window.clearTimeout(cloudWriteTimerRef.current);
    cloudWriteTimerRef.current = window.setTimeout(() => {
      const cloud = cloudRef.current;
      const identity = cloudIdentityRef.current;
      if (!cloud || !identity || !cloudReadyRef.current) return;
      const next = dataRef.current;
      setCloudSync((current) => ({ ...current, status: 'Syncing', error: undefined }));
      void cloud.save(next, identity.id).then((saved) => {
        cloudLatestFileRef.current = saved.fileId;
        cloudLatestSavedAtRef.current = saved.savedAt;
        cloudLastRevisionRef.current = saved.data.revision ?? 0;
        setCloudSync((current) => ({ ...current, status: 'Synced', lastSyncedAt: saved.savedAt, error: undefined }));
      }).catch((error: unknown) => {
        setCloudSync((current) => ({
          ...current,
          status: navigator.onLine ? 'Error' : 'Offline',
          error: error instanceof Error ? error.message : String(error),
        }));
      });
    }, 700);
    return () => {
      if (cloudWriteTimerRef.current !== null) window.clearTimeout(cloudWriteTimerRef.current);
    };
  }, [data]);

  useEffect(() => {
    localStorage.setItem('adapthealth-print-preferences', JSON.stringify(printPreferences));
  }, [printPreferences]);

  useEffect(() => {
    if (!('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel('adapthealth-warehouse-demo');
    channelRef.current = channel;
    channel.onmessage = (event: MessageEvent<{ type: string; data: WarehouseData }>) => {
      if (event.data?.type === 'WAREHOUSE_STATE') {
        rawSetData((current) => {
          if ((event.data.data.revision ?? 0) <= (current.revision ?? 0)) return current;
          suppressBroadcast.current = true;
          return removeSampleData(event.data.data);
        });
      }
    };
    return () => {
      channel.close();
      if (channelRef.current === channel) channelRef.current = null;
    };
  }, []);

  useEffect(() => {
    const expirePairingCodes = () => {
      const expired = data.pairingSessions.filter((item) => item.status === 'Waiting' && new Date(item.expiresAt).getTime() <= Date.now());
      if (!expired.length) return;
      const ids = new Set(expired.map((item) => item.id));
      setData((current) => ({ ...current, pairingSessions: current.pairingSessions.map((item) => ids.has(item.id) ? { ...item, status: 'Expired' } : item), activities: expired.reduce((events, item) => events.some((event) => event.serialOrId === item.id && event.event === 'Unused pairing code expired') ? events : [activity('Pairing session', 'Unused pairing code expired', item.id), ...events], current.activities) }));
    };
    expirePairingCodes();
    const timer = window.setInterval(expirePairingCodes, 10000);
    return () => window.clearInterval(timer);
  }, [data.pairingSessions]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const next = JSON.parse(event.newValue) as WarehouseData;
        if (next.version === 4) rawSetData((current) => {
          if ((next.revision ?? 0) <= (current.revision ?? 0)) return current;
          suppressBroadcast.current = true;
          return removeSampleData(next);
        });
      } catch {
        // Ignore incomplete writes from unrelated browser tools.
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (!data.pairingSessions.length) return;
    let disposed = false;
    const synchronizeRelay = async () => {
      try {
        const ids = data.pairingSessions.filter((item) => ['Waiting', 'Connected', 'Paused'].includes(item.status)).map((item) => item.id);
        if (!ids.length) return;
        const responses = await Promise.all(ids.map((id) => fetch(`/api/pairing/sessions/${encodeURIComponent(id)}`)));
        const relaySessions = await Promise.all(responses.filter((response) => response.ok).map((response) => response.json() as Promise<PairingSession>));
        if (disposed || !relaySessions.length) return;
        const relayById = new Map(relaySessions.map((item) => [item.id, item]));
        rawSetData((current) => {
          let changed = false;
          const pairingSessions = current.pairingSessions.map((item) => {
            const relay = relayById.get(item.id);
            if (!relay) return item;
            const remoteScans = relay.scans ?? [];
            const localOnly = (item.scans ?? []).filter((local) => !remoteScans.some((remote) => remote.id === local.id || remote.idempotencyKey === local.idempotencyKey));
            const scans = [...remoteScans, ...localOnly];
            const merged = { ...relay, scans };
            if (JSON.stringify(merged) === JSON.stringify(item)) return item;
            changed = true;
            return merged;
          });
          return changed ? { ...current, revision: current.revision + 1, pairingSessions } : current;
        });
      } catch {
        // The same-browser BroadcastChannel/localStorage substitute remains available offline.
      }
    };
    void synchronizeRelay();
    const timer = window.setInterval(() => void synchronizeRelay(), 1200);
    return () => { disposed = true; window.clearInterval(timer); };
  }, [data.pairingSessions]);

  const addToast = (title: string, message: string, type: Toast['type'] = 'info') => {
    const toast = { id: uid('TOAST'), title, message, type };
    setToasts((current) => [...current, toast]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== toast.id)), 4500);
  };

  const removeToast = (id: string) => setToasts((current) => current.filter((item) => item.id !== id));

  const createMachineIntake: WarehouseContextValue['createMachineIntake'] = (input) => {
    const serial = input.sn.trim();
    if (!serial) return;
    let duplicate = false;
    setData((current) => {
      const existing = current.machines.find((item) => item.sn === serial);
      if (existing) {
        duplicate = true;
        return current;
      }
      const warrantyRequired = input.condition === 'Not Working' || input.operationalRoute === 'Manufacturer Warranty';
      const source = input.identificationSource ?? 'Manual';
      const created = machine({ ...input, sn: serial, dn: input.dn ?? '', sample: false, operationalRoute: warrantyRequired ? 'Manufacturer Warranty' : (input.operationalRoute ?? 'Usable Inventory'), warrantyType: warrantyRequired ? 'Manufacturer Repair/RMA' : (input.warrantyType ?? 'None'), status: warrantyRequired ? 'Warranty' : input.inventoryClass === 'New' ? 'Ready' : 'Cleaning', cleaningStatus: input.inventoryClass === 'New' ? 'Not Required' : 'Pending', qcStatus: 'Pending', qcValidated: false, createdAt: now(), updatedAt: now(), auditHistory: [audit('Machine intake', `${source} identification confirmed`), audit(source === 'FDA UDI' ? 'UDI identification' : 'Manual identification', `${input.deviceIdentifier ?? ''} ${input.model}`.trim())] });
      return { ...current, machines: [created, ...current.machines], activities: [activity('Machine intake', 'Machine intake record created', serial, { machineSN: serial }), activity('Identification', `${source} identification confirmed`, serial, { machineSN: serial }, input.model), ...current.activities] };
    });
    setSelectedSN(serial);
    setCurrentView('machines');
    addToast(duplicate ? 'Stored record opened' : 'Machine saved', duplicate ? `${serial} already exists; no duplicate was created.` : `${serial} was added to local inventory.`, duplicate ? 'info' : 'success');
  };

  const scanCode = async (code: string) => {
    const raw = code.trim();
    if (!raw) return;
    const scannedBox = data.boxes.find((item) => item.id.toLowerCase() === raw.toLowerCase());
    if (scannedBox) {
      setSelectedBoxId(scannedBox.id);
      setCurrentView('boxes');
      setData((current) => ({ ...current, activities: [activity('Machine/box scan', 'Box QR scanned', scannedBox.id, { boxId: scannedBox.id }), ...current.activities] }));
      addToast('Box opened', `${scannedBox.id} live contents loaded from canonical records.`, 'success');
      return;
    }
    const parsed = parseGS1(raw);
    const serial = parsed?.serialNumber?.trim() ?? '';
    const existing = data.machines.find((item) => item.sn === serial || item.sn === raw || item.dn.toLowerCase() === raw.toLowerCase() || item.deviceIdentifier === raw.replace(/\D/g, ''));
    if (!parsed?.deviceIdentifier) {
      if (existing) {
        setSelectedSN(existing.sn);
        setCurrentView('machines');
        setData((current) => ({ ...current, machines: current.machines.map((item) => item.sn === existing.sn ? { ...item, auditHistory: [audit('Scan', `Stored record opened from ${raw}`), ...item.auditHistory] } : item), activities: [activity('Machine scan', 'Stored machine record opened', existing.sn, { machineSN: existing.sn }, raw), ...current.activities] }));
        addToast('Stored record opened', `Serial ${existing.sn} matched an existing machine.`, 'info');
      } else {
        setUnknownModelModal({ isOpen: true, sn: serial });
        setData((current) => ({ ...current, activities: [activity('Rejected scan', 'Wrong or irrelevant barcode rejected', serial || 'No valid serial', {}, raw), ...current.activities] }));
        addToast('Wrong barcode scanned', serial ? `This code does not contain a Device ID. Serial ${serial} was retained.` : 'This is not a valid machine, box, or transfer code. Scan the right DataMatrix containing Device ID and Serial.', 'warning');
      }
      return;
    }
    if (!serial) {
      setUnknownModelModal({ isOpen: true, sn: '', gtin: parsed.deviceIdentifier });
      addToast('Serial required', 'The Device ID was retained, but the barcode did not contain AI (21).', 'warning');
      return;
    }
    if (existing) {
      setSelectedSN(existing.sn);
      setCurrentView('machines');
      setData((current) => ({ ...current, machines: current.machines.map((item) => item.sn === existing.sn ? { ...item, auditHistory: [audit('Scan', `UDI scan matched stored record; DI ${parsed.deviceIdentifier}`), ...item.auditHistory] } : item), activities: [activity('Machine scan', 'UDI scan opened stored machine', existing.sn, { machineSN: existing.sn }, parsed.deviceIdentifier), ...current.activities] }));
      addToast('Stored record opened', `${existing.model} was found by serial.`, 'info');
      return;
    }

    // A previously confirmed device identifier is a safe local catalog match. It
    // identifies the model only; the newly scanned serial still gets its own
    // intake confirmation and DN. This also keeps intake usable when AccessGUDID
    // is unavailable in the local demo.
    const catalogMatch = data.machines.find((item) => item.deviceIdentifier === parsed.deviceIdentifier && item.model && item.manufacturer);
    if (catalogMatch) {
      setUdiConfirmation({ isOpen: true, sn: serial, di: parsed.deviceIdentifier, lot: parsed.lotNumber, model: catalogMatch.model, manufacturer: catalogMatch.manufacturer, category: catalogMatch.category, source: 'Confirmed local device catalog', imageUrl: catalogMatch.imageUrl, dn: '', hours: 0, inventoryClass: 'Refurbished', condition: 'Working', warrantyReason: '' });
      return;
    }

    const result = lookupPapMachine(raw);
    if (result.status === 'EXACT' && result.model) {
      const cache = JSON.parse(localStorage.getItem(DEVICE_CACHE_KEY) ?? '{}') as Record<string, { model: string; manufacturer: string }>;
      cache[parsed.deviceIdentifier] = { model: result.model.model, manufacturer: result.model.manufacturer };
      localStorage.setItem(DEVICE_CACHE_KEY, JSON.stringify(cache));
      setUdiConfirmation({ isOpen: true, sn: serial, di: parsed.deviceIdentifier, lot: parsed.lotNumber, model: result.model.model, manufacturer: result.model.manufacturer, category: result.model.therapyClass, source: 'FDA UDI', imageUrl: result.model.referenceImage, dn: '', hours: 0, inventoryClass: 'Refurbished', condition: 'Working', warrantyReason: '' });
      return;
    }

    try {
      const cache = JSON.parse(localStorage.getItem(DEVICE_CACHE_KEY) ?? '{}') as Record<string, { model: string; manufacturer: string }>;
      const cached = cache[parsed.deviceIdentifier];
      if (cached) {
        setUdiConfirmation({ isOpen: true, sn: serial, di: parsed.deviceIdentifier, lot: parsed.lotNumber, model: cached.model, manufacturer: cached.manufacturer, category: 'PAP', source: 'FDA UDI (cached)', dn: '', hours: 0, inventoryClass: 'Refurbished', condition: 'Working', warrantyReason: '' });
        return;
      }
      const response = await fetch(`/api/gudid?di=${encodeURIComponent(parsed.deviceIdentifier)}`);
      if (response.ok) {
        const payload = await response.json() as Record<string, any>;
        const device = payload.gudid?.device ?? payload.device ?? payload;
        const brandName = String(device.brandName || '').trim();
        const versionModel = String(device.versionModelNumber || '').trim();
        const configured = data.models.find((item) => item.deviceIdentifiers.includes(parsed.deviceIdentifier!) || [brandName, versionModel].some((value) => value.toLowerCase().includes(item.model.toLowerCase())));
        const modelName = configured?.model || brandName || versionModel;
        const manufacturer = configured?.manufacturer || String(device.companyName || device.manufacturer || 'Unknown manufacturer').trim();
        if (modelName) {
          cache[parsed.deviceIdentifier] = { model: modelName, manufacturer };
          localStorage.setItem(DEVICE_CACHE_KEY, JSON.stringify(cache));
          setUdiConfirmation({ isOpen: true, sn: serial, di: parsed.deviceIdentifier, lot: parsed.lotNumber, model: modelName, manufacturer, category: configured?.therapyType || 'PAP', source: 'FDA UDI', originalFdaResponse: JSON.stringify(payload), dn: '', hours: 0, inventoryClass: 'Refurbished', condition: 'Working', warrantyReason: '' });
          return;
        }
      }
    } catch (error) {
      console.warn('AccessGUDID lookup unavailable; manual confirmation remains available.', error);
    }
    setUnknownModelModal({ isOpen: true, sn: serial, gtin: parsed.deviceIdentifier });
    addToast('Device ID not cached', 'Select the exact model manually; the application will not guess from serial.', 'warning');
  };

  useEffect(() => {
    const resendPendingScans = () => {
      const pending = data.pairingSessions.flatMap((session) => session.scans.filter((item) => item.status === 'Pending').map((item) => ({ ...item, sessionId: session.id })));
      if (!pending.length) return;
      setData((current) => ({
        ...current,
        pairingSessions: current.pairingSessions.map((session) => ({ ...session, scans: session.scans.map((item) => item.status === 'Pending' ? { ...item, status: 'Accepted', message: 'Resent after connection restored' } : item) })),
        activities: pending.reduce((events, item) => [activity('Pairing scan', 'Queued scan resent after reconnection', item.code, {}, `${item.mode}; ${item.idempotencyKey}`), ...events], current.activities),
      }));
      pending.filter((item) => item.mode === 'Machine').forEach((item) => { void scanCode(item.code); });
    };
    window.addEventListener('online', resendPendingScans);
    const retryTimer = window.setInterval(() => { if (navigator.onLine) resendPendingScans(); }, 1000);
    return () => { window.removeEventListener('online', resendPendingScans); window.clearInterval(retryTimer); };
  }, [data.pairingSessions]);

  const confirmUdiMachine = () => {
    if (!udiConfirmation.dn.trim()) { addToast('DN required', 'Enter or scan the separate DN device number before saving intake.', 'danger'); return; }
    if (udiConfirmation.condition === 'Not Working' && !udiConfirmation.warrantyReason) { addToast('Warranty reason required', 'Select the documented manufacturer warranty reason.', 'danger'); return; }
    createMachineIntake({ sn: udiConfirmation.sn, dn: udiConfirmation.dn, model: udiConfirmation.model, manufacturer: udiConfirmation.manufacturer, category: udiConfirmation.category, deviceIdentifier: udiConfirmation.di, gtin: udiConfirmation.di, lotNumber: udiConfirmation.lot ?? '', identificationSource: 'FDA UDI', inventoryClass: udiConfirmation.inventoryClass, condition: udiConfirmation.condition, operatingHours: udiConfirmation.hours, warrantyReason: udiConfirmation.warrantyReason, operationalRoute: udiConfirmation.condition === 'Not Working' ? 'Manufacturer Warranty' : 'Usable Inventory', imageUrl: udiConfirmation.imageUrl, originalFdaResponse: udiConfirmation.originalFdaResponse });
    setUdiConfirmation((current) => ({ ...current, isOpen: false }));
  };

  const updateMachineHours = (sn: string, hours: number) => {
    setData((current) => ({ ...current, machines: current.machines.map((item) => item.sn === sn ? { ...item, operatingHours: Math.max(0, hours), updatedAt: now(), auditHistory: [audit('Run hours updated', `${item.operatingHours} → ${Math.max(0, hours)}`), ...item.auditHistory] } : item), activities: [activity('Machine correction', 'Run hours updated', sn, { machineSN: sn }, `${hours} hours`), ...current.activities] }));
  };

  const updateComponentStatus: WarehouseContextValue['updateComponentStatus'] = (sn, key, value) => {
    setData((current) => ({ ...current, machines: current.machines.map((item) => item.sn === sn ? { ...item, components: { ...item.components, [key]: value }, updatedAt: now(), auditHistory: [audit('Component status changed', `${String(key)}: ${item.components[key]} → ${value}`), ...item.auditHistory] } : item), activities: [activity('Machine status', 'Component processing status changed', sn, { machineSN: sn }, `${String(key)} → ${value}`), ...current.activities] }));
  };

  const qcValidateMachine = (sn: string) => {
    const selected = data.machines.find((item) => item.sn === sn);
    if (!selected || selected.qcValidated) { addToast('QC already passed', `${sn} already has a passed QC validation.`, 'info'); return; }
    setData((current) => ({ ...current, machines: current.machines.map((item) => item.sn === sn ? { ...item, qcValidated: true, qcStatus: 'Passed', status: item.operationalRoute === 'Usable Inventory' ? 'Ready' : item.status, updatedAt: now(), auditHistory: [audit('QC status changed', 'Pending → Passed'), ...item.auditHistory] } : item), activities: [{ ...activity('Machine status', 'QC validation passed', sn, { machineSN: sn }), previousValue: selected.qcStatus, newValue: 'Passed' }, ...current.activities] }));
  };

  const createBox = (location = WAREHOUSE) => {
    const id = `BX-${Math.floor(100000 + Math.random() * 900000)}`;
    const timestamp = now();
    const created: Box = { id, location, status: 'Open', slots: [], createdAt: timestamp, updatedAt: timestamp, lastUpdatedBy: worker(), auditHistory: [audit('Box created', '', location)], sample: false };
    setData((current) => ({ ...current, boxes: [created, ...current.boxes], activities: [activity('Box creation', 'Box record created', id, { boxId: id }), ...current.activities] }));
    setSelectedBoxId(id);
    addToast('Box created', `${id} is ready to receive devices.`, 'success');
    return id;
  };

  const addMachineToBox = (sn: string, boxId: string) => {
    const target = data.boxes.find((item) => item.id === boxId);
    const selected = data.machines.find((item) => item.sn === sn);
    if (!target || !selected) {
      addToast('Unable to add device', 'The machine or box record was not found.', 'danger');
      return false;
    }
    if (selected.boxId && selected.boxId !== boxId) {
      addToast('Device already boxed', `${sn} belongs to ${selected.boxId}. Remove it there first.`, 'danger');
      return false;
    }
    if (target.slots.includes(sn)) {
      addToast('Duplicate scan', `${sn} is already recorded in ${boxId}.`, 'warning');
      return false;
    }
    const timestamp = now();
    setData((current) => ({
      ...current,
      machines: current.machines.map((item) => item.sn === sn ? { ...item, boxId, status: 'Boxed', updatedAt: timestamp, auditHistory: [audit('Added to box', boxId), ...item.auditHistory] } : item),
      boxes: current.boxes.map((item) => item.id === boxId ? { ...item, slots: [...item.slots, sn], status: 'Open', verification: undefined, updatedAt: timestamp, lastUpdatedBy: worker(), auditHistory: [audit('Device added', sn, item.location), ...item.auditHistory] } : item),
      activities: [activity('Box membership', 'Device added to box', sn, { machineSN: sn, boxId }, boxId), ...current.activities],
      boxMembershipEvents: [{ id: uid('MEM'), boxId, machineSN: sn, action: 'Added', worker: worker(), timestamp, sourceDevice: sourceDevice() }, ...current.boxMembershipEvents],
    }));
    addToast('Device added', `${sn} was recorded in ${boxId}; verification was reset.`, 'success');
    return true;
  };

  const removeMachineFromBox = (sn: string, boxId: string) => {
    const timestamp = now();
    setData((current) => ({
      ...current,
      machines: current.machines.map((item) => item.sn === sn && item.boxId === boxId ? { ...item, boxId: undefined, status: item.operationalRoute === 'Usable Inventory' ? 'Ready' : 'Warranty', updatedAt: timestamp, auditHistory: [audit('Removed from box', boxId), ...item.auditHistory] } : item),
      boxes: current.boxes.map((item) => item.id === boxId ? { ...item, slots: item.slots.filter((value) => value !== sn), status: 'Open', verification: undefined, updatedAt: timestamp, lastUpdatedBy: worker(), auditHistory: [audit('Device removed', sn, item.location), ...item.auditHistory] } : item),
      activities: [activity('Box membership', 'Device removed from box', sn, { machineSN: sn, boxId }), ...current.activities],
      boxMembershipEvents: [{ id: uid('MEM'), boxId, machineSN: sn, action: 'Removed', worker: worker(), timestamp, sourceDevice: sourceDevice() }, ...current.boxMembershipEvents],
    }));
    addToast('Device removed', `${sn} was removed and the box must be reverified.`, 'info');
  };

  const verifyBox = (boxId: string, discrepancyNotes = '') => {
    setData((current) => ({ ...current, boxes: current.boxes.map((item) => item.id === boxId ? { ...item, status: 'Verified', verification: { verifiedBy: worker(), verifiedAt: now(), sourceDevice: sourceDevice(), recordedSerials: [...item.slots], discrepancyNotes }, updatedAt: now(), lastUpdatedBy: worker(), auditHistory: [audit('Physical contents verified', `${item.slots.length} devices. ${discrepancyNotes}`, item.location), ...item.auditHistory] } : item), activities: [activity('Box verification', 'Physical box contents verified', boxId, { boxId }, discrepancyNotes), ...current.activities] }));
    addToast('Box verified', `${boxId} physical contents were recorded.`, 'success');
  };

  const verifyBoxForTransfer = (boxId: string, transferId: string, discrepancyNotes = '') => {
    const transfer = data.transfers.find((item) => item.id === transferId && item.status === 'Draft');
    if (!transfer) { addToast('Draft unavailable', 'Select an active Draft transfer before verification.', 'danger'); return; }
    setData((current) => ({ ...current, boxes: current.boxes.map((item) => item.id === boxId ? { ...item, status: 'Verified', verification: { verifiedBy: worker(), verifiedAt: now(), sourceDevice: sourceDevice(), recordedSerials: [...item.slots], discrepancyNotes, transferId }, updatedAt: now(), lastUpdatedBy: worker(), auditHistory: [audit('Physical contents verified for transfer', `${transferId}; ${item.slots.length} devices. ${discrepancyNotes}`, item.location), ...item.auditHistory] } : item), activities: [activity('Box verification', 'Physical box contents verified for transfer session', boxId, { boxId, transferId }, discrepancyNotes), ...current.activities] }));
    addToast('Transfer verification stored', `${boxId} is verified for ${transferId}.`, 'success');
  };

  const createTransfer = (destination: string, type: InventoryClass, requested: number) => {
    const id = `TR-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${String(data.transfers.length + 1).padStart(2, '0')}`;
    const transfer: CourierTransfer = { id, destination, type, requestedUsableQuantity: Math.max(1, requested), recipient: data.settings.emailRecipientName, recipientEmail: data.settings.emailRecipient, status: 'Draft', boxIds: [], createdDate: now(), sender: worker(), amendments: [], auditHistory: [audit('Transfer draft created', `${type} to ${destination}; ${Math.max(1, requested)} usable requested`)], sample: false };
    setData((current) => ({ ...current, transfers: [transfer, ...current.transfers], activities: [activity('Transfer', 'Draft transfer created', id, { transferId: id }, `${type} to ${destination}`), ...current.activities] }));
    addToast('Draft created', `${id} is ready for verified boxes.`, 'success');
    return id;
  };

  const addBoxToTransfer = (transferId: string, boxId: string) => {
    const transfer = data.transfers.find((item) => item.id === transferId);
    const box = data.boxes.find((item) => item.id === boxId);
    if (!transfer || transfer.status !== 'Draft' || !box) return false;
    if (transfer.boxIds.includes(boxId)) {
      addToast('Duplicate box', `${boxId} is already in this transfer.`, 'warning');
      return false;
    }
    const activeElsewhere = data.transfers.some((item) => item.id !== transferId && ['Draft', 'Sent', 'Awaiting Receipt'].includes(item.status) && item.boxIds.includes(boxId));
    if (activeElsewhere) {
      addToast('Box unavailable', `${boxId} is assigned to another active transfer.`, 'danger');
      return false;
    }
    if (!box.verification || box.verification.transferId !== transferId || box.verification.recordedSerials.join('|') !== box.slots.join('|')) {
      addToast('Transfer-session verification required', `Physically verify ${boxId} specifically for ${transferId} after its latest membership change.`, 'warning');
      return false;
    }
    const boxMachines = box.slots.map((sn) => data.machines.find((item) => item.sn === sn)).filter((item): item is Machine => Boolean(item));
    if (boxMachines.some((item) => item.operationalRoute === 'Manufacturer Warranty')) {
      addToast('Warranty unit found', 'Remove warranty machines and physically reverify the box before transfer.', 'danger');
      return false;
    }
    if (boxMachines.some((item) => !item.dn)) {
      addToast('Missing DN', 'Every machine requires a DN before transfer.', 'danger');
      return false;
    }
    if (boxMachines.some((item) => item.inventoryClass !== transfer.type)) {
      addToast('Inventory class mismatch', `${transfer.type} transfers cannot include mixed New/Refurbished boxes.`, 'danger');
      return false;
    }
    setData((current) => ({ ...current, transfers: current.transfers.map((item) => item.id === transferId ? { ...item, boxIds: [...item.boxIds, boxId], auditHistory: [audit('Verified box added', boxId), ...item.auditHistory] } : item), boxes: current.boxes.map((item) => item.id === boxId ? { ...item, auditHistory: [audit('Added to transfer', transferId, item.location), ...item.auditHistory] } : item), activities: [activity('Transfer', 'Verified box added to draft', boxId, { boxId, transferId }), ...current.activities] }));
    addToast('Box accepted', `${boxId} was added to ${transferId}.`, 'success');
    return true;
  };

  const removeBoxFromTransfer = (transferId: string, boxId: string) => {
    setData((current) => ({ ...current, transfers: current.transfers.map((item) => item.id === transferId && item.status === 'Draft' ? { ...item, boxIds: item.boxIds.filter((id) => id !== boxId), auditHistory: [audit('Box removed from draft', boxId), ...item.auditHistory] } : item), activities: [activity('Transfer', 'Box removed from draft', boxId, { boxId, transferId }), ...current.activities] }));
  };

  const confirmTransfer = (transferId: string) => {
    const transfer = data.transfers.find((item) => item.id === transferId);
    if (!transfer || transfer.status !== 'Draft') return false;
    const selectedBoxes = transfer.boxIds.map((id) => data.boxes.find((item) => item.id === id)).filter((item): item is Box => Boolean(item));
    const invalidBox = selectedBoxes.find((box) => !box.verification || box.verification.transferId !== transferId || box.verification.recordedSerials.join('|') !== box.slots.join('|'));
    if (invalidBox) { addToast('Reverification required', `${invalidBox.id} is not currently verified for this transfer session.`, 'danger'); return false; }
    const allMachines = selectedBoxes.flatMap((box) => box.slots.map((sn) => data.machines.find((item) => item.sn === sn)));
    if (allMachines.some((item) => !item)) { addToast('Unknown serial', 'Every recorded box serial must resolve to a canonical machine.', 'danger'); return false; }
    const invalidMachine = allMachines.find((item) => item && (!item.dn || item.inventoryClass !== transfer.type || item.operationalRoute !== 'Usable Inventory'));
    if (invalidMachine) { addToast('Manifest exception', `${invalidMachine.sn} has a missing DN, class mismatch, or warranty exclusion. Remove it and reverify the box.`, 'danger'); return false; }
    const snapshot = selectedBoxes.map((box) => ({ boxId: box.id, verifiedBy: box.verification?.verifiedBy ?? '', verifiedAt: box.verification?.verifiedAt ?? '', machines: box.slots.map((sn) => data.machines.find((item) => item.sn === sn)).filter((item): item is Machine => Boolean(item)).filter((item) => item.operationalRoute === 'Usable Inventory').map((item) => ({ sn: item.sn, model: item.model, dn: item.dn, hours: item.operatingHours, highHours: item.operatingHours > data.settings.highHoursThreshold, inventoryClass: item.inventoryClass })) }));
    const usable = snapshot.reduce((sum, box) => sum + box.machines.length, 0);
    if (usable < transfer.requestedUsableQuantity) {
      addToast('Requested quantity not reached', `${usable} usable machines recorded; ${transfer.requestedUsableQuantity} requested.`, 'warning');
      return false;
    }
    const sentDate = now();
    const manifestText = [`${transfer.destination} Transfer — ${usable} Machines — ${transfer.id}`, `Destination: ${transfer.destination}`, `Type: ${transfer.type}`, `Boxes: ${snapshot.length}`, `Usable machines: ${usable}`, '', ...snapshot.flatMap((box) => [`BOX ${box.boxId} — ${box.machines.length} UNITS`, ...box.machines.flatMap((item) => [`Serial: ${item.sn}`, `Device: ${item.model}`, `DN: ${item.dn}`, `Hours: ${item.hours.toLocaleString()}${item.highHours ? ' — HIGH HOURS' : ''}`, ''])])].join('\n');
    const csv = ['Transfer,Box,Serial,Model,DN,Hours,High Hours', ...snapshot.flatMap((box) => box.machines.map((item) => [transfer.id, box.boxId, item.sn, item.model, item.dn, item.hours, item.highHours ? 'Yes' : 'No'].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')))].join('\n');
    const serials = new Set(snapshot.flatMap((box) => box.machines.map((item) => item.sn)));
    const boxIds = new Set(snapshot.map((box) => box.boxId));
    setData((current) => ({
      ...current,
      transfers: current.transfers.map((item) => item.id === transferId ? { ...item, status: 'Sent', sentDate, confirmedAt: sentDate, snapshot, manifestText, manifestCsv: csv, manifestFiles: [`${transfer.id}.pdf`, `${transfer.id}.csv`, `${transfer.id}.eml`], emailState: 'Local preview — delivery service not configured', auditHistory: [audit('Transfer confirmed and sent', `${usable} usable machines; immutable snapshot frozen`), ...item.auditHistory] } : item),
      machines: current.machines.map((item) => serials.has(item.sn) ? { ...item, status: `In Transit — ${transfer.destination}`, currentLocation: `In Transit — ${transfer.destination}`, updatedAt: sentDate, auditHistory: [audit('Transfer sent', transferId), ...item.auditHistory] } : item),
      boxes: current.boxes.map((item) => boxIds.has(item.id) ? { ...item, status: `In Transit — ${transfer.destination}`, updatedAt: sentDate, auditHistory: [audit('Transfer sent', transferId), ...item.auditHistory] } : item),
      emailRecords: [{ id: uid('EML'), kind: 'Transfer Manifest', recipient: transfer.recipient, recipientEmail: transfer.recipientEmail, subject: `${transfer.destination} Transfer — ${usable} Machines — ${transfer.id}`, body: manifestText, sentTimestamp: sentDate, status: 'Draft', attachments: [`${transfer.id}.pdf`, `${transfer.id}.csv`, `${transfer.id}.eml`], relatedRecordId: transfer.id, csvCopy: csv, printableCopy: manifestText, error: 'Production email provider is not configured.' }, ...current.emailRecords],
      activities: [activity('Transfer', 'Transfer confirmed and manifest email stored', transferId, { transferId }, `${usable} usable machines`), ...current.activities],
    }));
    addToast('Transfer confirmed', `${transferId} was frozen. Its email is stored as a local preview pending a production mail service.`, 'success');
    return true;
  };

  const confirmReceipt = (transferId: string) => {
    const transfer = data.transfers.find((item) => item.id === transferId);
    if (!transfer?.snapshot || !['Sent', 'Awaiting Receipt'].includes(transfer.status)) return;
    const serials = new Set(transfer.snapshot.flatMap((box) => box.machines.map((item) => item.sn)));
    const boxIds = new Set(transfer.snapshot.map((box) => box.boxId));
    const receivedAt = now();
    setData((current) => ({ ...current, transfers: current.transfers.map((item) => item.id === transferId ? { ...item, status: 'Received', receivedDate: receivedAt, receiptConfirmedAt: receivedAt, receiptConfirmedBy: worker(), auditHistory: [audit('Receipt confirmed', transfer.destination, transfer.destination), ...item.auditHistory] } : item), machines: current.machines.map((item) => serials.has(item.sn) ? { ...item, status: 'Received', currentLocation: transfer.destination, updatedAt: receivedAt, auditHistory: [audit('Transfer received', transferId, transfer.destination), ...item.auditHistory] } : item), boxes: current.boxes.map((item) => boxIds.has(item.id) ? { ...item, status: 'Received', location: transfer.destination, updatedAt: receivedAt, auditHistory: [audit('Transfer received', transferId, transfer.destination), ...item.auditHistory] } : item), activities: [activity('Receipt', 'Transfer receipt confirmed', transferId, { transferId }, transfer.destination), ...current.activities] }));
    addToast('Receipt confirmed', `Physical location is now ${transfer.destination}.`, 'success');
  };

  const setTransferAwaitingReceipt = (transferId: string) => {
    const transfer = data.transfers.find((item) => item.id === transferId && item.status === 'Sent');
    if (!transfer) return;
    setData((current) => ({ ...current, transfers: current.transfers.map((item) => item.id === transferId ? { ...item, status: 'Awaiting Receipt', auditHistory: [audit('Awaiting receipt', item.destination), ...item.auditHistory] } : item), activities: [activity('Transfer', 'Transfer marked awaiting receipt', transferId, { transferId }, transfer.destination), ...current.activities] }));
    addToast('Awaiting receipt', `${transferId} remains in transit until physical receipt is confirmed.`, 'info');
  };

  const createAmendment = (transferId: string, notes: string) => {
    if (!notes.trim()) return;
    const transfer = data.transfers.find((item) => item.id === transferId);
    const serials = new Set(transfer?.snapshot?.flatMap((box) => box.machines.map((item) => item.sn)) ?? []);
    const boxIds = new Set(transfer?.snapshot?.map((box) => box.boxId) ?? []);
    setData((current) => ({ ...current, transfers: current.transfers.map((item) => item.id === transferId && item.status !== 'Draft' ? { ...item, status: 'Amended', amendments: [...item.amendments, { id: uid('AMD'), timestamp: now(), user: worker(), notes }], auditHistory: [audit('Transfer amendment appended', notes), ...item.auditHistory] } : item), machines: current.machines.map((item) => serials.has(item.sn) ? { ...item, auditHistory: [audit('Related transfer amended', `${transferId}: ${notes}`), ...item.auditHistory] } : item), boxes: current.boxes.map((item) => boxIds.has(item.id) ? { ...item, auditHistory: [audit('Related transfer amended', `${transferId}: ${notes}`, item.location), ...item.auditHistory] } : item), activities: [activity('Amendment', 'Transfer amendment appended', transferId, { transferId }, notes), ...current.activities] }));
    addToast('Amendment stored', 'The original snapshot was not changed.', 'success');
  };

  const createRMA: WarehouseContextValue['createRMA'] = (input) => {
    if (!data.machines.some((item) => item.sn === input.sn)) { addToast('Machine not found', 'Choose a canonical machine record before creating an RMA.', 'danger'); return; }
    if (data.rmas.some((item) => item.sn === input.sn && item.status !== 'Closed')) { addToast('Open RMA exists', 'Close or update the existing manufacturer RMA instead of creating a duplicate.', 'warning'); return; }
    const createdAt = now();
    const created: RMA = { ...input, id: `RMA-${new Date().getFullYear()}-${String(data.rmas.length + 1043)}`, createdAt, updatedAt: createdAt, auditHistory: [audit('RMA created', input.defectReported, 'Warranty Hold')], sample: false };
    setData((current) => ({ ...current, rmas: [created, ...current.rmas], machines: current.machines.map((item) => item.sn === input.sn ? { ...item, operationalRoute: 'Manufacturer Warranty', warrantyType: 'Manufacturer Repair/RMA', warrantyReason: input.defectReported, status: 'Warranty', condition: 'Not Working', currentLocation: 'Warranty Hold', updatedAt: now(), auditHistory: [audit('Warranty routing', input.defectReported, 'Warranty Hold'), ...item.auditHistory] } : item), activities: [activity('Warranty routing', 'Manufacturer RMA created', input.sn, { machineSN: input.sn }, input.defectReported), ...current.activities] }));
    addToast('Warranty case created', `${input.sn} remains stored and is excluded from usable inventory.`, 'success');
  };

  const createPatientReplacement: WarehouseContextValue['createPatientReplacement'] = (input) => {
    if (!input.patientCaseId.trim() || !input.originalSN.trim() || !input.replacementSN.trim()) { addToast('Required fields missing', 'Case reference and both serials are required. Do not enter patient information.', 'danger'); return; }
    const original = data.machines.find((item) => item.sn === input.originalSN);
    const replacement = data.machines.find((item) => item.sn === input.replacementSN);
    if (!original || !replacement || original.sn === replacement.sn || replacement.operationalRoute !== 'Usable Inventory') { addToast('Invalid replacement pair', 'Both serials must exist, must be different, and the replacement must be usable inventory.', 'danger'); return; }
    if (data.patientReplacements.some((item) => item.patientCaseId.toLowerCase() === input.patientCaseId.trim().toLowerCase())) { addToast('Duplicate case reference', 'Use the existing patient-warranty record for this non-PHI case reference.', 'warning'); return; }
    const created: PatientReplacement = { ...input, id: uid('PWR'), createdAt: now() };
    setData((current) => ({ ...current, patientReplacements: [created, ...current.patientReplacements], machines: current.machines.map((item) => item.sn === input.originalSN ? { ...item, operationalRoute: 'Patient Warranty', warrantyType: 'Patient Warranty Replacement', warrantyReason: `Case ${input.patientCaseId}`, status: 'Patient Warranty', auditHistory: [audit('Patient warranty routing', input.patientCaseId), ...item.auditHistory] } : item), activities: [activity('Patient warranty', 'Patient warranty replacement created without patient information', input.originalSN, { machineSN: input.originalSN }, input.patientCaseId), ...current.activities] }));
    addToast('Patient warranty stored', 'The distinct replacement workflow was stored using only a non-PHI case reference.', 'success');
  };

  const updateRMAStatus = (id: string, status: string, notes: string) => {
    if (!status.trim() || !notes.trim()) {
      addToast('Status and notes required', 'Document the warranty status change before saving.', 'warning');
      return;
    }
    const timestamp = now();
    setData((current) => ({
      ...current,
      rmas: current.rmas.map((item) => item.id === id ? { ...item, status, notes, updatedAt: timestamp, auditHistory: [audit('Warranty status changed', notes, 'Warranty Hold'), ...item.auditHistory] } : item),
      activities: [activity('Warranty status', 'Warranty status changed', id, {}, `${status}: ${notes}`), ...current.activities],
    }));
    addToast('Warranty updated', `${id} is now ${status}.`, 'success');
  };

  const confirmCleaning = (sn: string, checklist: CleaningChecklist, notes: string, runHours?: number, replacementParts: string[] = []) => {
    const selected = data.machines.find((item) => item.sn === sn);
    if (!selected) return;
    const truthful = { ...checklist };
    const exceptions: string[] = [];
    if (selected.condition === 'Not Working' && truthful.dataDeleted) {
      truthful.dataDeleted = false;
      exceptions.push('Unable to verify deletion — machine will not power on');
    }
    const labels: Array<[keyof CleaningChecklist, string]> = [['filtersReplaced', 'Filters not replaced'], ['tubingProcessed', 'Tubing not processed'], ['carryCaseCleaned', 'Carry case not cleaned'], ['powerSupplyChecked', 'Power supply not checked'], ['dataDeleted', 'Data and Info deletion not verified']];
    labels.forEach(([key, label]) => { if (!truthful[key] && !exceptions.some((item) => item.includes('deletion'))) exceptions.push(label); });
    const timestamp = now();
    const resultingStatus = selected.operationalRoute === 'Manufacturer Warranty' ? 'Warranty' : 'Ready';
    const recordedHours = Math.max(0, Number.isFinite(runHours) ? Number(runHours) : selected.operatingHours);
    setData((current) => ({ ...current, cleaningRecords: [{ id: uid('CLN'), worker: worker(), timestamp, machineSN: sn, checklist: truthful, exceptions, notes, sourceDevice: sourceDevice(), previousStatus: selected.status, resultingStatus, runHours: recordedHours, replacementParts, warrantyDisposition: selected.operationalRoute, sample: false }, ...current.cleaningRecords], machines: current.machines.map((item) => item.sn === sn ? { ...item, operatingHours: recordedHours, cleaningStatus: exceptions.length ? 'Completed with exceptions' : 'Cleaned', status: resultingStatus, updatedAt: timestamp, auditHistory: [audit('Cleaning checklist', `${exceptions.length ? exceptions.join('; ') : 'All default items complete'}; hours ${recordedHours}; parts ${replacementParts.join(', ') || 'none'}${notes ? `. Notes: ${notes}` : ''}`), ...item.auditHistory] } : item), activities: [activity('Cleaning', 'Rapid cleaning confirmed', sn, { machineSN: sn }, exceptions.join('; ') || notes), ...current.activities] }));
    addToast('Cleaning confirmed', exceptions.length ? 'The truthful exception was recorded.' : `${sn} is ready for the next workflow.`, exceptions.length ? 'warning' : 'success');
  };

  const sendDailyDigest = () => {
    const today = dateInZone(new Date(), data.settings.digestTimezone);
    if (data.dailyCleaningReports.some((item) => item.date === today)) {
      addToast('Digest already generated', `A stored cleaning digest already exists for ${today}. Use Email Records to preview or retry delivery.`, 'info');
      return;
    }
    const records = data.cleaningRecords.filter((item) => dateInZone(new Date(item.timestamp), data.settings.digestTimezone) === today);
    if (!records.length) {
      addToast('No digest sent', 'There are no cleaning records for today.', 'info');
      return;
    }
    const body = records.map((record) => {
      const item = data.machines.find((machineItem) => machineItem.sn === record.machineSN);
      return `${record.worker} | ${record.machineSN} | ${item?.model ?? 'Unknown'} | ${item?.dn ?? 'Missing DN'} | ${item?.operatingHours ?? 0}h | ${record.exceptions.join('; ') || 'Complete'} | ${record.notes || 'No notes'} | ${item?.operationalRoute ?? ''}`;
    }).join('\n');
    const generatedAt = now();
    const emailId = uid('EML');
    const csv = ['Worker,Serial,Model,DN,Hours,Completion,Exceptions,Notes,Warranty routing', ...records.map((record) => {
      const item = data.machines.find((machineItem) => machineItem.sn === record.machineSN);
      return [record.worker, record.machineSN, item?.model ?? 'Unknown', item?.dn ?? '', record.runHours, record.resultingStatus, record.exceptions.join('; '), record.notes, record.warrantyDisposition].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',');
    })].join('\n');
    setData((current) => ({
      ...current,
      emailRecords: [{ id: emailId, kind: 'Cleaning Digest', recipient: current.settings.emailRecipientName, recipientEmail: current.settings.emailRecipient, subject: `Daily Cleaning Digest — ${today}`, body, sentTimestamp: generatedAt, status: 'Draft', attachments: ['daily-cleaning.csv', 'daily-cleaning.pdf'], csvCopy: csv, printableCopy: body, error: 'Production scheduler and email provider are not configured.' }, ...current.emailRecords],
      dailyCleaningReports: [{ id: uid('DCR'), date: today, generatedAt, cleaningRecordIds: records.map((item) => item.id), emailRecordId: emailId, csv, printableText: body }, ...current.dailyCleaningReports],
      activities: [activity('Email delivery', 'Daily cleaning digest preview stored', 'Cleaning Digest', {}, `${records.length} cleaning records`), ...current.activities],
    }));
    addToast('Digest preview stored', 'The email draft, CSV and printable copy are stored locally; external delivery requires production services.', 'success');
  };

  useEffect(() => {
    const runLocalDigestClock = () => {
      if (!data.settings.digestEnabled) return;
      const formatter = new Intl.DateTimeFormat('en-US', { timeZone: data.settings.digestTimezone, hour: '2-digit', minute: '2-digit', hour12: false });
      const currentTime = formatter.format(new Date());
      const date = dateInZone(new Date(), data.settings.digestTimezone);
      if (currentTime === data.settings.digestTime && digestRunDate.current !== date && !data.dailyCleaningReports.some((item) => item.date === date)) {
        digestRunDate.current = date;
        sendDailyDigest();
      }
    };
    runLocalDigestClock();
    const timer = window.setInterval(runLocalDigestClock, 30000);
    return () => window.clearInterval(timer);
  }, [data.settings.digestEnabled, data.settings.digestTime, data.settings.digestTimezone, data.dailyCleaningReports, data.cleaningRecords]);

  const attemptEmailDelivery = (emailId: string) => {
    const record = data.emailRecords.find((item) => item.id === emailId);
    if (!record) return;
    const error = 'Outbound email is blocked in the local demo: configure a server-side scheduler/email provider and verified sender (RESEND_API_KEY or approved SMTP credentials).';
    setData((current) => ({ ...current, emailRecords: current.emailRecords.map((item) => item.id === emailId ? { ...item, status: 'Failed', error, sentTimestamp: now() } : item), activities: [activity('Email delivery', 'Manual email delivery attempt blocked', record.relatedRecordId ?? emailId, {}, error), ...current.activities] }));
    addToast('Email not delivered', error, 'warning');
  };

  const queuePrintJob = (recordType: PrintModalState['recordType'], recordId: string) => {
    const jobId = uid('PRN');
    const zpl = `^XA^FO40,40^A0N,32,32^FDWAREHOUSE^FS^FO40,90^A0N,32,32^FD${recordType.toUpperCase()}^FS^FO80,180^BQN,2,9^FDLA,${recordId}^FS^FO80,430^A0N,42,42^FD${recordId}^FS^XZ`;
    setData((current) => ({ ...current, printerJobs: [{ id: jobId, recordType, recordId, labelType: recordType === 'box' ? '4x6 Box QR' : 'Machine tag', printer: current.settings.printerName, worker: worker(), timestamp: now(), status: 'Queued', zpl, pairedSessionId: current.pairingSessions.find((item) => item.status === 'Connected')?.id, error: current.settings.printerMode === 'Local Download' ? 'Direct hardware printing is not configured; download ZPL instead.' : undefined }, ...current.printerJobs], activities: [activity('Label printing', 'Printer job queued', recordId, recordType === 'box' ? { boxId: recordId } : recordType === 'machine' ? { machineSN: recordId } : { transferId: recordId }, jobId), ...current.activities], boxes: recordType === 'box' ? current.boxes.map((item) => item.id === recordId ? { ...item, auditHistory: [audit('Label generation and printing', jobId), ...item.auditHistory] } : item) : current.boxes, machines: recordType === 'machine' ? current.machines.map((item) => item.sn === recordId ? { ...item, auditHistory: [audit('Label printing', jobId), ...item.auditHistory] } : item) : current.machines }));
    addToast('Print job queued', `${recordId} is queued. Complete it only after a configured print bridge reports its result.`, 'info');
    setPrintModal((current) => ({ ...current, isOpen: false }));
  };

  const updatePrinterJobStatus = (jobId: string, status: 'Printing' | 'Printed' | 'Error', error = '') => {
    setData((current) => ({
      ...current,
      printerJobs: current.printerJobs.map((item) => item.id === jobId ? { ...item, status, error: error || undefined } : item),
      activities: [activity('Label printing', `Printer job ${status.toLowerCase()}`, jobId, {}, error), ...current.activities],
    }));
  };

  const emailBoxLabel = (boxId: string) => {
    const timestamp = now();
    setData((current) => ({
      ...current,
      emailRecords: [{ id: uid('EML'), kind: 'Box Label', recipient: current.settings.emailRecipientName, recipientEmail: current.settings.emailRecipient, subject: `Warehouse box label — ${boxId}`, body: `Attached local-demo outputs for warehouse box ${boxId}. QR payload: ${boxId}`, sentTimestamp: timestamp, status: 'Draft', attachments: [`${boxId}.pdf`, `${boxId}.zpl`], relatedRecordId: boxId, error: 'Production email provider is not configured.' }, ...current.emailRecords],
      boxes: current.boxes.map((item) => item.id === boxId ? { ...item, auditHistory: [audit('Box label email preview generated', boxId), ...item.auditHistory] } : item),
      activities: [activity('Email delivery', 'Box label email preview stored', boxId, { boxId }), ...current.activities],
    }));
    addToast('Email preview stored', `PDF/ZPL attachments for ${boxId} are recorded locally.`, 'success');
  };

  const recordLabelAction = (recordType: PrintModalState['recordType'], recordId: string, actionName: string) => {
    setData((current) => ({
      ...current,
      boxes: recordType === 'box' ? current.boxes.map((item) => item.id === recordId ? { ...item, auditHistory: [audit(actionName, recordId), ...item.auditHistory] } : item) : current.boxes,
      machines: recordType === 'machine' ? current.machines.map((item) => item.sn === recordId ? { ...item, auditHistory: [audit(actionName, recordId), ...item.auditHistory] } : item) : current.machines,
      activities: [activity('Label action', actionName, recordId, recordType === 'box' ? { boxId: recordId } : recordType === 'machine' ? { machineSN: recordId } : { transferId: recordId }), ...current.activities],
    }));
  };

  const updateSettings = (next: Partial<WarehouseSettings>) => {
    setData((current) => ({ ...current, settings: { ...current.settings, ...next }, activities: [activity('Settings', 'Warehouse settings updated', 'Settings', {}, Object.keys(next).join(', ')), ...current.activities] }));
  };

  const addLocation = (name: string) => {
    const cleaned = name.trim();
    if (!cleaned || data.locations.some((item) => item.toLowerCase() === cleaned.toLowerCase())) return false;
    setData((current) => ({ ...current, locations: [...current.locations, cleaned], activities: [activity('Settings', 'Authorized location added', cleaned), ...current.activities] }));
    return true;
  };

  const removeLocation = (name: string) => {
    if (data.machines.some((item) => item.currentLocation === name) || data.boxes.some((item) => item.location === name) || data.transfers.some((item) => item.destination === name)) {
      addToast('Location in use', 'Move or retain linked records before removing this location.', 'danger');
      return false;
    }
    setData((current) => ({ ...current, locations: current.locations.filter((item) => item !== name), activities: [activity('Destructive action', 'Authorized location removed', name), ...current.activities] }));
    return true;
  };

  const addUser = (input: Pick<WarehouseUser, 'name' | 'role'>) => {
    const name = input.name.trim();
    if (!name || !input.role.trim() || data.users.some((item) => item.name.toLowerCase() === name.toLowerCase())) return false;
    setData((current) => ({ ...current, users: [...current.users, { id: uid('USR'), name, role: input.role.trim(), active: true, warehouseAccess: [current.settings.warehouseName], sample: false }], activities: [activity('Settings', 'Warehouse user added', name), ...current.activities] }));
    return true;
  };

  const setActiveWorker = (name: string) => {
    const selected = data.users.find((item) => item.name === name && item.active);
    if (!selected) { addToast('Associate unavailable', 'Choose an active configured warehouse user.', 'danger'); return; }
    const previous = worker();
    localStorage.setItem('warehouseDemoWorker', selected.name);
    setData((current) => ({ ...current, activities: [{ ...activity('Settings', 'Active associate changed', selected.name, {}, `${previous} → ${selected.name}`), previousValue: previous, newValue: selected.name }, ...current.activities] }));
    addToast('Active associate updated', `New actions will be attributed to ${selected.name}.`, 'success');
  };

  const setUserActive = (id: string, active: boolean) => {
    const selected = data.users.find((item) => item.id === id);
    if (!selected) return;
    if (!active && selected.name === worker()) { addToast('Associate is active', 'Select a different active associate before deactivating this account.', 'warning'); return; }
    setData((current) => ({ ...current, users: current.users.map((item) => item.id === id ? { ...item, active } : item), activities: [{ ...activity('Settings', 'Warehouse user status changed', selected.name, {}, `${selected.active ? 'Active' : 'Inactive'} → ${active ? 'Active' : 'Inactive'}`), previousValue: String(selected.active), newValue: String(active) }, ...current.activities] }));
  };

  const addModel = (input: Pick<DeviceModel, 'manufacturer' | 'model' | 'therapyType'> & { deviceIdentifier?: string }) => {
    if (!input.model.trim() || !input.manufacturer.trim() || data.models.some((item) => item.model.toLowerCase() === input.model.trim().toLowerCase())) return false;
    setData((current) => ({ ...current, models: [...current.models, { id: uid('MOD'), manufacturer: input.manufacturer.trim(), model: input.model.trim(), therapyType: input.therapyType.trim(), deviceIdentifiers: input.deviceIdentifier ? [input.deviceIdentifier.replace(/\D/g, '')] : [], active: true, sample: false }], activities: [activity('Settings', 'Device model added', input.model.trim()), ...current.activities] }));
    return true;
  };

  const setModelActive = (id: string, active: boolean) => {
    const selected = data.models.find((item) => item.id === id);
    if (!selected) return;
    setData((current) => ({ ...current, models: current.models.map((item) => item.id === id ? { ...item, active } : item), activities: [{ ...activity('Settings', 'Device model status changed', selected.model, {}, `${selected.active ? 'Active' : 'Inactive'} → ${active ? 'Active' : 'Inactive'}`), previousValue: String(selected.active), newValue: String(active) }, ...current.activities] }));
  };

  const startPairing = () => {
    const id = uid('PAIR');
    const token = crypto.randomUUID();
    const shortCode = String(Math.floor(100000 + Math.random() * 900000));
    const createdAt = now();
    const expiresAt = new Date(Date.now() + 120000).toISOString();
    const session: PairingSession = { id, token, shortCode, createdAt, expiresAt, warehouse: data.settings.warehouseName, station: data.settings.stationName, browser: navigator.userAgent.includes('Chrome') ? 'Chromium browser' : 'Web browser', user: worker(), status: 'Waiting', scans: [], sample: false };
    setData((current) => ({ ...current, pairingSessions: [session, ...current.pairingSessions], activities: [activity('Pairing session', 'Mobile pairing code created', id, {}, `Expires ${expiresAt}`), ...current.activities] }));
    void fetch('/api/pairing/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(session) })
      .then((response) => { if (!response.ok) throw new Error(`Pairing relay returned ${response.status}`); })
      .catch(() => addToast('Pairing relay unavailable', 'The code can still pair tabs in this browser, but another device cannot reach it.', 'warning'));
    return id;
  };

  const findPairing = async (code: string) => {
    const normalized = code.trim();
    const local = data.pairingSessions.find((item) => (item.shortCode === normalized || item.token === normalized) && item.status === 'Waiting' && new Date(item.expiresAt).getTime() > Date.now());
    if (local) return local.id;
    try {
      const response = await fetch(`/api/pairing/lookup?code=${encodeURIComponent(normalized)}`);
      if (!response.ok) return null;
      const session = await response.json() as PairingSession;
      setData((current) => ({ ...current, pairingSessions: [session, ...current.pairingSessions.filter((item) => item.id !== session.id)] }));
      return session.id;
    } catch {
      return null;
    }
  };

  const connectPairing = async (code: string) => {
    const normalized = code.trim();
    const session = data.pairingSessions.find((item) => (item.shortCode === normalized || item.token === normalized) && item.status === 'Waiting' && new Date(item.expiresAt).getTime() > Date.now());
    if (!session) return false;
    let connected: PairingSession = { ...session, phoneName: 'Local mobile browser', status: 'Connected' };
    try {
      const response = await fetch(`/api/pairing/sessions/${encodeURIComponent(session.id)}/connect`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: normalized }) });
      if (!response.ok) return false;
      connected = await response.json() as PairingSession;
    } catch {
      // Preserve the existing same-browser local pairing substitute when offline.
    }
    setData((current) => ({ ...current, pairingSessions: [connected, ...current.pairingSessions.filter((item) => item.id !== connected.id).map((item) => item.status === 'Connected' ? { ...item, status: 'Ended' as const } : item)], activities: [activity('Pairing session', 'Mobile scanner connected', session.id), ...current.activities] }));
    return true;
  };

  const setPairingStatus = (id: string, status: 'Connected' | 'Paused' | 'Ended') => {
    setData((current) => ({ ...current, pairingSessions: current.pairingSessions.map((item) => item.id === id ? { ...item, status } : item), activities: [activity('Pairing session', status === 'Ended' ? 'Pairing session revoked' : `Pairing session ${status.toLowerCase()}`, id), ...current.activities] }));
    void fetch(`/api/pairing/sessions/${encodeURIComponent(id)}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }).catch(() => undefined);
  };

  const recordPairingScan = async (sessionId: string, code: string, mode: 'Machine' | 'Box' | 'Transfer', idempotencyKey = crypto.randomUUID()) => {
    const session = data.pairingSessions.find((item) => item.id === sessionId);
    if (!session || session.status !== 'Connected') return;
    const duplicate = session.scans.some((item) => item.idempotencyKey === idempotencyKey || (item.code === code && Date.now() - new Date(item.timestamp).getTime() < 3000));
    const machineMatch = data.machines.find((item) => [item.sn, item.dn, item.deviceIdentifier].some((value) => value.toLowerCase() === code.trim().toLowerCase()));
    const validMachineCode = Boolean(machineMatch || parseGS1(code)?.serialNumber);
    const boxMatch = data.boxes.find((item) => item.id.toLowerCase() === code.trim().toLowerCase());
    const validForMode = mode === 'Machine' ? validMachineCode : Boolean(boxMatch);
    const status = duplicate ? 'Duplicate' as const : !validForMode ? 'Rejected' as const : !navigator.onLine ? 'Pending' as const : 'Accepted' as const;
    console.log('RPS', sessionId, code.trim(), 'dup', duplicate, 'status', status, new Date().toISOString());
    const highWarning = machineMatch && machineMatch.operatingHours > data.settings.highHoursThreshold ? ` High-hours warning: ${machineMatch.operatingHours}h; allowed and usable.` : '';
    const message = duplicate ? 'Duplicate scan ignored' : status === 'Pending' ? 'Queued until connection returns' : status === 'Rejected' ? `Rejected: scan a valid ${mode === 'Machine' ? 'right machine DataMatrix/serial' : 'recorded BX- box QR'}.` : `Accepted by local canonical store.${highWarning}`;
    const scan = { id: uid('SCAN'), idempotencyKey, code, mode, status, message, timestamp: now() };
    const selectedRecord = status === 'Accepted' ? { type: mode, id: mode === 'Machine' ? (machineMatch?.sn ?? parseGS1(code)?.serialNumber ?? code) : mode === 'Box' ? (boxMatch?.id ?? code) : code } : undefined;
    setData((current) => ({ ...current, pairingSessions: current.pairingSessions.map((item) => item.id === sessionId ? { ...item, selectedRecord, scans: [scan, ...item.scans] } : item), activities: [activity('Pairing scan', scan.message, code, {}, `${mode}; ${idempotencyKey}`), ...current.activities] }));
    void fetch(`/api/pairing/sessions/${encodeURIComponent(sessionId)}/scans`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scan, selectedRecord }) }).catch(() => undefined);
    if (status === 'Accepted' && mode === 'Machine') await scanCode(code);
    if (status === 'Rejected') addToast('Scan rejected', message, 'danger');
  };

  const resetData = () => {
    const fresh = createInitialData();
    setData({ ...fresh, activities: [activity('Destructive action', 'All local warehouse records cleared', 'Settings')] });
    setSelectedSN('');
    setSelectedBoxId('');
    setSelectedTransferId('');
    addToast('Local records cleared', 'The warehouse is empty and ready for real intake records.', 'info');
  };

  const signInCloud = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail) || password.length < 8) {
      addToast('Sign-in details required', 'Enter your Appwrite account email and password (at least 8 characters).', 'danger');
      return false;
    }
    const cloud = cloudRef.current;
    if (!cloud) {
      addToast('Appwrite is not ready', 'Retry the cloud connection, then sign in again.', 'warning');
      return false;
    }
    setCloudSync((current) => ({ ...current, status: 'Connecting', error: undefined }));
    try {
      await cloud.signIn(normalizedEmail, password);
      window.location.reload();
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setCloudSync((current) => ({ ...current, status: 'Error', error: message }));
      addToast('Appwrite sign-in failed', message, 'danger');
      return false;
    }
  };

  const signOutCloud = async () => {
    const cloud = cloudRef.current;
    if (!cloud) return;
    try {
      await cloud.signOut();
      window.location.reload();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setCloudSync((current) => ({ ...current, status: 'Error', error: message }));
      addToast('Appwrite sign-out failed', message, 'danger');
    }
  };

  const value = useMemo<WarehouseContextValue>(() => ({
    ...data,
    currentView, setCurrentView, selectedSN, setSelectedSN, selectedBoxId, setSelectedBoxId, selectedTransferId, setSelectedTransferId,
    shiftGoal: 25, shiftCount: data.cleaningRecords.filter((item) => new Date(item.timestamp).toDateString() === new Date().toDateString()).length,
    toasts, addToast, removeToast, cloudSync, signInCloud, signOutCloud, retryCloud: () => setCloudGeneration((value) => value + 1), resetData, scanCode, createMachineIntake, updateMachineHours, updateComponentStatus, qcValidateMachine,
    createBox, addMachineToBox, removeMachineFromBox, verifyBox, verifyBoxForTransfer, createTransfer, addBoxToTransfer, removeBoxFromTransfer, confirmTransfer, setTransferAwaitingReceipt, confirmReceipt, createAmendment,
    createRMA, createPatientReplacement, updateRMAStatus, confirmCleaning, sendDailyDigest, attemptEmailDelivery,
    openPrintModal: (recordType, recordId = 'TEST-LABEL') => setPrintModal({ isOpen: true, recordType: recordType === 'test' ? 'machine' : recordType, recordId }),
    closePrintModal: () => setPrintModal((current) => ({ ...current, isOpen: false })),
    printModal, queuePrintJob, updatePrinterJobStatus, emailBoxLabel, recordLabelAction, printPreferences, updatePrintPreferences: (next) => setPrintPreferences((current) => ({ ...current, ...next })),
    updateSettings, addLocation, removeLocation, addUser, setActiveWorker, setUserActive, addModel, setModelActive, startPairing, findPairing, connectPairing, setPairingStatus, recordPairingScan,
    udiConfirmation, setUdiConfirmation, confirmUdiMachine, unknownModelModal, setUnknownModelModal,
    closeUnknownModelModal: () => setUnknownModelModal((current) => ({ ...current, isOpen: false })),
  }), [data, currentView, selectedSN, selectedBoxId, selectedTransferId, toasts, cloudSync, printModal, printPreferences, udiConfirmation, unknownModelModal]);

  return <WarehouseContext.Provider value={value}>{children}</WarehouseContext.Provider>;
};

export function useWarehouse(): WarehouseContextValue {
  const context = useContext(WarehouseContext);
  if (!context) throw new Error('useWarehouse must be used inside WarehouseProvider');
  return context;
}
