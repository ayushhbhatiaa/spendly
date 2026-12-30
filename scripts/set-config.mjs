// Writes the Google Web Client ID from Netlify's environment into the app at build time.
import { writeFileSync } from 'node:fs';
const id = (process.env.GOOGLE_WEB_CLIENT_ID || '').trim();
if (id) {
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)) throw new Error('GOOGLE_WEB_CLIENT_ID is not a Web Client ID');
  writeFileSync('src/features/auth-vault/google-sso.config.ts', `export const GOOGLE_SSO_CONFIG = {\n  webClientId: '${id}'\n};\n`);
}
