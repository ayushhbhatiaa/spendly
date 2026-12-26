# Spenndly — Festival-Adaptive Expense, Voice, Split & Analytics App

Production-ready **Angular 22** (Standalone Components + Signals + Zoneless) + **Tailwind CSS** + **Netlify Functions** + **Capacitor 7** app built with **Feature-Sliced Design (FSD)**.

## Setup (100% Free Stack)
1. **Google SSO Auto-Fetch:**
   - Create a free Web OAuth 2.0 Client ID in [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
   - Add `http://localhost:4200` and your Netlify URL (e.g., `https://spenndly.netlify.app`) to **Authorized JavaScript origins**.
   - Paste the Client ID into `src/features/auth-vault/google-sso.config.ts` (or configure it once from the login screen).
2. **Free Email OTP Verification (₹0/month, No Credit Card):**
   - Sign up for a free [Brevo](https://www.brevo.com) account (300 emails/day free) or [Resend](https://resend.com) (3,000 emails/month free).
   - In **Netlify Dashboard → Site configuration → Environment variables**, add:
     - `BREVO_API_KEY` (or `RESEND_API_KEY`)
     - `OTP_SENDER_EMAIL` (your verified sender email)
     - `OTP_HMAC_SECRET` (any long random string)
3. **Run Locally:**
   ```bash
   npm install
   npm start
   ```
4. **Open Pull Request on GitHub:**
   Copy these files into your cloned GitHub repo and run `.\create-pr.ps1` in PowerShell.
