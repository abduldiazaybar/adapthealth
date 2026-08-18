import { chromium } from 'playwright';

const context = await chromium.launchPersistentContext('/root/work/adapthealth/app/.chromium-profile-workflows', {
  executablePath: '/root/work/adapthealth/app/.playwright/chromium-1187/chrome-linux/chrome', headless: true,
  viewport: { width: 1440, height: 1000 }, args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--password-store=basic','--use-mock-keychain'],
});
const errors = [];
const dismissToasts = async (page) => {
  const dismiss = page.getByRole('button', { name: /^Dismiss / });
  while (await dismiss.count()) await dismiss.first().click({ force: true }).catch(() => undefined);
};
const watch = (page, label) => {
  page.on('pageerror', (error) => errors.push(`${label} pageerror: ${error.stack ?? error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${label} response ${response.status()}: ${response.url()}`); });
};
const desktop = context.pages()[0] ?? await context.newPage(); watch(desktop, 'desktop');
desktop.on('console', (msg) => { const t = msg.text(); if (t.startsWith('RPS') || t.includes('Accepted') || t.includes('scan')) console.log('DCON', t.slice(0, 160)); });
desktop.on('pageerror', (err) => console.log('DERR', String(err).slice(0, 200)));
desktop.on('dialog', (dialog) => dialog.accept());
await desktop.addInitScript(() => { localStorage.removeItem('adapthealth-warehouse-demo-v4'); localStorage.removeItem('adapthealth-gudid-cache-v1'); });
await desktop.goto('http://127.0.0.1:3000');
await desktop.getByRole('heading', { name: 'Operations Dashboard', exact: true }).waitFor();

// Correct UDI -> complete intake -> cleaning.
await desktop.getByRole('button', { name: 'Scan & Intake' }).click();
await desktop.getByLabel('Scanned barcode').fill('(01)00619498395170(10)1855579(21)99999999991');
await desktop.getByRole('button', { name: 'Process Scan' }).click();
await desktop.getByRole('heading', { name: 'AirSense 11 AutoSet' }).waitFor();
await desktop.getByLabel('DN device number').fill('DN-991');
await desktop.getByLabel('Run hours').fill('1201');
await desktop.getByRole('button', { name: 'Confirm Machine' }).click();
await desktop.getByText('Machine Audit Trail').waitFor();
await desktop.getByRole('button', { name: 'Edit Current Status' }).click();
await desktop.getByRole('button', { name: 'Send to Cleaning' }).click();
await desktop.getByRole('heading', { name: 'Cleaning Intake' }).waitFor();
await desktop.getByPlaceholder('Add condition, odor, missing parts, or other notes').fill('Workflow test; normal wear, no odor.');
await desktop.getByRole('button', { name: 'Confirm Cleaning' }).click();
await desktop.getByRole('button', { name: 'Create first box' }).click();
await desktop.getByRole('heading', { name: 'Boxes' }).waitFor();

// Unlimited box membership and verification.
await desktop.getByRole('button', { name: 'Create Box' }).click();
const boxId = (await desktop.locator('section').getByText(/^BX-\d{6}$/).first().textContent())?.trim();
if (!boxId) throw new Error('New box ID was not rendered');
await desktop.locator('select').filter({ has: desktop.locator('option', { hasText: 'Select unboxed machine' }) }).selectOption('99999999991');
await desktop.getByRole('button', { name: 'Add Device' }).click();
await desktop.getByText('99999999991', { exact: true }).first().waitFor();
await desktop.getByPlaceholder('Discrepancy notes (optional)').fill('Physical serial and DN verified.');
await desktop.getByRole('button', { name: 'I verified the physical box contents' }).click();
await desktop.screenshot({ path: 'screenshots/workflow-box-record.png', fullPage: true });

// Draft, transfer-session verification, manifest freeze, email preview.
await desktop.getByRole('button', { name: 'Transfers' }).click();
await desktop.getByRole('button', { name: 'Create transfer' }).click();
await desktop.getByLabel('Requested usable machines').fill('1');
await desktop.getByRole('button', { name: 'Create Draft' }).click();
const transferId = (await desktop.locator('section').getByText(/^TR-\d{4}-\d{4}-\d{2}$/).first().textContent())?.trim();
await desktop.getByPlaceholder('Scan or search BX-...').fill(boxId);
await desktop.getByRole('button', { name: 'Verify for Transfer' }).click();
await desktop.getByRole('button', { name: 'Add', exact: true }).click();
for (const label of ['All boxes reviewed','Physical contents verified','Warranty units excluded']) await desktop.getByLabel(label).check();
await desktop.getByLabel(/Destination verified/).check();
await desktop.getByRole('button', { name: 'Confirm & Send Email' }).click();
await desktop.getByText('Immutable Manifest Snapshot').waitFor();
await desktop.getByText('99999999991', { exact: true }).first().waitFor();
await desktop.screenshot({ path: 'screenshots/workflow-transfer-confirmed.png', fullPage: true });
await desktop.getByRole('button', { name: 'Mark Awaiting Receipt' }).click();
await desktop.locator('span').filter({ hasText: /^Awaiting Receipt$/ }).first().waitFor();
await desktop.getByRole('button', { name: /Confirm Receipt at Plainview/ }).click();
await desktop.locator('span').filter({ hasText: /^Received$/ }).first().waitFor();
await desktop.getByPlaceholder('Reason and correction').fill('Receipt carton note appended; frozen manifest remains unchanged.');
await desktop.getByRole('button', { name: 'Append Amendment' }).click();
await desktop.getByText('Transfer amendment appended').last().waitFor();
await desktop.getByRole('button', { name: 'Boxes', exact: true }).click();
await desktop.getByRole('button', { name: `Remove 99999999991` }).click();

// Wrong and irrelevant scans expose visible guidance without fabricated model.
await desktop.getByRole('button', { name: 'Scan & Intake' }).click();
await desktop.getByLabel('Scanned barcode').fill('88888888888');
await desktop.getByRole('button', { name: 'Process Scan' }).click();
await desktop.getByRole('heading', { name: 'Wrong barcode scanned', level: 3 }).waitFor();
await desktop.getByText('Serial 88888888888 retained.').waitFor();
await desktop.screenshot({ path: 'screenshots/workflow-wrong-barcode.png', fullPage: true });
await desktop.getByRole('button', { name: 'Try Again' }).click();

// Desktop pairing + phone identity review + shared scan feed.
await desktop.getByRole('button', { name: 'Settings', exact: true }).click();
await desktop.getByRole('button', { name: 'Pairing' }).click();
await desktop.getByRole('button', { name: 'Create single-use pairing code' }).click();
const pairCode = (await desktop.locator('p.font-mono.text-4xl').textContent())?.trim();
if (!pairCode) throw new Error('Pairing code missing');
const mobile = await context.newPage(); watch(mobile, 'mobile'); await mobile.setViewportSize({ width: 390, height: 844 }); await mobile.goto('http://127.0.0.1:3000');
mobile.on('console', (msg) => { const t = msg.text(); if (t.startsWith('RPS') || t.includes('Accepted') || t.includes('scan')) console.log('MCON', t.slice(0, 160)); });
mobile.on('pageerror', (err) => console.log('MERR', String(err).slice(0, 200)));
mobile.on('dialog', (dialog) => dialog.accept());
await mobile.getByRole('button', { name: 'Scan', exact: true }).click();
await mobile.getByPlaceholder('Six-digit code or QR token').fill(pairCode);
await mobile.getByRole('button', { name: 'Review Computer' }).click();
await mobile.getByText('Confirm this computer').waitFor();
await mobile.getByText('Bronx Station 04').waitFor();
await mobile.getByRole('button', { name: 'Confirm & Join Session' }).click();
await mobile.getByText('Connected to Bronx Station 04').waitFor();
await desktop.getByText('Mobile browser').waitFor();
await dismissToasts(mobile);
await mobile.getByLabel('Machine barcode').fill('99999999991');
await mobile.getByRole('button', { name: 'Process Machine Scan' }).click();
await desktop.getByText('99999999991', { exact: true }).last().waitFor();
await desktop.screenshot({ path: 'screenshots/workflow-paired-live-feed.png', fullPage: true });
await mobile.screenshot({ path: 'screenshots/workflow-mobile-paired-scan.png', fullPage: true });

// Offline queue/replay, duplicate protection, pause/resume/revoke, and paired print result sharing.
await context.setOffline(true);
await mobile.evaluate(() => Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => false }));
await dismissToasts(mobile);
await mobile.waitForTimeout(3200);
await mobile.getByLabel('Machine barcode').fill('99999999991');
await mobile.getByRole('button', { name: 'Process Machine Scan' }).click();
await desktop.getByText('Pending', { exact: true }).last().waitFor();
await mobile.waitForTimeout(750);
await context.setOffline(false);
await mobile.evaluate(() => Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => true }));
await mobile.evaluate(() => window.dispatchEvent(new Event('online')));
await mobile.waitForTimeout(600);
let s3Attempt = -1;
for (let attempt = 0; attempt < 6; attempt++) {
  s3Attempt = attempt;
  console.log('DEBUG s3 attempt', attempt, 'view:', await mobile.evaluate(() => document.querySelector('h1')?.textContent ?? document.querySelector('h2')?.textContent ?? '?'));
  await mobile.getByRole('button', { name: 'Scan', exact: true }).click().catch((e) => console.log('DEBUG s3 scantab click err:', String(e).slice(0, 80)));
  await dismissToasts(mobile);
  try {
    await mobile.getByLabel('Machine barcode').fill('99999999991');
    await mobile.getByRole('button', { name: 'Process Machine Scan' }).click({ timeout: 3000 });
    console.log('DEBUG s3 click ok attempt', attempt);
    break;
  } catch (e) { console.log('DEBUG s3 attempt', attempt, 'err:', String(e).slice(0, 100)); }
}
console.log('DEBUG s3 last attempt:', s3Attempt);
try { await mobile.getByText('Duplicate', { exact: true }).last().waitFor({ timeout: 15000 }); } catch (e) {
  console.log('DEBUG scans:', JSON.stringify(await mobile.evaluate(() => { const d = JSON.parse(localStorage.getItem('adapthealth-warehouse-demo-v4') || '{}'); return (d.pairingSessions||[]).map(p => ({ st: p.status, scans: (p.scans||[]).map(s => ({ c: s.code, st: s.status, ts: s.timestamp, m: s.message })) })); })));
  console.log('DEBUG s3 click attempts ran; mobile text tail:', JSON.stringify((await mobile.locator('body').innerText()).slice(-400)));
  throw e;
}
await mobile.getByText('Resent after connection restored').waitFor();
await mobile.getByRole('button', { name: 'Pause scans' }).click();
await mobile.getByRole('button', { name: 'Resume scans' }).click();
await mobile.getByRole('button', { name: 'Boxes', exact: true }).click();
await mobile.getByRole('button', { name: new RegExp(boxId) }).first().click();
await mobile.getByRole('button', { name: 'Generate Box Label' }).click();
await mobile.getByRole('button', { name: 'Download ZPL' }).click();
await mobile.getByRole('button', { name: 'Email Label' }).click();
await mobile.getByRole('button', { name: 'Queue Printer Job' }).click();
await mobile.getByRole('button', { name: 'Generate Box Label' }).click();
await mobile.getByRole('button', { name: 'Queue Printer Job' }).click();
await mobile.getByRole('button', { name: 'Scan', exact: true }).click();
await mobile.getByText(`Printer: ${boxId} — Queued`).waitFor();
await mobile.getByRole('button', { name: 'End session' }).click();
await mobile.waitForFunction(() => JSON.parse(localStorage.getItem('adapthealth-warehouse-demo-v4') || '{}').pairingSessions.some((item) => item.status === 'Ended'));
await mobile.screenshot({ path: 'screenshots/workflow-pairing-offline-print.png', fullPage: true });

const persisted = await desktop.evaluate(() => JSON.parse(localStorage.getItem('adapthealth-warehouse-demo-v4') || '{}'));
const createdMachine = persisted.machines.find((item) => item.sn === '99999999991');
const confirmedTransfer = persisted.transfers.find((item) => item.id === transferId);
const result = {
  correctUdiCreated: Boolean(createdMachine?.dn === 'DN-991' && createdMachine?.sample === false),
  cleaningStored: persisted.cleaningRecords.some((item) => item.machineSN === '99999999991' && item.runHours === 1201),
  boxHistoryStored: persisted.boxMembershipEvents.some((item) => item.boxId === boxId && item.machineSN === '99999999991' && item.action === 'Added') && persisted.boxMembershipEvents.some((item) => item.boxId === boxId && item.machineSN === '99999999991' && item.action === 'Removed'),
  transferFrozen: Boolean(confirmedTransfer?.snapshot?.some((box) => box.machines.some((item) => item.sn === '99999999991'))),
  receiptAndAmendment: Boolean(confirmedTransfer?.receiptConfirmedAt && confirmedTransfer?.amendments?.length && confirmedTransfer?.auditHistory?.some((item) => item.action === 'Transfer amendment appended')),
  immutableAfterBoxEdit: Boolean(confirmedTransfer?.snapshot?.some((box) => box.machines.some((item) => item.sn === '99999999991')) && !persisted.boxes.find((item) => item.id === boxId)?.slots.includes('99999999991')),
  emailHonest: persisted.emailRecords.some((item) => item.relatedRecordId === transferId && item.status === 'Draft' && item.error),
  pairingLifecycle: persisted.pairingSessions.some((item) => item.status === 'Ended' && item.scans.some((scan) => scan.status === 'Accepted' && scan.message.includes('Resent')) && item.scans.some((scan) => scan.status === 'Duplicate')),
  pairedPrintAndReprint: persisted.printerJobs.filter((item) => item.recordId === boxId && item.pairedSessionId).length >= 2,
  labelOutputsStored: persisted.emailRecords.some((item) => item.kind === 'Box Label' && item.relatedRecordId === boxId) && persisted.boxes.find((item) => item.id === boxId)?.auditHistory.some((item) => item.action === 'ZPL downloaded'),
  errors,
};
console.log(JSON.stringify(result, null, 2));
await context.close();
if (errors.length || Object.entries(result).some(([key, value]) => key !== 'errors' && value !== true)) process.exitCode = 1;
