import { chromium } from 'playwright';

const context = await chromium.launchPersistentContext('/root/work/adapthealth/app/.chromium-profile-extended', {
  executablePath: '/root/work/adapthealth/app/.playwright/chromium-1187/chrome-linux/chrome', headless: true,
  viewport: { width: 1440, height: 1000 }, args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--password-store=basic','--use-mock-keychain'],
});
const page = context.pages()[0] ?? await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.stack ?? error.message}`));
page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
page.on('response', (response) => { if (response.status() >= 400) errors.push(`response ${response.status()}: ${response.url()}`); });
page.on('dialog', (dialog) => dialog.accept());
await page.addInitScript(() => localStorage.removeItem('adapthealth-warehouse-demo-v4'));
await page.goto('http://127.0.0.1:3000');
await page.getByRole('heading', { name: 'Operations Dashboard', exact: true }).waitFor();

// Not-working intake remains canonical and cleaning records a truthful deletion exception.
await page.getByRole('button', { name: 'Scan & Intake' }).click();
await page.getByRole('tab', { name: 'Manual' }).click();
await page.getByLabel('Serial number *').fill('77777777777');
await page.getByLabel('DN device number *').fill('DN-777');
await page.getByLabel('Run hours *').fill('75');
await page.getByLabel('Exact model *').fill('AirSense 10 AutoSet');
await page.locator('label').filter({ hasText: /^Condition/ }).locator('select').selectOption('Not Working');
await page.locator('label').filter({ hasText: /^Warranty reason/ }).locator('select').selectOption('Cigarette smell');
await page.getByRole('button', { name: 'Save Machine Intake' }).click();
await page.getByText('Manufacturer Warranty', { exact: true }).first().waitFor();
await page.getByRole('button', { name: 'Record Hours' }).click();
await page.getByPlaceholder('Add condition, odor, missing parts, or other notes').fill('Cigarette odor documented; data deletion could not be verified.');
await page.getByRole('button', { name: 'Confirm Cleaning' }).click();

// Manufacturer warranty creation/status history and non-PHI patient replacement.
await page.getByRole('button', { name: 'Warranty RMA' }).click();
await page.getByRole('button', { name: 'New Warranty Case' }).click();
const rmaDialog = page.getByRole('dialog', { name: 'File Manufacturer RMA' });
await rmaDialog.locator('select').nth(0).selectOption('77777777777');
await rmaDialog.locator('select').nth(2).selectOption('Cigarette smell');
await rmaDialog.getByRole('button', { name: 'Create RMA Case' }).click();
await page.getByText('77777777777', { exact: true }).waitFor();
const newRmaButton = page.getByRole('button', { name: /^RMA-2026-/ }).first();
await newRmaButton.click();
await page.getByLabel('Next warranty status').selectOption('Shipped');
await page.getByLabel('Warranty status notes').fill('Sample carrier pickup recorded for workflow validation.');
await page.getByRole('button', { name: 'Append status' }).click();
await page.getByRole('button', { name: 'Patient Replacements' }).click();
await page.getByLabel('Non-PHI case reference').fill('CASE-NONPHI-TEST');
await page.getByLabel('Original serial').fill('23245518802');
await page.getByLabel('Replacement serial').fill('23249011742');
await page.getByLabel('Replacement tracking').fill('1Z-LOCAL-TEST');
await page.getByRole('button', { name: 'Create Replacement' }).click();
await page.getByText('CASE-NONPHI-TEST', { exact: true }).waitFor();
await page.screenshot({ path: 'screenshots/workflow-warranty-history.png', fullPage: true });

// Digest/email adapter, reports, integration validation, and printer status adapter.
await page.getByRole('button', { name: 'Reports' }).click();
await page.getByRole('button', { name: 'Cleaning', exact: true }).click();
await page.getByRole('button', { name: 'Preview / Run Digest Now' }).click();
await page.getByRole('button', { name: 'Email Records' }).click();
await page.locator('section').filter({ hasText: 'Email preview and stored outputs' }).locator('select').selectOption({ index: 1 });
await page.getByRole('button', { name: 'Attempt Send / Resend via Production Adapter' }).click();
await page.getByText('Delivery: Failed', { exact: false }).waitFor();
await page.screenshot({ path: 'screenshots/workflow-email-records.png', fullPage: true });

await page.getByRole('button', { name: 'Settings', exact: true }).click();
await page.getByLabel('High-hours threshold').fill('950');
await page.getByRole('button', { name: 'Save Settings' }).click();
await page.getByRole('button', { name: 'Locations' }).click();
await page.getByLabel('New location').fill('Demo Staging');
await page.locator('form').filter({ has: page.getByLabel('New location') }).getByRole('button', { name: 'Add' }).click();
await page.getByText('Demo Staging', { exact: true }).waitFor();
await page.getByRole('button', { name: 'Users & Models' }).click();
await page.getByLabel('User name').fill('Jamie Test');
await page.getByLabel('User role').fill('Demo Auditor');
await page.locator('form').filter({ has: page.getByLabel('User name') }).getByRole('button', { name: 'Add' }).click();
await page.getByLabel('manufacturer').fill('Demo Medical');
await page.getByLabel('model').fill('Demo PAP 1');
await page.getByLabel('therapyType').fill('CPAP');
await page.getByLabel('deviceIdentifier').fill('01234567890123');
await page.getByRole('button', { name: 'Add model' }).click();
await page.getByLabel('Demo PAP 1 active').uncheck();
await page.getByRole('button', { name: 'Integrations' }).click();
await page.getByLabel('Appwrite endpoint').fill('https://cloud.appwrite.io/v1');
await page.getByLabel('Appwrite project ID').fill('local-ui-project');
await page.getByLabel('Appwrite database ID').fill('local-ui-database');
await page.getByRole('button', { name: 'Validate & Save Adapter Configuration' }).click();
await page.screenshot({ path: 'screenshots/workflow-integrations.png', fullPage: true });
await page.getByRole('button', { name: 'Printer' }).click();
await page.getByRole('button', { name: 'Queue test job' }).click();
await page.getByRole('button', { name: 'Bridge: Printing' }).first().click();
await page.getByRole('button', { name: 'Bridge: Printed' }).first().click();

const data = await page.evaluate(() => JSON.parse(localStorage.getItem('adapthealth-warehouse-demo-v4') || '{}'));
const machine = data.machines.find((item) => item.sn === '77777777777');
const result = {
  unusableRetained: Boolean(machine?.operationalRoute === 'Manufacturer Warranty' && machine?.condition === 'Not Working'),
  truthfulDeletionException: data.cleaningRecords.some((item) => item.machineSN === '77777777777' && item.checklist.dataDeleted === false && item.exceptions.some((value) => value.includes('Unable to verify deletion'))),
  warrantyHistory: data.rmas.some((item) => item.sn === '77777777777' && item.status === 'Shipped' && item.auditHistory.length >= 2),
  noPatientFields: data.patientReplacements.some((item) => item.patientCaseId === 'CASE-NONPHI-TEST') && !JSON.stringify(data.patientReplacements).includes('patientName'),
  digestStored: data.dailyCleaningReports.length > 0 && data.emailRecords.some((item) => item.kind === 'Cleaning Digest' && item.status === 'Failed'),
  settingsStored: data.settings.highHoursThreshold === 950 && data.settings.appwriteDatabaseId === 'local-ui-database' && data.locations.includes('Demo Staging') && data.users.some((item) => item.name === 'Jamie Test' && !item.sample) && data.models.some((item) => item.model === 'Demo PAP 1' && !item.active),
  printerStatus: data.printerJobs.some((item) => item.recordId === 'TEST-LABEL' && item.status === 'Printed'),
  errors,
};
console.log(JSON.stringify(result, null, 2));
await context.close();
if (errors.length || Object.entries(result).some(([key, value]) => key !== 'errors' && !value)) process.exitCode = 1;
