import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const output = 'screenshots/approved-design';
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
    ?? '/root/work/adapthealth/app/.playwright/chromium-1187/chrome-linux/chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});
const errors = [];
const watch = (page, label) => {
  page.on('pageerror', (error) => errors.push(`${label} pageerror: ${error.stack ?? error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${label} response ${response.status()}: ${response.url()}`); });
};

const desktopContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const desktop = await desktopContext.newPage(); watch(desktop, 'desktop');
await desktop.goto('http://127.0.0.1:3000', { waitUntil: 'commit' });
await desktop.getByRole('heading', { name: 'Operations Dashboard' }).waitFor();
await desktop.screenshot({ path: `${output}/desktop-operations-1440x900.png` });

await desktop.getByRole('button', { name: 'Scan & Intake' }).click();
await desktop.getByRole('heading', { name: 'Scan & Intake' }).waitFor();
await desktop.screenshot({ path: `${output}/desktop-scan-intake-1440x900.png` });

await desktop.getByRole('button', { name: 'Boxes', exact: true }).click();
await desktop.getByRole('heading', { name: 'Boxes', exact: true }).waitFor();
await desktop.screenshot({ path: `${output}/desktop-boxes-1440x900.png` });
await desktop.getByLabel('Global warehouse search').fill('23251105870');
await desktop.getByLabel('Global warehouse search').press('Enter');
await desktop.getByRole('heading', { name: 'Machine Record', exact: true }).waitFor();
await desktop.screenshot({ path: `${output}/desktop-machine-record-1440x900.png` });
await desktop.getByRole('button', { name: 'Edit Current Status' }).click();
await desktop.getByRole('button', { name: 'Send to Cleaning' }).click();
await desktop.getByRole('heading', { name: 'Cleaning Intake', exact: true }).waitFor();
await desktop.screenshot({ path: `${output}/desktop-cleaning-1440x900.png` });
await desktop.getByRole('button', { name: 'Boxes', exact: true }).click();
await desktop.getByRole('button', { name: 'Generate Box Label' }).click();
await desktop.getByRole('heading', { name: '4×6 Warehouse Box Label' }).waitFor();
await desktop.screenshot({ path: `${output}/desktop-box-label-1440x900.png` });
await desktop.getByRole('button', { name: 'Close label preview' }).click();

await desktop.getByRole('button', { name: 'Activity', exact: true }).click();
await desktop.getByRole('heading', { name: 'Warehouse Activity' }).waitFor();
await desktop.screenshot({ path: `${output}/desktop-activity-1440x900.png` });

await desktop.getByRole('button', { name: 'Settings', exact: true }).click();
await desktop.getByRole('heading', { name: 'Settings' }).waitFor();
await desktop.getByRole('button', { name: 'Pairing' }).click();
if (await desktop.getByRole('button', { name: 'Create single-use pairing code' }).isVisible()) await desktop.getByRole('button', { name: 'Create single-use pairing code' }).click();
await desktop.screenshot({ path: `${output}/desktop-pairing-1440x900.png` });

const desktopMetrics = await desktop.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  background: getComputedStyle(document.body).backgroundColor,
  fontFamily: getComputedStyle(document.querySelector('.app-shell') ?? document.body).fontFamily,
  operationsText: document.body.textContent?.includes('Operations'),
}));
await desktopContext.close();

const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const mobile = await mobileContext.newPage(); watch(mobile, 'mobile');
await mobile.goto('http://127.0.0.1:3000', { waitUntil: 'commit' });
await mobile.getByRole('heading', { name: 'Operations', exact: true }).waitFor();
const mobileOperationsVisible = await mobile.getByRole('heading', { name: 'Operations', exact: true }).isVisible();
await mobile.screenshot({ path: `${output}/mobile-operations-390x844.png` });

await mobile.getByRole('button', { name: 'Scan', exact: true }).click();
await mobile.getByRole('heading', { name: 'Scan', exact: true }).waitFor();
await mobile.screenshot({ path: `${output}/mobile-scan-390x844.png` });

await mobile.getByRole('button', { name: 'Boxes', exact: true }).click();
await mobile.getByRole('heading', { name: 'Boxes', exact: true }).waitFor();
await mobile.getByText('BX-615582', { exact: true }).first().click();
await mobile.screenshot({ path: `${output}/mobile-box-detail-390x844.png` });
await mobile.getByRole('button', { name: 'Generate Box Label' }).click();
await mobile.getByRole('heading', { name: '4×6 Warehouse Box Label' }).waitFor();
await mobile.screenshot({ path: `${output}/mobile-box-label-390x844.png` });
await mobile.getByRole('button', { name: 'Close label preview' }).click();
await mobile.getByRole('button', { name: 'SN: 23251105870', exact: true }).click();
await mobile.getByRole('heading', { name: 'Machine Record', exact: true }).waitFor();
await mobile.screenshot({ path: `${output}/mobile-machine-record-390x844.png` });
await mobile.getByRole('button', { name: 'Start Cleaning' }).click();
await mobile.getByRole('heading', { name: 'Cleaning Intake', exact: true }).waitFor();
await mobile.screenshot({ path: `${output}/mobile-cleaning-390x844.png` });

await mobile.getByRole('button', { name: 'Activity', exact: true }).click();
await mobile.getByRole('heading', { name: 'Activity', exact: true }).waitFor();
await mobile.screenshot({ path: `${output}/mobile-activity-390x844.png` });

await mobile.getByRole('button', { name: 'Scan', exact: true }).click();
await mobile.getByRole('button', { name: 'Transfer', exact: true }).click();
await mobile.getByRole('button', { name: 'Open Transfer Workflow' }).click();
await mobile.getByRole('heading', { name: 'Transfer', exact: true }).waitFor();
await mobile.screenshot({ path: `${output}/mobile-transfer-390x844.png` });

const mobileMetrics = await mobile.evaluate((operationsVisible) => ({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  background: getComputedStyle(document.body).backgroundColor,
  fontFamily: getComputedStyle(document.querySelector('.mobile-shell') ?? document.body).fontFamily,
  operationsText: operationsVisible,
}), mobileOperationsVisible);

console.log(JSON.stringify({ desktopMetrics, mobileMetrics, screenshots: 16, errors }, null, 2));
await mobileContext.close(); await browser.close();
if (errors.length || desktopMetrics.scrollWidth > desktopMetrics.clientWidth || mobileMetrics.scrollWidth > mobileMetrics.clientWidth) process.exitCode = 1;
