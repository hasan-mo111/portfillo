/**
 * POST /api/contact — Vercel Serverless Function
 * Sends portfolio contact-form messages by email via Resend.
 *
 * Required environment variables (set in Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY       — API key from https://resend.com/api-keys
 *   CONTACT_TO_EMAIL     — destination inbox (defaults to hassan0980490620@gmail.com)
 *   CONTACT_FROM_EMAIL   — verified sender (defaults to Resend's onboarding address)
 *
 * If RESEND_API_KEY is not configured, returns 503 so the client can fall back
 * to opening the visitor's email client (mailto).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : (req.body || {});
  const name = str(body.name, 120);
  const email = str(body.email, 200);
  const subject = str(body.subject, 200);
  const message = str(body.message, 5000);
  const honeypot = str(body.company, 100);

  // Bots fill the hidden "company" field — pretend success, send nothing.
  if (honeypot) {
    return res.status(200).json({ ok: true });
  }

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ ok: false, error: 'missing_fields' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'invalid_email' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ ok: false, error: 'email_not_configured' });
  }

  const to = process.env.CONTACT_TO_EMAIL || 'hassan0980490620@gmail.com';
  const from = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

  const text = [
    `New portfolio inquiry`,
    ``,
    `Name:    ${name}`,
    `Email:   ${email}`,
    `Subject: ${subject}`,
    ``,
    `Message:`,
    message,
    ``,
    `— Sent from portfillo-hasan.vercel.app`,
  ].join('\n');

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text,
      }),
    });
    if (!resp.ok) {
      const detail = await resp.text().catch(() => '');
      console.error('[contact] Resend error', resp.status, detail.slice(0, 300));
      return res.status(502).json({ ok: false, error: 'email_send_failed' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[contact] Unexpected error', err);
    return res.status(500).json({ ok: false, error: 'unexpected_error' });
  }
}

function safeParse(s: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(s);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}
