import { Injectable, signal, computed } from '@angular/core';
import { GOOGLE_SSO_CONFIG } from './google-sso.config';

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  initials: string;
  dob: string;
  email: string;
  phone: string;
  upiId: string;
  pin?: string;
  authProvider: 'Google SSO' | 'Manual Vault';
  createdAt: string;
  lastUnlocked?: string;
}

export interface GoogleProfilePreset {
  sub: string;
  firstName: string;
  lastName: string;
  email: string;
}

const ACCOUNTS_DB_KEY = 'spendly_accounts_registry_final_v4';
const ACTIVE_SESSION_KEY = 'spendly_active_user_id_final_v4';

@Injectable({ providedIn: 'root' })
export class AuthVaultService {
  readonly accounts = signal<UserAccount[]>(this.loadAccounts());
  readonly currentUserId = signal<string | null>(this.loadSessionId());

  readonly googlePresets: GoogleProfilePreset[] = [
    { sub: 'google_101', firstName: 'Ayush', lastName: 'Bhatia', email: 'ayush.bhatia@gmail.com' },
    { sub: 'google_102', firstName: 'Rohan', lastName: 'Verma', email: 'rohan.verma@gmail.com' }
  ];

  readonly currentUser = computed<UserAccount | null>(() => {
    const id = this.currentUserId();
    if (!id) return null;
    return this.accounts().find((a) => a.id === id) ?? null;
  });

  readonly isAuthenticated = computed<boolean>(() => this.currentUser() !== null);

  hasConfiguredLiveGoogleClient(): boolean {
    return GOOGLE_SSO_CONFIG.webClientId.trim().length > 10;
  }

  signInWithGoogleProfile(profile: { firstName: string; lastName: string; email: string }): void {
    const cleanEmail = profile.email.trim().toLowerCase();
    const existing = this.accounts().find((a) => a.email.toLowerCase() === cleanEmail);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (existing) {
      const updated = this.accounts().map((a) =>
        a.id === existing.id ? { ...a, authProvider: 'Google SSO' as const, lastUnlocked: nowTime } : a
      );
      this.accounts.set(updated);
      this.saveAccounts(updated);
      this.setSession(existing.id);
      return;
    }

    const fName = profile.firstName.trim() || 'Google';
    const lName = profile.lastName.trim() || 'User';
    const newAcc: UserAccount = {
      id: 'usr_g_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      firstName: fName,
      lastName: lName,
      name: `${fName} ${lName}`.trim(),
      initials: (fName[0] ?? 'G').toUpperCase() + (lName[0] ?? 'U').toUpperCase(),
      dob: 'Linked via Google',
      email: profile.email.trim(),
      phone: 'Linked via Google',
      upiId: `${fName.toLowerCase()}.${lName.toLowerCase()}@okicici`,
      authProvider: 'Google SSO',
      createdAt: new Date().toLocaleDateString(),
      lastUnlocked: nowTime
    };

    const updated = [...this.accounts(), newAcc];
    this.accounts.set(updated);
    this.saveAccounts(updated);
    this.setSession(newAcc.id);
  }

  decodeGoogleJwtAndSignIn(credentialJwt: string): boolean {
    try {
      const payloadBase64 = credentialJwt.split('.')[1];
      const json = JSON.parse(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')));
      this.signInWithGoogleProfile({
        firstName: json.given_name || json.name || 'Google',
        lastName: json.family_name || '',
        email: json.email
      });
      return true;
    } catch {
      return false;
    }
  }

  registerManualAccount(payload: {
    firstName: string;
    lastName: string;
    dob: string;
    email: string;
    phone: string;
    pin: string;
  }): { ok: boolean; error?: string } {
    const fName = payload.firstName.trim();
    const lName = payload.lastName.trim();
    const email = payload.email.trim().toLowerCase();
    const phone = payload.phone.trim();
    const pin = payload.pin.trim();

    if (!fName || !lName) return { ok: false, error: 'Enter both First Name and Last Name.' };
    if (!payload.dob) return { ok: false, error: 'Select your Date of Birth.' };
    const ageYears = (Date.now() - new Date(payload.dob).getTime()) / (365.25 * 24 * 3600 * 1000);
    if (isNaN(ageYears) || ageYears < 13) return { ok: false, error: 'Minimum registration age is 13 years.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid Email Address.' };
    if (!/^\+?[0-9]{10,14}$/.test(phone.replace(/[\s-]/g, ''))) return { ok: false, error: 'Enter a valid 10–14 digit Mobile Number.' };
    if (!/^\d{4}$/.test(pin)) return { ok: false, error: 'Set a 4-digit numeric PIN.' };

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
      upiId: `${fName.toLowerCase()}.${lName.toLowerCase()}@upi`,
      pin,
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
    if (acc.authProvider === 'Manual Vault' && acc.pin !== (pin ?? '').trim()) {
      return { ok: false, error: 'Incorrect 4-digit PIN.' };
    }
    const updated = this.accounts().map((a) =>
      a.id === accountId ? { ...a, lastUnlocked: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : a
    );
    this.accounts.set(updated);
    this.saveAccounts(updated);
    this.setSession(accountId);
    return { ok: true };
  }

  logout(): void {
    this.currentUserId.set(null);
    try { localStorage.removeItem(ACTIVE_SESSION_KEY); } catch { /* ignore */ }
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
