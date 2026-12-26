import { Component, EventEmitter, Output, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthVaultService, GoogleProfilePreset } from '@features/auth-vault/auth-vault.service';
import { GOOGLE_SSO_CONFIG } from '@features/auth-vault/google-sso.config';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { SpendlyLogoComponent } from '@shared/ui/spendly-logo.component';
import { CaptchaCanvasComponent } from '@shared/ui/captcha-canvas.component';

@Component({
  selector: 'app-auth-login-page',
  standalone: true,
  imports: [FormsModule, SpendlyLogoComponent, CaptchaCanvasComponent],
  template: `
    <div class="min-h-screen flex flex-col justify-between p-5">
      <div class="pt-2 space-y-2">
        <app-spendly-logo [size]="56" [festivalId]="holiday.activeTheme().id" [animated]="true" />
        <h1 class="text-2xl font-extrabold tracking-tight">Welcome to Spendly</h1>
        <p class="text-xs text-stone-600 dark:text-stone-400">
          {{ holiday.activeTheme().badgeText }} • Sign in with Google SSO or verified CAPTCHA signup.
        </p>
      </div>

      <div class="mt-3 space-y-2.5">
        <button
          type="button"
          (click)="triggerGoogleSso()"
          class="w-full py-3.5 px-4 rounded-2xl bg-white dark:bg-[#181B22] border border-stone-300 dark:border-stone-700 shadow-sm hover:bg-stone-50 flex items-center justify-center gap-3 font-bold text-xs">
          <svg class="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </svg>
          <span>Continue with Google</span>
        </button>

        @if (showGoogleSheet()) {
          <div class="p-3.5 rounded-2xl bg-white dark:bg-[#181B22] border-2 border-blue-500/40 shadow-lg space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold">Choose a Google Account</span>
              <button type="button" (click)="showGoogleSheet.set(false)" class="text-[11px] text-stone-500">Close</button>
            </div>
            @for (gp of auth.googlePresets; track gp.sub) {
              <button
                type="button"
                (click)="completePresetGoogleLogin(gp)"
                class="w-full p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900 hover:bg-blue-50 flex items-center justify-between text-left">
                <div>
                  <div class="text-xs font-bold">{{ gp.firstName }} {{ gp.lastName }}</div>
                  <div class="text-[11px] text-stone-500">{{ gp.email }}</div>
                </div>
                <span class="text-[11px] font-bold text-blue-600">Continue →</span>
              </button>
            }
          </div>
        }
      </div>

      <div class="mt-3 p-1 rounded-2xl bg-stone-200/70 dark:bg-stone-900 grid grid-cols-2 gap-1 text-xs font-bold">
        <button type="button" (click)="mode.set('register'); errorMsg.set('')" [class]="mode() === 'register' ? 'bg-white dark:bg-[#181B22] shadow-sm' : 'text-stone-500'" class="py-2 rounded-xl">Manual Sign Up</button>
        <button type="button" (click)="mode.set('login'); errorMsg.set('')" [class]="mode() === 'login' ? 'bg-white dark:bg-[#181B22] shadow-sm' : 'text-stone-500'" class="py-2 rounded-xl">Saved Vaults ({{ auth.accounts().length }})</button>
      </div>

      @if (mode() === 'login') {
        <div class="my-3 p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
          @if (auth.accounts().length === 0) {
            <p class="text-xs text-stone-500 text-center py-4">No saved vaults yet. Sign in with Google above or complete Manual Sign Up.</p>
          } @else {
            @for (acc of auth.accounts(); track acc.id) {
              <button
                type="button"
                (click)="selectedAccountId.set(acc.id); errorMsg.set('')"
                [class]="selectedAccountId() === acc.id ? 'border-[#1B4332] bg-stone-50 dark:bg-stone-900' : 'border-stone-200 dark:border-stone-800'"
                class="w-full p-2.5 rounded-2xl border text-left flex items-center justify-between">
                <div>
                  <div class="text-xs font-bold">{{ acc.name }}</div>
                  <div class="text-[10px] text-stone-500">{{ acc.email }} • {{ acc.authProvider }}</div>
                </div>
                <span class="text-[11px] font-bold">{{ selectedAccountId() === acc.id ? 'Active' : 'Select' }}</span>
              </button>
            }
            @if (selectedSavedAccount()?.authProvider === 'Manual Vault') {
              <div class="flex gap-2">
                <input type="password" maxlength="4" [(ngModel)]="loginPin" placeholder="4-Digit PIN" class="flex-1 px-3 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono text-center tracking-widest text-sm" />
                <button type="button" (click)="submitSavedLogin()" [style.background-color]="holiday.activeTheme().accentHex" class="px-5 py-2.5 rounded-xl text-white font-bold text-xs">Unlock</button>
              </div>
            } @else if (selectedSavedAccount()) {
              <button type="button" (click)="submitSavedLogin()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-3 rounded-xl text-white font-bold text-xs">Continue as {{ selectedSavedAccount()!.name }}</button>
            }
          }
          @if (errorMsg()) { <p class="text-xs text-red-600 font-semibold">{{ errorMsg() }}</p> }
        </div>
      } @else {
        <div class="my-3 p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-2.5">
          <div class="grid grid-cols-2 gap-2">
            <input type="text" [(ngModel)]="firstName" placeholder="First Name *" class="px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
            <input type="text" [(ngModel)]="lastName" placeholder="Last Name *" class="px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input type="date" [(ngModel)]="dob" class="px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs font-mono" />
            <input type="tel" [(ngModel)]="phone" placeholder="Mobile Number *" class="px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs font-mono" />
          </div>
          <div class="grid grid-cols-3 gap-2">
            <input type="email" [(ngModel)]="email" placeholder="Email Address *" class="col-span-2 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
            <input type="password" maxlength="4" [(ngModel)]="regPin" placeholder="4-Pin *" class="px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs font-mono text-center" />
          </div>
          <div class="flex items-center gap-2">
            <app-captcha-canvas #captchaRef (codeGenerated)="expectedCaptcha.set($event)" />
            <input type="text" maxlength="5" [(ngModel)]="captchaInput" placeholder="CAPTCHA" class="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono text-xs uppercase tracking-widest" />
          </div>
          @if (errorMsg()) { <p class="text-xs text-red-600 font-semibold">{{ errorMsg() }}</p> }
          <button type="button" (click)="submitManualSignUp()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-3 rounded-2xl text-white font-bold text-xs shadow-md">
            Verify CAPTCHA & Create Account
          </button>
        </div>
      }

      <p class="text-center text-[10px] text-stone-500">Auto-synced live date • Per-user isolated vaults</p>
    </div>
  `
})
export class AuthLoginPageComponent {
  @Output() unlocked = new EventEmitter<void>();
  @ViewChild('captchaRef') captchaComp?: CaptchaCanvasComponent;

  readonly auth = inject(AuthVaultService);
  readonly holiday = inject(HolidayEngineService);

  readonly mode = signal<'register' | 'login'>(this.auth.accounts().length > 0 ? 'login' : 'register');
  readonly selectedAccountId = signal<string>(this.auth.accounts()[0]?.id ?? '');
  readonly showGoogleSheet = signal<boolean>(false);
  readonly expectedCaptcha = signal<string>('');
  readonly errorMsg = signal<string>('');

  firstName = ''; lastName = ''; dob = ''; email = ''; phone = ''; regPin = ''; captchaInput = ''; loginPin = '';

  selectedSavedAccount() {
    const id = this.selectedAccountId() || this.auth.accounts()[0]?.id;
    return this.auth.accounts().find((a) => a.id === id) ?? null;
  }

  triggerGoogleSso(): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const googleObj = (window as any)?.google?.accounts?.id;
    if (this.auth.hasConfiguredLiveGoogleClient() && googleObj) {
      googleObj.initialize({
        client_id: GOOGLE_SSO_CONFIG.webClientId,
        callback: (response: { credential: string }) => {
          if (this.auth.decodeGoogleJwtAndSignIn(response.credential)) this.unlocked.emit();
        }
      });
      googleObj.prompt();
      return;
    }
    this.showGoogleSheet.set(!this.showGoogleSheet());
  }

  completePresetGoogleLogin(preset: GoogleProfilePreset): void {
    this.auth.signInWithGoogleProfile(preset);
    this.showGoogleSheet.set(false);
    this.unlocked.emit();
  }

  submitSavedLogin(): void {
    const target = this.selectedSavedAccount();
    if (!target) return;
    const res = this.auth.loginSavedAccount(target.id, this.loginPin);
    if (!res.ok) { this.errorMsg.set(res.error ?? 'Error'); return; }
    this.loginPin = ''; this.errorMsg.set(''); this.unlocked.emit();
  }

  submitManualSignUp(): void {
    if (this.captchaInput.trim().toUpperCase() !== this.expectedCaptcha()) {
      this.errorMsg.set('CAPTCHA mismatch. Try the refreshed code.');
      this.captchaInput = ''; this.captchaComp?.refresh(); return;
    }
    const res = this.auth.registerManualAccount({
      firstName: this.firstName, lastName: this.lastName, dob: this.dob,
      email: this.email, phone: this.phone, pin: this.regPin
    });
    if (!res.ok) {
      this.errorMsg.set(res.error ?? 'Registration failed.');
      this.captchaComp?.refresh(); this.captchaInput = ''; return;
    }
    this.errorMsg.set(''); this.unlocked.emit();
  }
}
