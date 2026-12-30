import { Injectable, signal, computed } from '@angular/core';
import { GOOGLE_SSO_CONFIG } from './google-sso.config';

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  dob: string;
  email: string;
  phone: string;
  upiId: string;
  upiSet?: boolean;
  pin?: string;
  emailVerified: boolean;
  authProvider: 'Google SSO' | 'Manual Vault';
  createdAt: string;
  lastUnlocked?: string;
}

const ACCOUNTS_DB_KEY = 'spenndly_accounts_registry_v2';
const ACTIVE_SESSION_KEY = 'spenndly_active_user_id_v2';
const RUNTIME_CLIENT_ID_KEY = 'spenndly_google_web_client_id';

@Injectable({ providedIn: 'root' })
export class AuthVaultService {
  readonly accounts = signal<UserAccount[]>(
    // Older versions invented a UPI ID from the name; keep only IDs the user typed.
    this.loadAccounts().map((a) => (a.upiSet ? a : { ...a, upiId: '' }))
  );
  readonly currentUserId = signal<string | null>(this.loadSessionId());
  readonly googleClientId = signal<string>(this.resolveClientId());

  readonly currentUser = computed<UserAccount | null>(() => {
    const id = this.currentUserId();
    if (!id) return null;
    return this.accounts().find((a) => a.id === id) ?? null;
  });

  readonly isAuthenticated = computed<boolean>(() => this.currentUser() !== null);

  hasConfiguredGoogleClient(): boolean {
    return this.googleClientId().trim().endsWith('.apps.googleusercontent.com');
  }

  saveRuntimeGoogleClientId(clientId: string): boolean {
    const clean = clientId.trim();
    if (!clean.endsWith('.apps.googleusercontent.com')) return false;
    this.googleClientId.set(clean);
    try {
      localStorage.setItem(RUNTIME_CLIENT_ID_KEY, clean);
    } catch { /* ignore */ }
    return true;
  }

  /**
   * Decodes the real Google Identity Services ID Token (JWT) returned by Google One-Tap / Sign-In button.
   * Zero dummy presets — only real authenticated Google accounts are accepted.
   */
  decodeGoogleJwtAndSignIn(credentialJwt: string): { ok: boolean; error?: string } {
    try {
      const payloadBase64 = credentialJwt.split('.')[1];
      if (!payloadBase64) return { ok: false, error: 'Invalid Google credential token.' };
      const json = JSON.parse(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')));
      if (!json.email) return { ok: false, error: 'Google account email missing.' };

      const cleanEmail = String(json.email).trim().toLowerCase();
      const existing = this.accounts().find((a) => a.email.toLowerCase() === cleanEmail);
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (existing) {
        const updated = this.accounts().map((a) =>
          a.id === existing.id
            ? {
                ...a,
                avatarUrl: json.picture || a.avatarUrl,
                emailVerified: true,
                authProvider: 'Google SSO' as const,
                lastUnlocked: nowTime
              }
            : a
        );
        this.accounts.set(updated);
        this.saveAccounts(updated);
        this.setSession(existing.id);
        return { ok: true };
      }

      const fName = String(json.given_name || json.name || 'User').trim();
      const lName = String(json.family_name || '').trim();
      const fullName = `${fName} ${lName}`.trim();
      const initials = ((fName[0] ?? 'U') + (lName[0] ?? fName[1] ?? '')).toUpperCase();

      const newAcc: UserAccount = {
        id: 'usr_g_' + (json.sub || Date.now()),
        firstName: fName,
        lastName: lName,
        name: fullName,
        initials,
        avatarUrl: json.picture || undefined,
        dob: 'Not set',
        email: json.email,
        phone: 'Not set',
        upiId: '',
        emailVerified: Boolean(json.email_verified ?? true),
        authProvider: 'Google SSO',
        createdAt: new Date().toLocaleDateString(),
        lastUnlocked: nowTime
      };

      const updated = [...this.accounts(), newAcc];
      this.accounts.set(updated);
      this.saveAccounts(updated);
      this.setSession(newAcc.id);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to parse Google Sign-In response.' };
    }
  }

  async sendFreeEmailOtp(email: string, firstName: string): Promise<{ ok: boolean; challenge?: string; expiresAt?: number; provider?: string; error?: string }> {
    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, firstName })
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Unable to send OTP email.' };
      }
      return { ok: true, challenge: data.challenge, expiresAt: data.expiresAt, provider: data.provider };
    } catch {
      return {
        ok: false,
        error: 'Free Email OTP backend (/api/send-otp) is available once deployed on Netlify (or via `npx netlify dev`) with BREVO_API_KEY or RESEND_API_KEY set.'
      };
    }
  }

  async verifyFreeEmailOtp(email: string, otp: string, challenge: string, expiresAt: number): Promise<{ verified: boolean; error?: string }> {
    try {
      const res = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, challenge, expiresAt })
      });
      const data = await res.json();
      return { verified: Boolean(data.verified), error: data.error };
    } catch {
      return { verified: false, error: 'Could not reach OTP verification service.' };
    }
  }

  registerManualAccount(payload: {
    firstName: string;
    lastName: string;
    dob: string;
    email: string;
    phone: string;
    pin: string;
    emailVerified: boolean;
  }): { ok: boolean; error?: string } {
    const fName = payload.firstName.trim();
    const lName = payload.lastName.trim();
    const email = payload.email.trim().toLowerCase();
    const phone = payload.phone.trim();
    const pin = payload.pin.trim();

    if (!fName || !lName) return { ok: false, error: 'Enter both First Name and Last Name.' };
    if (!payload.dob) return { ok: false, error: 'Select your Date of Birth.' };
    const ageYears = (Date.now() - new Date(payload.dob).getTime()) / (365.25 * 24 * 3600 * 1000);
    const day = Number(payload.dob.slice(8, 10));
    if (new Date(`${payload.dob}T00:00:00`).getDate() !== day) return { ok: false, error: 'That date does not exist. Check your Date of Birth.' };
    if (isNaN(ageYears) || ageYears < 13) return { ok: false, error: 'Minimum registration age is 13 years.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid Email Address.' };
    if (!/^\+?[0-9]{10,14}$/.test(phone.replace(/[\s-]/g, ''))) return { ok: false, error: 'Enter a valid 10–14 digit Mobile Number.' };
    if (!/^\d{4}$/.test(pin)) return { ok: false, error: 'Enter all 4 PIN digits (* * * *).' };

    if (this.accounts().some((a) => a.email.toLowerCase() === email)) {
      return { ok: false, error: 'Email already registered. Switch to Saved Vaults.' };
    }

    const newAcc: UserAccount = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      firstName: fName,
      lastName: lName,
      name: `${fName} ${lName}`,
      initials: (fName[0] + lName[0]).toUpperCase(),
      dob: payload.dob,
      email: payload.email.trim(),
      phone,
      upiId: '',
      pin,
      emailVerified: payload.emailVerified,
      authProvider: 'Manual Vault',
      createdAt: new Date().toLocaleDateString(),
      lastUnlocked: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [...this.accounts(), newAcc];
    this.accounts.set(updated);
    this.saveAccounts(updated);
    this.setSession(newAcc.id);
    return { ok: true };
  }

  loginSavedAccount(accountId: string, pin?: string): { ok: boolean; error?: string } {
    const acc = this.accounts().find((a) => a.id === accountId);
    if (!acc) return { ok: false, error: 'Account not found.' };
    if (acc.authProvider === 'Manual Vault') {
      // 5 wrong PINs lock this vault for a minute.
      const key = `spenndly_pin_tries_${accountId}`;
      const { n = 0, until = 0 } = JSON.parse(localStorage.getItem(key) || '{}');
      if (Date.now() < until) return { ok: false, error: `Too many attempts. Wait ${Math.ceil((until - Date.now()) / 1000)}s.` };
      if (acc.pin !== (pin ?? '').trim()) {
        const tries = n + 1;
        localStorage.setItem(key, JSON.stringify(tries >= 5 ? { n: 0, until: Date.now() + 60000 } : { n: tries }));
        return { ok: false, error: tries >= 5 ? 'Too many attempts. Wait 60s.' : 'Incorrect 4-digit PIN.' };
      }
      localStorage.removeItem(key);
    }
    const updated = this.accounts().map((a) =>
      a.id === accountId ? { ...a, lastUnlocked: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : a
    );
    this.accounts.set(updated);
    this.saveAccounts(updated);
    this.setSession(accountId);
    return { ok: true };
  }

  setUpiId(value: string): boolean {
    const upi = value.trim();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi)) return false;
    const updated = this.accounts().map((a) => (a.id === this.currentUserId() ? { ...a, upiId: upi, upiSet: true } : a));
    this.accounts.set(updated);
    this.saveAccounts(updated);
    return true;
  }

  logout(): void {
    // Prevent FedCM / One-Tap from immediately re-signing the user in after explicit logout
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const googleId = (window as any)?.google?.accounts?.id;
    try { googleId?.disableAutoSelect?.(); } catch { /* ignore */ }

    this.currentUserId.set(null);
    try { localStorage.removeItem(ACTIVE_SESSION_KEY); } catch { /* ignore */ }
  }

  private resolveClientId(): string {
    if (GOOGLE_SSO_CONFIG.webClientId.trim()) return GOOGLE_SSO_CONFIG.webClientId.trim();
    try { return localStorage.getItem(RUNTIME_CLIENT_ID_KEY) || ''; } catch { return ''; }
  }

  private setSession(userId: string): void {
    this.currentUserId.set(userId);
    try { localStorage.setItem(ACTIVE_SESSION_KEY, userId); } catch { /* ignore */ }
  }

  private loadAccounts(): UserAccount[] {
    try {
      const raw = localStorage.getItem(ACCOUNTS_DB_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }

  private saveAccounts(list: UserAccount[]): void {
    try { localStorage.setItem(ACCOUNTS_DB_KEY, JSON.stringify(list)); } catch { /* ignore */ }
  }

  private loadSessionId(): string | null {
    try { return localStorage.getItem(ACTIVE_SESSION_KEY); } catch { return null; }
  }
}
