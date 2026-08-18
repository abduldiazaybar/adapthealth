import { chromium } from 'playwright';

const libraryPath = '/root/work/adapthealth/app/.browser-libs/root/usr/lib/aarch64-linux-gnu:/root/work/adapthealth/app/.browser-libs/root/lib/aarch64-linux-gnu';
const context = await chromium.launchPersistentContext('/root/work/adapthealth/app/.chromium-profile-appwrite', {
  executablePath: '/root/work/adapthealth/app/.playwright/chromium-1187/chrome-linux/chrome',
  headless: true,
  viewport: { width: 1440, height: 900 },
  env: { ...process.env, LD_LIBRARY_PATH: libraryPath, FONTCONFIG_FILE: '/root/work/adapthealth/app/.playwright-deps/fonts.conf' },
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--password-store=basic', '--use-mock-keychain'],
});
await context.setDefaultTimeout(30_000);
const page = context.pages()[0] ?? await context.newPage();
const errors = [];
const cloudWrites = [];
const cloudFailures = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error' && !message.text().includes('401')) errors.push(`console: ${message.text()}`);
});
page.on('response', (response) => {
  if (response.url().includes('nyc.cloud.appwrite.io') && response.request().method() === 'POST' && response.url().includes('/storage/')) cloudWrites.push(response.status());
  if (response.url().includes('nyc.cloud.appwrite.io') && response.status() >= 400 && response.status() !== 401) cloudFailures.push(`${response.status()} ${response.request().method()} ${response.url()}`);
});

await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
await page.getByText('Operations', { exact: true }).first().waitFor({ state: 'visible' });
await page.getByRole('button', { name: 'Settings', exact: true }).click();
await page.getByRole('button', { name: 'Integrations', exact: true }).click();
try {
  await page.getByText(/Synced with a guest session|Synced as/).waitFor({ state: 'visible', timeout: 30_000 });
} catch (error) {
  console.error(JSON.stringify({ body: (await page.locator('body').innerText()).slice(-3000), cloudWrites, cloudFailures, errors }, null, 2));
  throw error;
}
await page.screenshot({ path: '/root/work/adapthealth/app/screenshots/approved-design/appwrite-cloud-desktop-1440x900.png', fullPage: true });

await page.getByRole('button', { name: 'Locations', exact: true }).click();
const locationName = `Cloud Test ${Date.now()}`;
await page.getByLabel('New location').fill(locationName);
await page.getByRole('button', { name: 'Add', exact: true }).click();
await page.getByText(locationName, { exact: true }).waitFor({ state: 'visible' });
await page.waitForFunction(() => document.body.innerText.includes('Synced'), undefined, { timeout: 30_000 });
await page.waitForTimeout(2500);
if (!cloudWrites.some((status) => status === 201)) throw new Error(`No successful Appwrite storage write observed: ${cloudWrites.join(',')}`);

await page.evaluate(() => localStorage.removeItem('adapthealth-warehouse-demo-v4'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.getByText('Operations', { exact: true }).first().waitFor({ state: 'visible' });
await page.getByRole('button', { name: 'Settings', exact: true }).click();
await page.getByRole('button', { name: 'Locations', exact: true }).click();
await page.getByText(locationName, { exact: true }).waitFor({ state: 'visible', timeout: 30_000 });

const fallbackSession = await page.evaluate(() => localStorage.getItem('cookieFallback'));
if (!fallbackSession) throw new Error('Appwrite did not create a browser session fallback.');
await context.addInitScript((session) => {
  if (location.origin === 'https://suspension-launch-technical-physiology.trycloudflare.com') {
    localStorage.setItem('cookieFallback', session);
    localStorage.removeItem('adapthealth-warehouse-demo-v4');
  }
}, fallbackSession);
const remotePage = await context.newPage();
remotePage.on('pageerror', (error) => errors.push(`remote pageerror: ${error.message}`));
remotePage.on('console', (message) => {
  if (message.type() === 'error' && !message.text().includes('401')) errors.push(`remote console: ${message.text()}`);
});
await remotePage.goto('https://suspension-launch-technical-physiology.trycloudflare.com', { waitUntil: 'domcontentloaded' });
await remotePage.getByText('Operations', { exact: true }).first().waitFor({ state: 'visible' });
await remotePage.getByRole('button', { name: 'Settings', exact: true }).click();
await remotePage.getByRole('button', { name: 'Locations', exact: true }).click();
await remotePage.getByText(locationName, { exact: true }).waitFor({ state: 'visible', timeout: 30_000 });

const realtimeLocation = `Realtime Test ${Date.now()}`;
await page.getByLabel('New location').fill(realtimeLocation);
await page.getByRole('button', { name: 'Add', exact: true }).click();
await remotePage.getByText(realtimeLocation, { exact: true }).waitFor({ state: 'visible', timeout: 30_000 });
await remotePage.screenshot({ path: '/root/work/adapthealth/app/screenshots/approved-design/appwrite-realtime-cloudflare-desktop-1440x900.png', fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: 'domcontentloaded' });
await page.getByRole('button', { name: 'Scan', exact: true }).click();
await page.getByText(/Synced with a guest session|Synced as/).waitFor({ state: 'visible', timeout: 30_000 });
await page.screenshot({ path: '/root/work/adapthealth/app/screenshots/approved-design/appwrite-cloud-mobile-390x844.png', fullPage: true });

const cleanedTestSnapshots = await page.evaluate(async () => {
  const endpoint = 'https://nyc.cloud.appwrite.io/v1';
  const projectId = '6a7a00980020099b4244';
  const bucketId = '6a7a01e90023f3e33aa6';
  const fallback = localStorage.getItem('cookieFallback') ?? '';
  const headers = { 'X-Appwrite-Project': projectId, 'X-Fallback-Cookies': fallback };
  const response = await fetch(`${endpoint}/storage/buckets/${bucketId}/files?total=false`, { headers });
  if (!response.ok) throw new Error(`Unable to list Appwrite smoke snapshots (${response.status}).`);
  const listed = await response.json();
  const testFiles = listed.files.filter((file) => file.name === 'adapthealth-warehouse-state-v4.json');
  for (const file of testFiles) {
    const deleted = await fetch(`${endpoint}/storage/buckets/${bucketId}/files/${file.$id}`, { method: 'DELETE', headers });
    if (!deleted.ok) throw new Error(`Unable to clean Appwrite smoke snapshot (${deleted.status}).`);
  }
  return testFiles.length;
});

const result = { locationRestoredFromCloud: true, crossOriginRealtime: true, cloudWrites, cleanedTestSnapshots, errors };
console.log(JSON.stringify(result, null, 2));
await context.close();
if (errors.length) process.exitCode = 1;
