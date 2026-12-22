async function postJson(url, payload) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        offline: false,
        error: data?.error || `Server responded with ${res.status}`,
      };
    }
    return { ok: true, offline: false, ...data };
  } catch {
    return {
      ok: false,
      offline: true,
      error: 'SMTP backend server is not running. Start it with "npm run server" or "npm run dev:all".',
    };
  }
}

export async function fetchSmtpStatus() {
  try {
    const res = await fetch('/api/smtp/status');
    if (!res.ok) throw new Error('status failed');
    return await res.json();
  } catch {
    return {
      ok: false,
      offline: true,
      configured: false,
      host: 'Server Offline',
      port: '-',
    };
  }
}

export async function verifySmtp() {
  return postJson('/api/smtp/verify', {});
}

export async function sendTestSmtpEmail(to) {
  return postJson('/api/smtp/test', { to });
}

export async function submitContactEnquiry(payload) {
  return postJson('/api/contact', payload);
}

export async function submitTestDriveBooking(payload) {
  return postJson('/api/test-drive', payload);
}

export async function submitSellCarRequest(payload) {
  return postJson('/api/sell-car', payload);
}
