import { chromium } from 'playwright';

const context = await chromium.launchPersistentContext('/root/work/adapthealth/app/.chromium-profile', {
  executablePath: '/root/work/adapthealth/app/.playwright/chromium-1187/chrome-linux/chrome', headless: true,
  viewport: { width: 1440, height: 1000 }, args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--password-store=basic','--use-mock-keychain'],
});
const errors = [];
const watch = (page, label) => {
  page.on('pageerror', (error) => errors.push(`${label} pageerror: ${error.stack ?? error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${label} response ${response.status()}: ${response.url()}`); });
};

const page = context.pages()[0] ?? await context.newPage(); watch(page, 'desktop');
await page.goto('http://127.0.0.1:3000');
await page.getByRole('heading', { name: 'Operations Dashboard', exact: true }).waitFor();
await page.screenshot({ path: 'screenshots/batch1-desktop-operations.png', fullPage: true });

await page.getByRole('button', { name: 'Scan & Intake' }).click();
await page.getByRole('heading', { name: 'Scan & Intake' }).waitFor();
await page.getByRole('tab', { name: 'Manual' }).click();
await page.getByLabel('Serial number *').waitFor();
await page.screenshot({ path: 'screenshots/batch1-desktop-intake.png', fullPage: true });

await page.getByRole('button', { name: 'Boxes' }).click();
await page.getByRole('heading', { name: 'Boxes' }).waitFor();
await page.getByRole('button', { name: 'Generate Box Label' }).click();
await page.getByRole('heading', { name: '4×6 Warehouse Box Label' }).waitFor();
await page.screenshot({ path: 'screenshots/batch1-box-label.png', fullPage: true });
await page.getByRole('button', { name: 'Close label preview' }).click();

await page.getByRole('button', { name: 'Transfers' }).click();
await page.getByRole('heading', { name: 'Transfer Ledger' }).waitFor();
await page.screenshot({ path: 'screenshots/batch1-desktop-transfers.png', fullPage: true });

await page.getByRole('button', { name: 'Activity' }).click();
await page.getByRole('heading', { name: 'Warehouse Activity' }).waitFor();
await page.getByLabel('Search all event fields').fill('box');
await page.screenshot({ path: 'screenshots/batch1-desktop-activity.png', fullPage: true });

await page.getByRole('button', { name: 'Reports' }).click();
await page.getByRole('heading', { name: 'Reports' }).waitFor();
await page.getByRole('button', { name: 'Cleaning', exact: true }).click();
await page.screenshot({ path: 'screenshots/batch1-desktop-reports.png', fullPage: true });

await page.getByRole('button', { name: 'Settings', exact: true }).click();
await page.getByRole('heading', { name: 'Settings' }).waitFor();
await page.getByRole('button', { name: 'Pairing' }).click();
await page.getByRole('button', { name: 'Create single-use pairing code' }).click();
await page.getByText('Six-digit fallback').waitFor();
await page.screenshot({ path: 'screenshots/batch1-desktop-pairing.png', fullPage: true });

const mobile = await context.newPage(); watch(mobile, 'mobile'); await mobile.setViewportSize({ width: 390, height: 844 }); await mobile.goto('http://127.0.0.1:3000');
await mobile.getByRole('heading', { name: 'Operations', exact: true }).waitFor();
const mobileOperations = await mobile.getByRole('heading', { name: 'Operations', exact: true }).isVisible();
await mobile.screenshot({ path: 'screenshots/batch1-mobile-operations.png', fullPage: true });
await mobile.getByRole('button', { name: 'Scan' }).click();
await mobile.getByRole('heading', { name: 'Scan', exact: true }).waitFor();
await mobile.getByRole('button', { name: 'Transfer', exact: true }).click();
await mobile.getByRole('button', { name: 'Open Transfer Workflow' }).click();
await mobile.getByRole('heading', { name: 'Transfer', exact: true }).waitFor();
await mobile.screenshot({ path: 'screenshots/batch1-mobile-transfer.png', fullPage: true });

console.log(JSON.stringify({ desktopOperations: await page.getByText('Settings', { exact: true }).count() >= 1, mobileOperations, screenshots: 9, errors }, null, 2));
await context.close();
if (errors.length) process.exitCode = 1;
