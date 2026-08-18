import fs from 'fs';

const code = `import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import cors from 'cors';
import { Resend } from 'resend';
import cron from 'node-cron';
import { WebSocketServer } from 'ws';
import Database from 'better-sqlite3';

// Initialize SQLite Database
const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initial Schema
db.exec(\`
  CREATE TABLE IF NOT EXISTS machines (sn TEXT PRIMARY KEY, model TEXT, dn TEXT, deviceIdentifier TEXT, hours INTEGER, identificationSource TEXT, inventoryClass TEXT, condition TEXT, warrantyType TEXT, currentLocation TEXT, boxId TEXT, status TEXT, cleaningStatus TEXT, imageUrl TEXT, createdAt TEXT, updatedAt TEXT);
  CREATE TABLE IF NOT EXISTS boxes (id TEXT PRIMARY KEY, location TEXT, status TEXT, createdAt TEXT, updatedAt TEXT, lastUpdatedBy TEXT);
  CREATE TABLE IF NOT EXISTS box_items (boxId TEXT, sn TEXT, PRIMARY KEY (boxId, sn));
  CREATE TABLE IF NOT EXISTS transfers (id TEXT PRIMARY KEY, destination TEXT, type TEXT, requestedUsableQuantity INTEGER, recipient TEXT, status TEXT, createdDate TEXT, sentDate TEXT);
  CREATE TABLE IF NOT EXISTS transfer_boxes (transferId TEXT, boxId TEXT, PRIMARY KEY (transferId, boxId));
  CREATE TABLE IF NOT EXISTS activities (id TEXT PRIMARY KEY, time TEXT, serialOrId TEXT, event TEXT, location TEXT, user TEXT);
\`);

const resend = new Resend(process.env.RESEND_API_KEY || 're_mock');
const emailRecords = [];

// Pairing Sessions (in-memory for real-time WebSocket)
// mapping: code -> { desktopWs, phoneWs, desktopId, phoneId }
const sessions = new Map();

async function sendDailyCleaningDigest(records) {
  if (!records || records.length === 0) return null;
  const htmlBody = \`<h2>Daily Cleaning Digest</h2><p>Total units processed today: \${records.length}</p>\`;
  const emailPayload = { from: 'AdaptHealth <noreply@adapthealth-warehouse.com>', to: ['freddy.cassinelli@adapthealth.com'], subject: \`Daily Cleaning Digest - \${new Date().toLocaleDateString()}\`, html: htmlBody };
  const record = { id: \`eml-\${Date.now()}\`, recipient: 'freddy.cassinelli@adapthealth.com', sentTimestamp: new Date().toISOString(), status: 'Sent', body: htmlBody, error: null };
  try {
    if (process.env.RESEND_API_KEY) { await resend.emails.send(emailPayload); record.status = 'Delivered'; }
    else { record.status = 'Simulated Delivery'; }
  } catch (error) { record.status = 'Failed'; record.error = error.message; }
  emailRecords.push(record);
  return record;
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  app.use(cors());
  app.use(express.json());

  // Cron schedule for digest
  cron.schedule('0 17 * * *', async () => { console.log('Running daily cleaning digest...'); }, { scheduled: true, timezone: "America/New_York" });

  // API Endpoints for Data Sync
  app.get('/api/machines', (req, res) => {
    const machines = db.prepare('SELECT * FROM machines').all();
    res.json(machines);
  });
  
  app.post('/api/machines', (req, res) => {
    const m = req.body;
    const stmt = db.prepare('INSERT OR REPLACE INTO machines (sn, model, dn, deviceIdentifier, hours, identificationSource, inventoryClass, condition, warrantyType, currentLocation, boxId, status, cleaningStatus, imageUrl, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    stmt.run(m.sn, m.model, m.dn, m.deviceIdentifier, m.hours || 0, m.identificationSource, m.inventoryClass, m.condition, m.warrantyType, m.currentLocation, m.boxId, m.status, m.cleaningStatus, m.imageUrl, m.createdAt, m.updatedAt);
    res.json({ success: true });
  });

  app.get('/api/boxes', (req, res) => {
    const boxes = db.prepare('SELECT * FROM boxes').all();
    const items = db.prepare('SELECT * FROM box_items').all();
    const formatted = boxes.map(b => ({
      ...b,
      slots: items.filter(i => i.boxId === b.id).map(i => i.sn)
    }));
    res.json(formatted);
  });
  
  app.post('/api/boxes', (req, res) => {
    const b = req.body;
    db.prepare('INSERT OR REPLACE INTO boxes (id, location, status, createdAt, updatedAt, lastUpdatedBy) VALUES (?, ?, ?, ?, ?, ?)').run(b.id, b.location, b.status, b.createdAt, b.updatedAt, b.lastUpdatedBy);
    db.prepare('DELETE FROM box_items WHERE boxId = ?').run(b.id);
    const insertItem = db.prepare('INSERT INTO box_items (boxId, sn) VALUES (?, ?)');
    if (b.slots) b.slots.forEach(sn => insertItem.run(b.id, sn));
    res.json({ success: true });
  });

  app.get('/api/activities', (req, res) => {
    res.json(db.prepare('SELECT * FROM activities ORDER BY time DESC LIMIT 500').all());
  });

  app.post('/api/activities', (req, res) => {
    const a = req.body;
    db.prepare('INSERT INTO activities (id, time, serialOrId, event, location, user) VALUES (?, ?, ?, ?, ?, ?)').run(a.id, a.time, a.serialOrId, a.event, a.location, a.user);
    res.json({ success: true });
  });

  // GS1 Lookup
  app.get('/api/gudid', async (req, res) => {
    const di = req.query.di;
    if (!di) return res.status(400).json({ error: 'Missing di' });
    try {
      const response = await fetch(\`https://accessgudid.nlm.nih.gov/api/v2/devices/lookup.json?di=\${di}\`);
      if (!response.ok) return res.status(response.status).json({ error: 'Failed AccessGUDID' });
      res.json(await response.json());
    } catch (e) { res.status(500).json({ error: 'Server Error' }); }
  });

  app.post('/api/trigger-digest', async (req, res) => {
    const { records } = req.body;
    res.json({ success: true, result: await sendDailyCleaningDigest(records) });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(\`Server running on port \${PORT}\`);
  });

  // WebSocket for Pairing & Live Sync
  const wss = new WebSocketServer({ server });
  
  wss.on('connection', (ws) => {
    let sessionCode = null;
    let role = null; // 'desktop' or 'phone'

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        if (data.type === 'INIT_DESKTOP') {
          sessionCode = Math.floor(100000 + Math.random() * 900000).toString();
          role = 'desktop';
          sessions.set(sessionCode, { desktopWs: ws, phoneWs: null });
          ws.send(JSON.stringify({ type: 'SESSION_CREATED', code: sessionCode }));
        } else if (data.type === 'PAIR_PHONE') {
          const code = data.code;
          if (sessions.has(code)) {
            sessionCode = code;
            role = 'phone';
            const sess = sessions.get(code);
            sess.phoneWs = ws;
            ws.send(JSON.stringify({ type: 'PAIRED_SUCCESS' }));
            if (sess.desktopWs) sess.desktopWs.send(JSON.stringify({ type: 'PHONE_CONNECTED' }));
          } else {
            ws.send(JSON.stringify({ type: 'ERROR', message: 'Invalid pairing code' }));
          }
        } else if (data.type === 'SCAN_EVENT') {
          // Forward scan from phone to desktop
          if (role === 'phone' && sessionCode) {
            const sess = sessions.get(sessionCode);
            if (sess && sess.desktopWs) {
              sess.desktopWs.send(JSON.stringify({ type: 'SCAN_RECEIVED', payload: data.payload }));
            }
          }
        }
      } catch (e) { console.error('WS Error:', e); }
    });

    ws.on('close', () => {
      if (sessionCode && sessions.has(sessionCode)) {
        const sess = sessions.get(sessionCode);
        if (role === 'desktop') {
          if (sess.phoneWs) sess.phoneWs.send(JSON.stringify({ type: 'DESKTOP_DISCONNECTED' }));
          sessions.delete(sessionCode);
        } else if (role === 'phone') {
          if (sess.desktopWs) sess.desktopWs.send(JSON.stringify({ type: 'PHONE_DISCONNECTED' }));
          sess.phoneWs = null;
        }
      }
    });
  });
}
startServer();
`;
fs.writeFileSync('server.ts', code);
