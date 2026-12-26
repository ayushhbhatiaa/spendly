import { Component, ElementRef, EventEmitter, AfterViewInit, Output, ViewChild, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { SpenndlyLogoComponent } from '@shared/ui/spenndly-logo.component';
import { CaptchaCanvasComponent } from '@shared/ui/captcha-canvas.component';
import { PinInputComponent } from '@shared/ui/pin-input.component';

@Component({
  selector: 'app-auth-login-page',
  standalone: true,
  imports: [FormsModule, SpenndlyLogoComponent, CaptchaCanvasComponent, PinInputComponent],
  template: `
    <div class="min-h-screen flex flex-col justify-between p-5">
      <!-- Animated Sign-Up Hero with Money & Calculator Vector Cliparts -->
      <div class="relative rounded-3xl p-4 text-white overflow-hidden shadow-md" [style.background]="holiday.activeTheme().skyGradient">
        <svg class="pointer-events-none absolute right-2 top-2 w-28 h-24 opacity-90" viewBox="0 0 120 100" fill="none">
          <!-- Animated Minimalist Calculator Clipart -->
          <g class="animate-calc-bob">
            <rect x="46" y="14" width="54" height="70" rx="12" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.8"/>
            <rect x="54" y="22" width="38" height="15" rx="4" fill="#0F172A" fill-opacity="0.45"/>
            <text x="86" y="33" text-anchor="end" fill="#FDE047" font-size="10" font-weight="700" font-family="JetBrains Mono">₹0.00</text>
            <circle cx="60" cy="48" r="4" fill="#FFFFFF" fill-opacity="0.8"/>
            <circle cx="73" cy="48" r="4" fill="#FFFFFF" fill-opacity="0.8"/>
            <circle cx="86" cy="48" r="4" fill="#FBBF24"/>
            <circle cx="60" cy="61" r="4" fill="#FFFFFF" fill-opacity="0.8"/>
            <circle cx="73" cy="61" r="4" fill="#FFFFFF" fill-opacity="0.8"/>
            <rect x="82" y="57" width="8" height="18" rx="4" fill="#34D399"/>
            <circle cx="60" cy="73" r="4" fill="#FFFFFF" fill-opacity="0.8"/>
            <circle cx="73" cy="73" r="4" fill="#FFFFFF" fill-opacity="0.8"/>
          </g>
          <!-- Animated Spinning Gold Rupee Coin Clipart -->
          <g class="animate-coin-spin">
            <circle cx="28" cy="54" r="18" fill="#F59E0B" stroke="#FEF08A" stroke-width="2.5"/>
            <circle cx="28" cy="54" r="13" fill="none" stroke="#FEF08A" stroke-opacity="0.6" stroke-dasharray="3 2"/>
            <text x="28" y="60" text-anchor="middle" fill="#141413" font-size="16" font-weight="800" font-family="Plus Jakarta Sans">₹</text>
          </g>
          <!-- Sparkles -->
          <circle cx="22" cy="22" r="2.5" fill="#FEF08A" class="animate-flicker"/>
          <circle cx="108" cy="20" r="2" fill="#A7F3D0" class="animate-flicker"/>
        </svg>

        <div class="relative z-10 pr-24">
          <app-spenndly-logo [size]="48" [festivalId]="holiday.activeTheme().id" [animated]="true" />
          <h1 class="mt-2.5 text-2xl font-extrabold tracking-tight">Spenndly</h1>
          <p class="text-[11px] text-white/85 mt-0.5 leading-snug">
            Smart voice expenses, category analytics & zero-fee Google Sign-In.
          </p>
        </div>
      </div>

      <!-- Real Google Identity Services Auto-Fetch SSO Section (Zero Dummy Data) -->
      <div class="mt-3.5 space-y-2">
        @if (auth.hasConfiguredGoogleClient()) {
          <div class="flex flex-col items-center">
            <div #googleBtnContainer class="w-full flex justify-center min-h-[44px]"></div>
            <p class="text-[10px] text-stone-500 mt-1">Auto-fetches your signed-in Google account via FedCM One-Tap</p>
          </div>
        } @else {
          <div class="p-3.5 rounded-2xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
                </svg>
                <span class="text-xs font-extrabold">Enable Real Google Auto-Fetch SSO</span>
              </div>
              <button type="button" (click)="showClientConfig.set(!showClientConfig())" class="text-[11px] font-bold text-[#1B4332] dark:text-emerald-400 underline">
                {{ showClientConfig() ? 'Hide' : 'Connect ID' }}
              </button>
            </div>
            @if (showClientConfig()) {
              <div class="space-y-1.5 pt-1">
                <p class="text-[11px] text-stone-500">
                  Paste your OAuth 2.0 Web Client ID from Google Cloud Console (or set it in <code class="font-mono">google-sso.config.ts</code>) to auto-fetch your live Google account:
                </p>
                <div class="flex gap-1.5">
                  <input
                    type="text"
                    [(ngModel)]="clientIdDraft"
                    placeholder="xxxx.apps.googleusercontent.com"
                    class="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono text-[11px]" />
                  <button
                    type="button"
                    (click)="saveClientId()"
                    [style.background-color]="holiday.activeTheme().accentHex"
                    class="px-3 py-2 rounded-xl text-white text-xs font-bold">
                    Activate
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Tabs: Manual Sign Up vs Saved Vaults -->
      <div class="mt-3 p-1 rounded-2xl bg-stone-200/70 dark:bg-stone-900 grid grid-cols-2 gap-1 text-xs font-bold">
        <button type="button" (click)="mode.set('register'); errorMsg.set('')" [class]="mode() === 'register' ? 'bg-white dark:bg-[#181B22] shadow-sm' : 'text-stone-500'" class="py-2 rounded-xl">Manual Sign Up</button>
        <button type="button" (click)="mode.set('login'); errorMsg.set('')" [class]="mode() === 'login' ? 'bg-white dark:bg-[#181B22] shadow-sm' : 'text-stone-500'" class="py-2 rounded-xl">Saved Vaults ({{ auth.accounts().length }})</button>
      </div>

      @if (mode() === 'login') {
        <div class="my-3 p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
          @if (auth.accounts().length === 0) {
            <p class="text-xs text-stone-500 text-center py-4">No saved accounts yet. Sign in with Google above or complete Manual Sign Up.</p>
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
                <span class="text-[11px] font-bold">{{ selectedAccountId() === acc.id ? 'Selected' : 'Select' }}</span>
              </button>
            }
            @if (selectedSavedAccount()?.authProvider === 'Manual Vault') {
              <div class="space-y-2">
                <label class="block text-[11px] font-bold text-stone-500">Enter Vault PIN (* * * *)</label>
                <app-pin-input [value]="loginPin()" (valueChange)="loginPin.set($event)" />
                <button type="button" (click)="submitSavedLogin()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-3 rounded-xl text-white font-bold text-xs">Unlock Vault</button>
              </div>
            } @else if (selectedSavedAccount()) {
              <button type="button" (click)="submitSavedLogin()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-3 rounded-xl text-white font-bold text-xs">Continue as {{ selectedSavedAccount()!.name }}</button>
            }
          }
          @if (errorMsg()) { <p class="text-xs text-red-600 font-semibold">{{ errorMsg() }}</p> }
        </div>
      } @else {
        <!-- Improved Manual Sign-Up Form -->
        <div class="my-3 p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-bold text-stone-500 mb-0.5">First Name *</label>
              <input type="text" [(ngModel)]="firstName" placeholder="First name" class="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-stone-500 mb-0.5">Last Name *</label>
              <input type="text" [(ngModel)]="lastName" placeholder="Last name" class="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
            </div>
          </div>

          <!-- Improved 3-Column DOB Picker with Live Age Pill -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-[10px] font-bold text-stone-500">Date of Birth *</label>
              @if (computedAge() !== null) {
                <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold">
                  Age: {{ computedAge() }} yrs
                </span>
              }
            </div>
            <div class="grid grid-cols-3 gap-1.5">
              <select [(ngModel)]="dobDay" class="px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] text-xs font-mono">
                <option value="">Day</option>
                @for (d of days; track d) { <option [value]="d">{{ d }}</option> }
              </select>
              <select [(ngModel)]="dobMonth" class="px-2 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] text-xs">
                <option value="">Month</option>
                @for (m of months; track m.val) { <option [value]="m.val">{{ m.label }}</option> }
              </select>
              <select [(ngModel)]="dobYear" class="px-2 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] text-xs font-mono">
                <option value="">Year</option>
                @for (y of years; track y) { <option [value]="y">{{ y }}</option> }
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-bold text-stone-500 mb-0.5">Mobile Number *</label>
              <input type="tel" [(ngModel)]="phone" placeholder="+91 9876543210" class="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs font-mono" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-stone-500 mb-0.5">Email Address *</label>
              <input type="email" [(ngModel)]="email" placeholder="you@email.com" class="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
            </div>
          </div>

          <!-- 100% Free Email OTP Verification (Brevo / Resend via Netlify Functions) -->
          <div class="p-3 rounded-2xl bg-stone-50 dark:bg-stone-900/70 space-y-2 border border-stone-200/70 dark:border-stone-800">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold">Free Email OTP Verification (₹0)</span>
              @if (emailOtpVerified()) {
                <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">Verified</span>
              } @else {
                <button
                  type="button"
                  [disabled]="otpCooldown() > 0 || otpSending()"
                  (click)="requestFreeOtp()"
                  [style.background-color]="holiday.activeTheme().accentHex"
                  class="px-2.5 py-1 rounded-lg text-white text-[10px] font-bold disabled:opacity-50">
                  {{ otpCooldown() > 0 ? ('Resend ' + otpCooldown() + 's') : (otpSending() ? 'Sending...' : 'Send Free OTP') }}
                </button>
              }
            </div>

            @if (otpChallenge() && !emailOtpVerified()) {
              <div class="flex gap-1.5">
                <input
                  type="text"
                  maxlength="6"
                  inputmode="numeric"
                  [(ngModel)]="otpInput"
                  placeholder="6-digit OTP"
                  class="flex-1 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] font-mono text-xs tracking-[0.35em] text-center" />
                <button
                  type="button"
                  (click)="confirmFreeOtp()"
                  class="px-3.5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold">
                  Verify
                </button>
              </div>
            }
            @if (otpNotice()) {
              <p class="text-[10px] text-stone-500 leading-snug">{{ otpNotice() }}</p>
            }
          </div>

          <!-- Masked * * * * PIN Component -->
          <div>
            <label class="block text-[10px] font-bold text-stone-500 mb-1">Set Security PIN (* * * *) *</label>
            <app-pin-input [value]="regPin()" (valueChange)="regPin.set($event)" />
          </div>

          <!-- CAPTCHA Verification -->
          <div>
            <label class="block text-[10px] font-bold text-stone-500 mb-1">Security CAPTCHA *</label>
            <div class="flex items-center gap-2">
              <app-captcha-canvas #captchaRef (codeGenerated)="expectedCaptcha.set($event)" />
              <input type="text" maxlength="5" [(ngModel)]="captchaInput" placeholder="Code" class="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono text-xs uppercase tracking-widest" />
            </div>
          </div>

          @if (errorMsg()) { <p class="text-xs text-red-600 font-semibold">{{ errorMsg() }}</p> }

          <button type="button" (click)="submitManualSignUp()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-3 rounded-2xl text-white font-bold text-xs shadow-md">
            Create Spenndly Vault
          </button>
        </div>
      }

      <p class="text-center text-[10px] text-stone-500">Zero dummy data • Private per-user local vault</p>
    </div>
  `
})
export class AuthLoginPageComponent implements AfterViewInit {
  @Output() unlocked = new EventEmitter<void>();
  @ViewChild('captchaRef') captchaComp?: CaptchaCanvasComponent;
  @ViewChild('googleBtnContainer') googleBtnContainer?: ElementRef<HTMLDivElement>;

  readonly auth = inject(AuthVaultService);
  readonly holiday = inject(HolidayEngineService);

  readonly mode = signal<'register' | 'login'>(this.auth.accounts().length > 0 ? 'login' : 'register');
  readonly selectedAccountId = signal<string>(this.auth.accounts()[0]?.id ?? '');
  readonly showClientConfig = signal<boolean>(false);
  readonly expectedCaptcha = signal<string>('');
  readonly errorMsg = signal<string>('');

  readonly regPin = signal<string>('');
  readonly loginPin = signal<string>('');

  readonly otpSending = signal<boolean>(false);
  readonly otpCooldown = signal<number>(0);
  readonly otpChallenge = signal<string>('');
  readonly otpExpiresAt = signal<number>(0);
  readonly emailOtpVerified = signal<boolean>(false);
  readonly otpNotice = signal<string>('');

  firstName = '';
  lastName = '';
  dobDay = '';
  dobMonth = '';
  dobYear = '';
  email = '';
  phone = '';
  captchaInput = '';
  otpInput = '';
  clientIdDraft = '';

  readonly days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
  readonly months = [
    { val: '01', label: 'Jan' }, { val: '02', label: 'Feb' }, { val: '03', label: 'Mar' },
    { val: '04', label: 'Apr' }, { val: '05', label: 'May' }, { val: '06', label: 'Jun' },
    { val: '07', label: 'Jul' }, { val: '08', label: 'Aug' }, { val: '09', label: 'Sep' },
    { val: '10', label: 'Oct' }, { val: '11', label: 'Nov' }, { val: '12', label: 'Dec' }
  ];
  readonly years = Array.from({ length: 75 }, (_, i) => String(new Date().getFullYear() - 13 - i));

  readonly computedAge = computed(() => {
    if (!this.dobYear || !this.dobMonth || !this.dobDay) return null;
    const birth = new Date(`${this.dobYear}-${this.dobMonth}-${this.dobDay}T00:00:00`);
    if (isNaN(birth.getTime())) return null;
    return Math.floor((Date.now() - birth.getTime()) / (365.25 * 24 * 3600 * 1000));
  });

  ngAfterViewInit(): void {
    this.initLiveGoogleSso();
  }

  saveClientId(): void {
    if (!this.auth.saveRuntimeGoogleClientId(this.clientIdDraft)) {
      this.errorMsg.set('Enter a valid Google OAuth Client ID ending in .apps.googleusercontent.com');
      return;
    }
    this.errorMsg.set('');
    this.showClientConfig.set(false);
    setTimeout(() => this.initLiveGoogleSso(), 100);
  }

  private initLiveGoogleSso(): void {
    if (!this.auth.hasConfiguredGoogleClient()) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const googleAccounts = (window as any)?.google?.accounts?.id;
    if (!googleAccounts) {
      setTimeout(() => this.initLiveGoogleSso(), 350);
      return;
    }

    googleAccounts.initialize({
      client_id: this.auth.googleClientId(),
      callback: (response: { credential: string }) => {
        const res = this.auth.decodeGoogleJwtAndSignIn(response.credential);
        if (res.ok) this.unlocked.emit();
        else this.errorMsg.set(res.error ?? 'Google Sign-In failed.');
      },
      auto_select: true,
      itp_support: true,
      use_fedcm_for_button: true,
      cancel_on_tap_outside: false
    });

    if (this.googleBtnContainer?.nativeElement) {
      this.googleBtnContainer.nativeElement.innerHTML = '';
      googleAccounts.renderButton(this.googleBtnContainer.nativeElement, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 340
      });
    }

    // Automatically displays Chrome/FedCM One-Tap account picker for signed-in Google accounts
    googleAccounts.prompt();
  }

  async requestFreeOtp(): Promise<void> {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.otpNotice.set('Enter a valid email address above first.');
      return;
    }
    this.otpSending.set(true);
    this.otpNotice.set('');
    const res = await this.auth.sendFreeEmailOtp(this.email.trim(), this.firstName.trim());
    this.otpSending.set(false);

    if (!res.ok) {
      this.otpNotice.set(res.error || 'Could not send OTP.');
      return;
    }
    this.otpChallenge.set(res.challenge || '');
    this.otpExpiresAt.set(res.expiresAt || 0);
    this.otpNotice.set(`6-digit OTP sent free via ${res.provider} to ${this.email.trim()}.`);
    this.startCooldown();
  }

  async confirmFreeOtp(): Promise<void> {
    const res = await this.auth.verifyFreeEmailOtp(this.email.trim(), this.otpInput.trim(), this.otpChallenge(), this.otpExpiresAt());
    if (res.verified) {
      this.emailOtpVerified.set(true);
      this.otpNotice.set('Email verified successfully!');
    } else {
      this.otpNotice.set(res.error || 'Invalid OTP code.');
    }
  }

  private startCooldown(): void {
    this.otpCooldown.set(30);
    const timer = setInterval(() => {
      const next = this.otpCooldown() - 1;
      this.otpCooldown.set(Math.max(0, next));
      if (next <= 0) clearInterval(timer);
    }, 1000);
  }

  selectedSavedAccount() {
    const id = this.selectedAccountId() || this.auth.accounts()[0]?.id;
    return this.auth.accounts().find((a) => a.id === id) ?? null;
  }

  submitSavedLogin(): void {
    const target = this.selectedSavedAccount();
    if (!target) return;
    const res = this.auth.loginSavedAccount(target.id, this.loginPin());
    if (!res.ok) { this.errorMsg.set(res.error ?? 'Incorrect PIN'); return; }
    this.loginPin.set(''); this.errorMsg.set(''); this.unlocked.emit();
  }

  submitManualSignUp(): void {
    if (this.captchaInput.trim().toUpperCase() !== this.expectedCaptcha()) {
      this.errorMsg.set('CAPTCHA mismatch. Try the refreshed code.');
      this.captchaInput = ''; this.captchaComp?.refresh(); return;
    }
    const isoDob = this.dobYear && this.dobMonth && this.dobDay ? `${this.dobYear}-${this.dobMonth}-${this.dobDay}` : '';
    const res = this.auth.registerManualAccount({
      firstName: this.firstName,
      lastName: this.lastName,
      dob: isoDob,
      email: this.email,
      phone: this.phone,
      pin: this.regPin(),
      emailVerified: this.emailOtpVerified()
    });
    if (!res.ok) {
      this.errorMsg.set(res.error ?? 'Registration failed.');
      this.captchaComp?.refresh(); this.captchaInput = ''; return;
    }
    this.errorMsg.set(''); this.unlocked.emit();
  }
}
