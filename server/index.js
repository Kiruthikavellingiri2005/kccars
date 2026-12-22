import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dispatchMail, getPublicSmtpStatus, verifySmtpConnection } from './mailer.js';
import {
  buildContactEmail,
  buildSellCarEmail,
  buildTestDriveEmail,
  buildTestSmtpEmail,
} from './templates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

app.use(
  cors({
    origin: CLIENT_ORIGIN === '*' ? true : CLIENT_ORIGIN.split(',').map((s) => s.trim()),
  })
);
app.use(express.json({ limit: '1mb' }));

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}-${Math.floor(100 + Math.random() * 900)}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'kovai-cars-smtp', timestamp: new Date().toISOString() });
});

app.get('/api/smtp/status', async (_req, res) => {
  const status = getPublicSmtpStatus();
  res.json({ ok: true, ...status });
});

app.post('/api/smtp/verify', async (_req, res) => {
  const result = await verifySmtpConnection();
  res.status(result.ok ? 200 : 200).json(result);
});

app.post('/api/smtp/test', async (req, res) => {
  const to = String(req.body?.to || '').trim();
  if (to && !isValidEmail(to)) {
    return res.status(400).json({ ok: false, error: 'Please provide a valid recipient email address.' });
  }
  try {
    const emailPayload = buildTestSmtpEmail(to || process.env.ADMIN_EMAIL || 'admin@kovaicars.in');
    const result = await dispatchMail({ ...emailPayload, to: to || undefined });
    return res.json({ ok: true, ...result });
  } catch (err) {
    console.error('SMTP test send error:', err);
    return res.status(502).json({
      ok: false,
      error: err?.message || 'SMTP server rejected the test message.',
    });
  }
});

app.post('/api/contact', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const phone = String(req.body?.phone || '').trim();
  const message = String(req.body?.message || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const carName = String(req.body?.carName || '').trim();

  if (!name || !email || !phone || !message) {
    return res.status(400).json({ ok: false, error: 'All required fields must be filled out.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  const requestId = req.body?.requestId || makeId('ENQ');
  const submittedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  try {
    const emailPayload = buildContactEmail({
      requestId,
      name,
      email,
      phone,
      subject,
      carName,
      message,
      submittedAt,
    });
    const mailResult = await dispatchMail({ ...emailPayload, replyTo: email });
    return res.json({
      ok: true,
      requestId,
      submittedAt,
      smtp: mailResult,
    });
  } catch (err) {
    console.error('Contact SMTP error:', err);
    return res.status(502).json({
      ok: false,
      requestId,
      error: err?.message || 'Failed to dispatch enquiry email via SMTP.',
    });
  }
});

app.post('/api/test-drive', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const phone = String(req.body?.phone || '').trim();
  const carName = String(req.body?.carName || '').trim();
  const date = String(req.body?.date || '').trim();
  const time = String(req.body?.time || '').trim();
  const notes = String(req.body?.notes || '').trim();

  if (!name || !email || !phone || !carName || !date || !time) {
    return res.status(400).json({ ok: false, error: 'Please complete all required booking fields.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  const requestId = req.body?.requestId || makeId('TD');

  try {
    const emailPayload = buildTestDriveEmail({
      requestId,
      name,
      email,
      phone,
      carName,
      date,
      time,
      notes,
    });
    const mailResult = await dispatchMail({ ...emailPayload, replyTo: email });
    return res.json({
      ok: true,
      requestId,
      smtp: mailResult,
    });
  } catch (err) {
    console.error('Test-drive SMTP error:', err);
    return res.status(502).json({
      ok: false,
      requestId,
      error: err?.message || 'Failed to send test drive booking email via SMTP.',
    });
  }
});

app.post('/api/sell-car', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const phone = String(req.body?.phone || '').trim();
  const email = String(req.body?.email || '').trim();
  const brand = String(req.body?.brand || '').trim();
  const model = String(req.body?.model || '').trim();
  const year = String(req.body?.year || '').trim();
  const fuel = String(req.body?.fuel || '').trim();
  const expectedPrice = String(req.body?.expectedPrice || '').trim();
  const notes = String(req.body?.notes || '').trim();

  if (!name || !phone || !brand || !model || !year || !fuel || !expectedPrice) {
    return res.status(400).json({ ok: false, error: 'Please fill in all required vehicle and owner details.' });
  }
  if (email && !isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
  }

  const requestId = req.body?.requestId || makeId('SELL');

  try {
    const emailPayload = buildSellCarEmail({
      requestId,
      name,
      phone,
      email,
      brand,
      model,
      year,
      fuel,
      expectedPrice,
      notes,
    });
    const mailResult = await dispatchMail({
      ...emailPayload,
      replyTo: email || undefined,
    });
    return res.json({
      ok: true,
      requestId,
      smtp: mailResult,
    });
  } catch (err) {
    console.error('Sell-car SMTP error:', err);
    return res.status(502).json({
      ok: false,
      requestId,
      error: err?.message || 'Failed to send sell request email via SMTP.',
    });
  }
});

const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  const cfg = getPublicSmtpStatus();
  console.log(`Kovai Cars SMTP Server running on http://localhost:${PORT}`);
  console.log(
    cfg.configured
      ? `SMTP mode: LIVE (${cfg.host}:${cfg.port})`
      : 'SMTP mode: SIMULATED (copy .env.example to .env to enable live email delivery)'
  );
});
