import { Resend } from 'resend';

// Use environment variable if available, else a dummy key
const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy');

export const emailRecords: any[] = [];

export async function sendDailyCleaningDigest(records: any[]) {
  if (records.length === 0) return null;

  const htmlBody = `
    <h2>Daily Cleaning Digest</h2>
    <p>Total units processed today: ${records.length}</p>
    <table border="1" cellpadding="5" style="border-collapse: collapse; text-align: left;">
      <tr>
        <th>Worker</th>
        <th>Serial</th>
        <th>Model</th>
        <th>DN</th>
        <th>Hours</th>
        <th>Cleaning Completion</th>
        <th>Exceptions</th>
        <th>Notes</th>
        <th>Warranty Routing</th>
      </tr>
      ${records.map(r => `
        <tr>
          <td>${r.worker}</td>
          <td>${r.sn}</td>
          <td>${r.model}</td>
          <td>${r.dn}</td>
          <td>${r.hours}</td>
          <td>${r.completion}</td>
          <td>${r.exceptions}</td>
          <td>${r.notes}</td>
          <td>${r.warrantyRouting}</td>
        </tr>
      `).join('')}
    </table>
  `;

  const emailPayload = {
    from: 'AdaptHealth Warehouse <noreply@adapthealth-warehouse.com>',
    to: ['freddy.cassinelli@adapthealth.com'],
    subject: `Daily Cleaning Digest - ${new Date().toLocaleDateString()}`,
    html: htmlBody,
  };

  const record = {
    id: `eml-${Date.now()}`,
    recipient: 'freddy.cassinelli@adapthealth.com',
    sentTimestamp: new Date().toISOString(),
    status: 'Sent', // default
    body: htmlBody,
    error: null as string | null
  };

  try {
    if (process.env.RESEND_API_KEY) {
      await resend.emails.send(emailPayload);
      record.status = 'Delivered';
    } else {
      console.log('No RESEND_API_KEY found, simulating email send.');
      record.status = 'Failed';
      record.error = 'Production email provider is not configured.';
    }
  } catch (error: any) {
    record.status = 'Failed';
    record.error = error.message;
  }

  emailRecords.push(record);
  return record;
}
