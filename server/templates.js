function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function layout({ badge, title, subtitle, rows, messageBlock, footerNote }) {
  const rowsHtml = rows
    .filter((r) => r.value !== undefined && r.value !== null && String(r.value).trim() !== '')
    .map(
      (r) => `
      <tr>
        <td style="padding:11px 14px;border-bottom:1px solid #26262a;color:#9a9aa6;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;width:36%;">${escapeHtml(r.label)}</td>
        <td style="padding:11px 14px;border-bottom:1px solid #26262a;color:#f5f5f7;font-size:14px;font-weight:500;">${escapeHtml(r.value)}</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
  </head>
  <body style="margin:0;padding:0;background:#070709;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f5f5f7;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#070709;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#111115;border:1px solid #24242a;border-top:3px solid #e11d2e;border-radius:14px;overflow:hidden;">
            <tr>
              <td style="padding:26px 28px 18px 28px;border-bottom:1px solid #24242a;background:linear-gradient(135deg,#18090c 0%,#111115 65%);">
                <div style="font-size:18px;font-weight:800;letter-spacing:0.1em;color:#ffffff;">KOVAI <span style="color:#e11d2e;">CARS</span></div>
                <div style="display:inline-block;margin-top:14px;padding:4px 10px;border-radius:999px;background:rgba(225,29,46,0.16);border:1px solid rgba(225,29,46,0.45);color:#ff4d5a;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">${escapeHtml(badge)}</div>
                <h1 style="margin:12px 0 6px 0;font-size:22px;line-height:1.25;color:#ffffff;">${escapeHtml(title)}</h1>
                <p style="margin:0;color:#a1a1aa;font-size:14px;line-height:1.5;">${escapeHtml(subtitle)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background:#0b0b0e;border:1px solid #24242a;border-radius:10px;overflow:hidden;">
                  ${rowsHtml}
                </table>
                ${
                  messageBlock
                    ? `<div style="margin-top:18px;padding:16px;background:#0b0b0e;border-left:3px solid #e11d2e;border-radius:6px;">
                        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:#ff4d5a;margin-bottom:6px;font-weight:700;">Message / Notes</div>
                        <div style="font-size:14px;line-height:1.6;color:#e4e4e7;white-space:pre-line;">${escapeHtml(messageBlock)}</div>
                      </div>`
                    : ''
                }
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;background:#0b0b0e;border-top:1px solid #24242a;color:#71717a;font-size:12px;line-height:1.5;">
                ${escapeHtml(footerNote || 'Kovai Cars Showroom · No. 215, 2nd Floor, Shakthi Nagar, Near ICICI Bank, Ganapathy, Coimbatore - 641006 · Automated SMTP Dispatch')}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildContactEmail(data) {
  const html = layout({
    badge: 'New Contact Enquiry',
    title: data.subject ? `Enquiry: ${data.subject}` : `Customer Enquiry from ${data.name}`,
    subtitle: `Submitted via Kovai Cars website (${data.requestId})`,
    rows: [
      { label: 'Request ID', value: data.requestId },
      { label: 'Customer Name', value: data.name },
      { label: 'Email', value: data.email },
      { label: 'Phone', value: data.phone },
      { label: 'Vehicle of Interest', value: data.carName || 'General Enquiry' },
      { label: 'Submitted At', value: data.submittedAt },
    ],
    messageBlock: data.message,
  });

  const text = [
    `KOVAI CARS — NEW CONTACT ENQUIRY (${data.requestId})`,
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    data.carName ? `Vehicle: ${data.carName}` : null,
    `Submitted: ${data.submittedAt}`,
    '',
    `Message:`,
    data.message,
  ]
    .filter(Boolean)
    .join('\n');

  const autoReply = {
    to: data.email,
    subject: `We received your enquiry — Kovai Cars (${data.requestId})`,
    html: layout({
      badge: 'Confirmation',
      title: `Thanks for reaching out, ${data.name}!`,
      subtitle: 'Our Coimbatore showroom team has received your enquiry and will respond shortly.',
      rows: [
        { label: 'Reference ID', value: data.requestId },
        { label: 'Subject', value: data.subject || data.carName || 'General Enquiry' },
        { label: 'Contact Phone', value: '+91 98422 00112' },
        { label: 'Showroom Hours', value: 'Mon–Sun, 9:30 AM – 8:00 PM IST' },
      ],
      messageBlock: data.message,
      footerNote: 'Kovai Cars · No. 215, 2nd Floor, Shakthi Nagar, Near ICICI Bank, Ganapathy, Coimbatore - 641006. Reply directly to this email if you would like to add details.',
    }),
    text: `Hi ${data.name},\n\nThank you for contacting Kovai Cars! Your enquiry (${data.requestId}) has been received and our team will contact you shortly.\n\n— Kovai Cars Showroom, Coimbatore`,
  };

  return {
    subject: `[Kovai Cars Enquiry] ${data.carName ? data.carName + ' — ' : ''}${data.name}`,
    html,
    text,
    autoReply,
  };
}

export function buildTestDriveEmail(data) {
  const html = layout({
    badge: 'Test Drive Request',
    title: `Test Drive Booking — ${data.carName}`,
    subtitle: `Booking ID ${data.requestId} is pending admin confirmation.`,
    rows: [
      { label: 'Request ID', value: data.requestId },
      { label: 'Selected Vehicle', value: data.carName },
      { label: 'Customer Name', value: data.name },
      { label: 'Phone', value: data.phone },
      { label: 'Email', value: data.email },
      { label: 'Preferred Date', value: data.date },
      { label: 'Preferred Time', value: data.time },
      { label: 'Status', value: 'Pending Confirmation' },
    ],
    messageBlock: data.notes || 'No extra notes provided.',
  });

  const text = [
    `KOVAI CARS — TEST DRIVE BOOKING (${data.requestId})`,
    `Vehicle: ${data.carName}`,
    `Customer: ${data.name}`,
    `Phone: ${data.phone}`,
    `Email: ${data.email}`,
    `Preferred Date & Time: ${data.date} at ${data.time}`,
    data.notes ? `Notes: ${data.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const autoReply = {
    to: data.email,
    subject: `Test Drive Requested: ${data.carName} (${data.requestId})`,
    html: layout({
      badge: 'Booking Received',
      title: `Your test drive is queued, ${data.name}`,
      subtitle: `We are reserving the ${data.carName} for your preferred slot and will confirm by phone shortly.`,
      rows: [
        { label: 'Booking ID', value: data.requestId },
        { label: 'Vehicle', value: data.carName },
        { label: 'Requested Date', value: data.date },
        { label: 'Requested Time', value: data.time },
        { label: 'Status', value: 'Pending' },
      ],
      footerNote: 'Bring a valid driving licence to your appointment. Kovai Cars · No. 215, 2nd Floor, Shakthi Nagar, Near ICICI Bank, Ganapathy, Coimbatore - 641006.',
    }),
    text: `Hi ${data.name},\n\nYour test drive request (${data.requestId}) for the ${data.carName} on ${data.date} at ${data.time} is received and pending confirmation.\n\n— Kovai Cars Showroom`,
  };

  return {
    subject: `[Test Drive] ${data.carName} — ${data.name} (${data.date})`,
    html,
    text,
    autoReply,
  };
}

export function buildSellCarEmail(data) {
  const html = layout({
    badge: 'Sell Your Car Valuation',
    title: `${data.brand} ${data.model} (${data.year})`,
    subtitle: `New vehicle valuation request submitted (${data.requestId}).`,
    rows: [
      { label: 'Request ID', value: data.requestId },
      { label: 'Owner Name', value: data.name },
      { label: 'Phone', value: data.phone },
      { label: 'Email', value: data.email || 'Not provided' },
      { label: 'Vehicle', value: `${data.brand} ${data.model}` },
      { label: 'Manufacturing Year', value: data.year },
      { label: 'Fuel Type', value: data.fuel },
      { label: 'Expected Price', value: `₹${Number(data.expectedPrice || 0).toLocaleString('en-IN')}` },
    ],
    messageBlock: data.notes || 'Ready for showroom inspection.',
  });

  const text = [
    `KOVAI CARS — SELL CAR REQUEST (${data.requestId})`,
    `Owner: ${data.name} (${data.phone})`,
    `Vehicle: ${data.brand} ${data.model} (${data.year}, ${data.fuel})`,
    `Expected Price: ₹${Number(data.expectedPrice || 0).toLocaleString('en-IN')}`,
    data.notes ? `Notes: ${data.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const autoReply = data.email
    ? {
        to: data.email,
        subject: `Valuation Request Received: ${data.brand} ${data.model} (${data.requestId})`,
        html: layout({
          badge: 'Valuation Queued',
          title: `We received your ${data.brand} ${data.model} details`,
          subtitle: 'Our procurement specialist will review your vehicle and call you with a valuation offer.',
          rows: [
            { label: 'Reference ID', value: data.requestId },
            { label: 'Vehicle', value: `${data.brand} ${data.model} (${data.year})` },
            { label: 'Fuel Type', value: data.fuel },
            { label: 'Expected Price', value: `₹${Number(data.expectedPrice || 0).toLocaleString('en-IN')}` },
          ],
          footerNote: 'Kovai Cars Showroom · No. 215, 2nd Floor, Shakthi Nagar, Near ICICI Bank, Ganapathy, Coimbatore - 641006.',
        }),
        text: `Hi ${data.name},\n\nWe received your sell-car request (${data.requestId}) for your ${data.year} ${data.brand} ${data.model}. Our team will contact you shortly.\n\n— Kovai Cars`,
      }
    : null;

  return {
    subject: `[Sell Request] ${data.brand} ${data.model} (${data.year}) — ${data.name}`,
    html,
    text,
    autoReply,
  };
}

export function buildTestSmtpEmail(recipient) {
  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const html = layout({
    badge: 'SMTP Diagnostic Test',
    title: 'Your Kovai Cars SMTP Server Is Live!',
    subtitle: 'This confirmation email proves Nodemailer successfully authenticated and delivered via your SMTP relay.',
    rows: [
      { label: 'Delivered To', value: recipient },
      { label: 'Timestamp (IST)', value: timestamp },
      { label: 'Status', value: 'Operational — 200 OK' },
    ],
    footerNote: 'Sent from Kovai Cars Admin Dashboard SMTP Diagnostics.',
  });

  return {
    subject: `[Kovai Cars] SMTP Connection Verified (${timestamp})`,
    html,
    text: `Your Kovai Cars SMTP server is live and successfully delivered this test email to ${recipient} at ${timestamp}.`,
  };
}
