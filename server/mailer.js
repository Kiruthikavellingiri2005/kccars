import nodemailer from 'nodemailer';

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function getSmtpConfig() {
  const host = clean(process.env.SMTP_HOST);
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
  const user = clean(process.env.SMTP_USER);
  const pass = clean(process.env.SMTP_PASS);
  const fromName = clean(process.env.SMTP_FROM_NAME) || 'Kovai Cars Showroom';
  const fromEmail = clean(process.env.SMTP_FROM_EMAIL) || user;
  const adminEmail = clean(process.env.ADMIN_EMAIL) || user;
  const sendAutoReply = String(process.env.SEND_AUTO_REPLY ?? 'true').toLowerCase() !== 'false';

  const isPlaceholder =
    !host ||
    !user ||
    !pass ||
    user.includes('your-email@') ||
    pass.includes('your-16-char') ||
    pass.includes('your-password');

  return {
    host,
    port,
    secure,
    user,
    pass,
    fromName,
    fromEmail,
    adminEmail,
    sendAutoReply,
    configured: !isPlaceholder,
  };
}

export function getPublicSmtpStatus() {
  const cfg = getSmtpConfig();
  return {
    configured: cfg.configured,
    host: cfg.host || 'Not set',
    port: cfg.port,
    secure: cfg.secure,
    fromName: cfg.fromName,
    fromEmail: cfg.fromEmail ? maskEmail(cfg.fromEmail) : 'Not set',
    adminEmail: cfg.adminEmail ? maskEmail(cfg.adminEmail) : 'Not set',
    sendAutoReply: cfg.sendAutoReply,
  };
}

function maskEmail(email) {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const [name, domain] = parts;
  const visible = name.length <= 2 ? name[0] || '*' : name.slice(0, 2);
  return `${visible}***@${domain}`;
}

export function createTransporter(cfg = getSmtpConfig()) {
  if (!cfg.configured) {
    return null;
  }
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 15000,
  });
}

export async function verifySmtpConnection() {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      mode: 'unconfigured',
      message: 'SMTP credentials are not configured in .env yet. Copy .env.example to .env and add your SMTP details.',
    };
  }
  const transporter = createTransporter(cfg);
  try {
    await transporter.verify();
    return {
      ok: true,
      mode: 'live',
      message: `Connected and authenticated to ${cfg.host}:${cfg.port}.`,
    };
  } catch (err) {
    return {
      ok: false,
      mode: 'error',
      message: err?.message || 'Unable to verify SMTP connection.',
    };
  }
}

export async function dispatchMail({ subject, html, text, replyTo, to, autoReply }) {
  const cfg = getSmtpConfig();
  const recipient = clean(to) || cfg.adminEmail;

  if (!cfg.configured) {
    return {
      sent: false,
      mode: 'simulated',
      messageId: `sim-${Date.now()}`,
      autoReplySent: false,
      note: 'SMTP not configured in .env — request saved locally. Add SMTP credentials in .env to enable live email delivery.',
    };
  }

  const transporter = createTransporter(cfg);
  const fromHeader = `"${cfg.fromName}" <${cfg.fromEmail}>`;

  const info = await transporter.sendMail({
    from: fromHeader,
    to: recipient,
    replyTo: replyTo || undefined,
    subject,
    html,
    text,
  });

  let autoReplySent = false;
  if (cfg.sendAutoReply && autoReply?.to && autoReply?.html) {
    try {
      await transporter.sendMail({
        from: fromHeader,
        to: autoReply.to,
        subject: autoReply.subject,
        html: autoReply.html,
        text: autoReply.text,
      });
      autoReplySent = true;
    } catch (replyErr) {
      console.warn('Auto-reply failed:', replyErr?.message);
    }
  }

  return {
    sent: true,
    mode: 'live',
    messageId: info.messageId,
    accepted: info.accepted || [],
    autoReplySent,
  };
}
