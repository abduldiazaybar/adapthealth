import { Box, CourierTransfer, Machine, PatientReplacement, RMA, SalesOrder, WarehouseActivity } from '../types';

export const INITIAL_MACHINES: Machine[] = [];

export const INITIAL_BOXES: Box[] = [];

export const INITIAL_COURIER_TRANSFERS: CourierTransfer[] = [
  {
    id: 'TR-2026-0812-04',
    destination: 'Plainview',
    type: 'Refurbished',
    requestedUsableQuantity: 50,
    recipient: 'Freddy Cassinelli',
    recipientEmail: 'freddy.cassinelli@adapthealth.com',
    status: 'Draft',
    boxIds: [],
    createdDate: new Date().toISOString(),
    sender: 'Abdul Diaz',
    amendments: [],
    auditHistory: [],
    sample: true,
  },
];

export const INITIAL_RMAS: RMA[] = [];

export const INITIAL_PATIENT_REPLACEMENTS: PatientReplacement[] = [];

export const INITIAL_SALES_ORDERS: SalesOrder[] = [];

export const INITIAL_ACTIVITIES: WarehouseActivity[] = [];
