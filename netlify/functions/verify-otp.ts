import crypto from 'node:crypto';

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const { email, otp, challenge, expiresAt } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanOtp = String(otp || '').trim();

    if (!cleanEmail || !/^\d{6}$/.test(cleanOtp) || !challenge || !expiresAt) {
      return new Response(JSON.stringify({ verified: false, error: 'Enter the 6-digit verification code.' }), { status: 400 });
    }
    if (Date.now() > Number(expiresAt)) {
      return new Response(JSON.stringify({ verified: false, error: 'OTP expired. Please request a new code.' }), { status: 410 });
    }

    const secret = process.env['OTP_HMAC_SECRET'];
    if (!secret) {
      return new Response(JSON.stringify({ verified: false, error: 'OTP is not configured.' }), { status: 503 });
    }
    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${cleanEmail}:${cleanOtp}:${expiresAt}`)
      .digest('hex');

    const a = Buffer.from(expected);
    const b = Buffer.from(String(challenge));
    const match = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!match) {
      return new Response(JSON.stringify({ verified: false, error: 'Incorrect verification code.' }), { status: 401 });
    }

    return new Response(JSON.stringify({ verified: true }), { status: 200 });
  } catch {
    return new Response(JSON.stringify({ verified: false, error: 'OTP verification failed.' }), { status: 400 });
  }
};
