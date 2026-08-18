import express from 'express';
import { createServer } from 'node:http';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

const appDirectory = process.cwd();

interface RelayScan {
  id: string;
  idempotencyKey: string;
  code: string;
  mode: 'Machine' | 'Box' | 'Transfer';
  status: 'Accepted' | 'Pending' | 'Duplicate' | 'Rejected';
  message: string;
  timestamp: string;
}

interface RelayPairingSession {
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
  scans: RelayScan[];
  sample: false;
}

const pairingRelay = new Map<string, RelayPairingSession>();

function expireRelaySessions() {
  const currentTime = Date.now();
  pairingRelay.forEach((session, id) => {
    if (session.status === 'Waiting' && new Date(session.expiresAt).getTime() <= currentTime) {
      pairingRelay.set(id, { ...session, status: 'Expired' });
    }
    if (new Date(session.expiresAt).getTime() + 24 * 60 * 60 * 1000 <= currentTime) pairingRelay.delete(id);
  });
}

function readPort(value: string | undefined): number {
  const port = Number.parseInt(value ?? '3000', 10);

  if (!Number.isInteger(port) || port < 0 || port > 65_535) {
    throw new Error(`Invalid PORT value: ${value}`);
  }

  return port;
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const host = process.env.HOST ?? '0.0.0.0';
  const port = readPort(process.env.PORT);

  app.use(express.json({ limit: '64kb' }));

  app.use((_request, response, next) => {
    response.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    response.setHeader('Pragma', 'no-cache');
    response.setHeader('Expires', '0');
    next();
  });

  app.get('/api/gudid', async (request, response) => {
    const di = typeof request.query.di === 'string' ? request.query.di.replace(/\D/g, '') : '';
    if (!/^\d{14}$/.test(di)) {
      response.status(400).json({ error: 'A 14-digit Device Identifier is required.' });
      return;
    }
    try {
      const upstream = await fetch(`https://accessgudid.nlm.nih.gov/api/v2/devices/lookup.json?di=${encodeURIComponent(di)}`);
      const body = await upstream.text();
      response.status(upstream.status).type(upstream.headers.get('content-type') ?? 'application/json').send(body);
    } catch (error) {
      console.error('AccessGUDID request failed:', error);
      response.status(502).json({ error: 'AccessGUDID is currently unavailable.' });
    }
  });

  app.post('/api/pairing/sessions', (request, response) => {
    expireRelaySessions();
    const candidate = request.body as Partial<RelayPairingSession>;
    if (!candidate.id || !candidate.token || !/^\d{6}$/.test(candidate.shortCode ?? '') || !candidate.expiresAt || !candidate.warehouse || !candidate.station || !candidate.user) {
      response.status(400).json({ error: 'Invalid pairing session.' });
      return;
    }
    const session: RelayPairingSession = {
      id: candidate.id,
      token: candidate.token,
      shortCode: candidate.shortCode!,
      createdAt: candidate.createdAt ?? new Date().toISOString(),
      expiresAt: candidate.expiresAt,
      warehouse: candidate.warehouse,
      station: candidate.station,
      browser: candidate.browser ?? 'Web browser',
      user: candidate.user,
      status: 'Waiting',
      scans: [],
      sample: false,
    };
    pairingRelay.set(session.id, session);
    response.status(201).json(session);
  });

  app.get('/api/pairing/lookup', (request, response) => {
    expireRelaySessions();
    const code = typeof request.query.code === 'string' ? request.query.code.trim() : '';
    const session = [...pairingRelay.values()].find((item) => (item.shortCode === code || item.token === code) && item.status === 'Waiting');
    if (!session) {
      response.status(404).json({ error: 'Pairing code is invalid, expired, or already used.' });
      return;
    }
    response.json(session);
  });

  app.get('/api/pairing/sessions/:id', (request, response) => {
    expireRelaySessions();
    const session = pairingRelay.get(request.params.id);
    if (!session) {
      response.status(404).json({ error: 'Pairing session not found.' });
      return;
    }
    response.json(session);
  });

  app.post('/api/pairing/sessions/:id/connect', (request, response) => {
    expireRelaySessions();
    const session = pairingRelay.get(request.params.id);
    const code = typeof request.body?.code === 'string' ? request.body.code.trim() : '';
    if (!session || session.status !== 'Waiting' || (session.shortCode !== code && session.token !== code)) {
      response.status(409).json({ error: 'Pairing code is invalid, expired, or already used.' });
      return;
    }
    const connected: RelayPairingSession = { ...session, phoneName: 'Mobile browser', status: 'Connected' };
    pairingRelay.set(session.id, connected);
    response.json(connected);
  });

  app.patch('/api/pairing/sessions/:id/status', (request, response) => {
    expireRelaySessions();
    const session = pairingRelay.get(request.params.id);
    const status = request.body?.status as RelayPairingSession['status'] | undefined;
    if (!session || !status || !['Connected', 'Paused', 'Ended'].includes(status)) {
      response.status(400).json({ error: 'Invalid pairing status update.' });
      return;
    }
    const updated = { ...session, status };
    pairingRelay.set(session.id, updated);
    response.json(updated);
  });

  app.post('/api/pairing/sessions/:id/scans', (request, response) => {
    expireRelaySessions();
    const session = pairingRelay.get(request.params.id);
    const scan = request.body?.scan as RelayScan | undefined;
    if (!session || session.status !== 'Connected' || !scan?.id || !scan.idempotencyKey || !scan.code) {
      response.status(400).json({ error: 'Invalid scan relay request.' });
      return;
    }
    const scans = session.scans.some((item) => item.idempotencyKey === scan.idempotencyKey) ? session.scans : [scan, ...session.scans].slice(0, 100);
    const selectedRecord = request.body?.selectedRecord as RelayPairingSession['selectedRecord'];
    const updated = { ...session, scans, selectedRecord: selectedRecord ?? session.selectedRecord };
    pairingRelay.set(session.id, updated);
    response.status(201).json(updated);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDirectory = path.join(appDirectory, 'dist');
    app.use(express.static(distDirectory));
    app.get('*', (_request, response) => {
      response.sendFile(path.join(distDirectory, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      appType: 'spa',
      server: {
        hmr: { server: httpServer },
        middlewareMode: true,
      },
    });

    app.use(vite.middlewares);
  }

  httpServer.listen(port, host, () => {
    const address = httpServer.address();
    const activePort = typeof address === 'object' && address ? address.port : port;
    const localHost = host === '0.0.0.0' || host === '::' ? 'localhost' : host;

    console.log(`Server running at http://${localHost}:${activePort}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start development server:', error);
  process.exitCode = 1;
});
