# Deploy to Netlify

The site is configured to deploy from the repository root; no base directory is
required.

1. Import this GitHub repository in Netlify.
2. Use the build command `npm run build` and publish directory
   `dist/spenndly/browser`. Netlify reads both values from the root
   `netlify.toml`.
3. Configure the following environment variables in the Netlify site settings
   to enable email OTP:
   - `OTP_HMAC_SECRET`: a long, randomly generated secret.
   - `OTP_SENDER_EMAIL`: an email address verified with your mail provider.
   - `BREVO_API_KEY` or `RESEND_API_KEY`: credentials for one supported mail
     provider.
4. Deploy the site. The Netlify Functions are under `netlify/functions`, and
   the configured redirects support both `/api/*` function requests and
   client-side Angular routes.

For Google sign-in, add the deployed site origin to the authorized JavaScript
origins for your Google OAuth client and configure the client ID in the app.
