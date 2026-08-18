import { chromium } from 'playwright';

const context = await chromium.launchPersistentContext('/root/work/adapthealth/app/.chromium-profile', {
  executablePath: '/root/work/adapthealth/app/.playwright/chromium-1187/chrome-linux/chrome',
  headless: true,
  viewport: { width: 1440, height: 1000 },
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--password-store=basic',
    '--use-mock-keychain',
  ],
});
await context.setDefaultTimeout(30_000);
const page = await context.newPage();
const messages = [];

page.on('console', (message) => messages.push(`console.${message.type()}: ${message.text()}`));
page.on('pageerror', (error) => messages.push(`pageerror: ${error.stack ?? error.message}`));
page.on('requestfailed', (request) => messages.push(`requestfailed: ${request.url()} — ${request.failure()?.errorText}`));
page.on('response', (response) => {
  if (response.status() >= 400) messages.push(`response.${response.status()}: ${response.url()}`);
});

const response = await page.goto('http://127.0.0.1:3000', { waitUntil: 'commit', timeout: 30_000 });
let visibleError = null;
try {
  await page.getByText('Operations', { exact: true }).first().waitFor({ state: 'visible', timeout: 15_000 });
} catch (error) {
  visibleError = error instanceof Error ? error.message : String(error);
}
await page.waitForTimeout(500);
const result = {
  status: response?.status(),
  title: await page.title(),
  bodyText: (await page.locator('body').innerText()).slice(0, 4000),
  rootHtml: (await page.locator('#root').innerHTML()).slice(0, 4000),
  operationsCount: await page.getByText('Operations', { exact: true }).count(),
  runtimeErrorCount: await page.locator('#runtime-error').count(),
  visibleError,
  url: page.url(),
  messages,
};
await page.screenshot({ path: '/root/work/adapthealth/app/runtime-dashboard.png', fullPage: true });
console.log(JSON.stringify(result, null, 2));
await context.close();
if (visibleError) process.exitCode = 1;
