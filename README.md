# Spenndly

Angular 22 expense-tracking app with Tailwind CSS, Netlify Functions, and Capacitor.

## Development

```bash
npm ci
npm start
```

Create a local production build with `npm run build`.

## Netlify

Connect this repository to Netlify and deploy from the repository root. The root
`netlify.toml` defines the build command, publish directory, SPA routing, and
functions directory. Set `BREVO_API_KEY` or `RESEND_API_KEY`, `OTP_SENDER_EMAIL`,
and `OTP_HMAC_SECRET` in the Netlify environment for email OTP.

See [Netlify deployment](docs/NETLIFY_DEPLOYMENT.md) for setup details and
[the Play Store guide](docs/PLAYSTORE_PUBLISH_GUIDE.md) for Android packaging.
