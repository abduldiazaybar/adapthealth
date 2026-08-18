import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'database.sqlite');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS machines (
    sn TEXT PRIMARY KEY,
    model TEXT,
    dn TEXT,
    deviceIdentifier TEXT,
    hours INTEGER,
    identificationSource TEXT,
    inventoryClass TEXT,
    condition TEXT,
    warrantyType TEXT,
    currentLocation TEXT,
    boxId TEXT,
    status TEXT,
    cleaningStatus TEXT,
    createdAt TEXT,
    updatedAt TEXT
  );

  CREATE TABLE IF NOT EXISTS boxes (
    id TEXT PRIMARY KEY,
    location TEXT,
    status TEXT,
    createdAt TEXT,
    updatedAt TEXT,
    lastUpdatedBy TEXT
  );

  CREATE TABLE IF NOT EXISTS box_items (
    boxId TEXT,
    sn TEXT,
    PRIMARY KEY (boxId, sn),
    FOREIGN KEY(boxId) REFERENCES boxes(id),
    FOREIGN KEY(sn) REFERENCES machines(sn)
  );

  CREATE TABLE IF NOT EXISTS transfers (
    id TEXT PRIMARY KEY,
    destination TEXT,
    type TEXT,
    requestedUsableQuantity INTEGER,
    recipient TEXT,
    status TEXT,
    createdDate TEXT,
    sentDate TEXT
  );
  
  CREATE TABLE IF NOT EXISTS transfer_boxes (
    transferId TEXT,
    boxId TEXT,
    PRIMARY KEY (transferId, boxId),
    FOREIGN KEY(transferId) REFERENCES transfers(id)
  );

  CREATE TABLE IF NOT EXISTS activities (
    id TEXT PRIMARY KEY,
    time TEXT,
    serialOrId TEXT,
    event TEXT,
    location TEXT,
    user TEXT,
    details TEXT
  );
  
  CREATE TABLE IF NOT EXISTS machine_audits (
    id TEXT PRIMARY KEY,
    sn TEXT,
    action TEXT,
    user TEXT,
    timestamp TEXT,
    FOREIGN KEY(sn) REFERENCES machines(sn)
  );
`);

export default db;
