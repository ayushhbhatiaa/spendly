import crypto from 'node:crypto';

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const { email, firstName } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return new Response(JSON.stringify({ error: 'Valid email address is required.' }), { status: 400 });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const secret = process.env['OTP_HMAC_SECRET'];
    if (!secret) {
      return new Response(JSON.stringify({ error: 'OTP_HMAC_SECRET is not set in Netlify.' }), { status: 503 });
    }
    const safeName = String(firstName || 'there').slice(0, 40).replace(/[<>&"'/:.]/g, '');

    const challenge = crypto
      .createHmac('sha256', secret)
      .update(`${cleanEmail}:${otp}:${expiresAt}`)
      .digest('hex');

    const senderEmail = process.env['OTP_SENDER_EMAIL'] || 'noreply@spenndly.app';
    const brevoKey = process.env['BREVO_API_KEY'];
    const resendKey = process.env['RESEND_API_KEY'];

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;padding:24px;border:1px solid #e5e5e5;border-radius:16px;">
        <h2 style="color:#1B4332;margin:0 0 8px;">Spenndly Verification Code</h2>
        <p style="color:#444;font-size:14px;">Hi ${safeName}, use this 6-digit code to verify your Spenndly account:</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#1B4332;background:#f4f7f5;padding:16px;text-align:center;border-radius:12px;margin:16px 0;">
          ${otp}
        </div>
        <p style="color:#777;font-size:12px;">This code expires in 5 minutes. If you did not request this, you can safely ignore this email.</p>
      </div>
    `;

    // Option 1: Brevo Free Tier (300 emails/day, $0, no credit card)
    if (brevoKey) {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': brevoKey, 'content-type': 'application/json' },
        body: JSON.stringify({
          sender: { name: 'Spenndly Security', email: senderEmail },
          to: [{ email: cleanEmail, name: safeName }],
          subject: `${otp} is your Spenndly verification code`,
          htmlContent: htmlBody
        })
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: 'Brevo email delivery failed. Check BREVO_API_KEY and verified sender.' }), { status: 502 });
      }
      return new Response(JSON.stringify({ ok: true, provider: 'Brevo', challenge, expiresAt }), { status: 200 });
    }

    // Option 2: Resend Free Tier (3,000 emails/month, $0, no credit card)
    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: `Spenndly Security <${senderEmail}>`,
          to: [cleanEmail],
          subject: `${otp} is your Spenndly verification code`,
          html: htmlBody
        })
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: 'Resend email delivery failed. Check RESEND_API_KEY and verified domain.' }), { status: 502 });
      }
      return new Response(JSON.stringify({ ok: true, provider: 'Resend', challenge, expiresAt }), { status: 200 });
    }

    return new Response(
      JSON.stringify({
        error: 'No free email OTP provider configured yet. Set BREVO_API_KEY (300/day free) or RESEND_API_KEY (3,000/mo free) in Netlify Environment Variables.'
      }),
      { status: 503 }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid OTP request payload.' }), { status: 400 });
  }
};
