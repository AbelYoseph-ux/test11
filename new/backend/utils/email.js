const sgMail = require('@sendgrid/mail');

let configured = false;
function ensureConfigured() {
  if (!configured) {
    if (!process.env.SENDGRID_API_KEY) {
      throw new Error('SENDGRID_API_KEY is not set');
    }
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    configured = true;
  }
}

/**
 * Sends a simple alert email to the store owner when an item is scanned
 * and checked out by a worker. Failures are caught by the caller so a
 * flaky email provider never blocks the inventory update itself.
 */
async function sendScanAlertEmail({ toEmail, itemName, barcode, workerName, stockAfter, price }) {
  ensureConfigured();

  const time = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  const msg = {
    to: toEmail,
    from: {
      email: process.env.SENDGRID_FROM_EMAIL,
      name: process.env.SENDGRID_FROM_NAME || 'Inventory Tracker',
    },
    subject: `Item checked out: ${itemName}`,
    text: `${itemName} (barcode ${barcode}) was scanned and checked out by ${workerName} at ${time}. Remaining stock: ${stockAfter}.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px;">
        <h2 style="color:#7c3aed;">Item Checked Out</h2>
        <p><strong>${itemName}</strong> was just scanned and checked out.</p>
        <table style="width:100%; border-collapse: collapse;">
          <tr><td style="padding:4px 0; color:#666;">Worker</td><td>${workerName}</td></tr>
          <tr><td style="padding:4px 0; color:#666;">Barcode</td><td>${barcode}</td></tr>
          <tr><td style="padding:4px 0; color:#666;">Price</td><td>$${Number(price).toFixed(2)}</td></tr>
          <tr><td style="padding:4px 0; color:#666;">Remaining stock</td><td>${stockAfter}</td></tr>
          <tr><td style="padding:4px 0; color:#666;">Time</td><td>${time}</td></tr>
        </table>
        <p style="margin-top:16px; font-size:12px; color:#999;">Sent automatically by Inventory Tracker.</p>
      </div>
    `,
  };

  await sgMail.send(msg);
}

module.exports = { sendScanAlertEmail };
