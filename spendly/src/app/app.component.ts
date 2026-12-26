import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { CurrencyService } from '@shared/lib/currency.service';
import { SpendlyLogoComponent } from '@shared/ui/spendly-logo.component';
import { AuthLoginPageComponent } from '@pages/auth-login/auth-login.page';
import { DashboardPageComponent } from '@pages/dashboard/dashboard.page';
import { AddSplitPageComponent } from '@pages/add-split/add-split.page';
import { SettleBudgetsPageComponent } from '@pages/settle-budgets/settle-budgets.page';
import { AiCopilotPageComponent } from '@pages/ai-copilot/ai-copilot.page';
import { ProfilePageComponent } from '@pages/profile/profile.page';

export type AppTab = 'home' | 'add' | 'settle' | 'ai' | 'profile';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    SpendlyLogoComponent,
    AuthLoginPageComponent,
    DashboardPageComponent,
    AddSplitPageComponent,
    SettleBudgetsPageComponent,
    AiCopilotPageComponent,
    ProfilePageComponent
  ],
  template: `
    <!-- Synchronized 3.2-Second Festival App Launch Splash -->
    @if (showSplash()) {
      <div
        [style.background]="holiday.activeTheme().skyGradient"
        class="fixed inset-0 z-50 flex flex-col items-center justify-center text-white px-6 text-center transition-opacity duration-500">
        <app-spendly-logo [size]="104" [festivalId]="holiday.activeTheme().id" [animated]="true" />
        <h1 class="mt-6 text-5xl font-editorial tracking-wide">Spendly</h1>
        <p class="mt-1.5 text-xs uppercase tracking-[0.22em] text-white/85">
          {{ holiday.activeTheme().badgeText }}
        </p>
        <div class="mt-6 w-48 h-1.5 rounded-full bg-white/20 overflow-hidden">
          <div class="h-full bg-amber-300 rounded-full animate-splash-progress"></div>
        </div>
      </div>
    }

    <div [class.dark]="darkMode()" class="min-h-screen bg-stone-200/70 dark:bg-neutral-950 flex justify-center">
      <div
        [style.background-color]="darkMode() ? '#0F1115' : holiday.activeTheme().accentSoftBg"
        class="relative w-full max-w-[472px] min-h-screen text-[#141413] dark:text-stone-100 shadow-2xl flex flex-col overflow-x-hidden transition-colors duration-500">
        @if (!auth.isAuthenticated()) {
          <app-auth-login-page (unlocked)="onUserUnlocked()" />
        } @else {
          <!-- Synchronized Festive Sky Header -->
          <header [style.background]="holiday.activeTheme().skyGradient" class="relative px-4 pt-4 pb-11 text-white transition-all duration-500 overflow-hidden">
            <div class="pointer-events-none absolute inset-0 opacity-30 flex items-center justify-center">
              <span class="text-[11px] uppercase tracking-[0.3em] font-semibold">
                {{ holiday.activeTheme().motifLabel }}
              </span>
            </div>

            <div class="relative z-10 flex items-center justify-between gap-2">
              <button (click)="onLogoClick()" class="flex items-center gap-2.5 text-left">
                <app-spendly-logo [size]="38" [festivalId]="holiday.activeTheme().id" [animated]="logoPulse()" />
                <div>
                  <div class="font-extrabold text-base leading-none tracking-tight">Spendly</div>
                  <div class="text-[11px] text-white/90 mt-0.5 font-medium">
                    {{ holiday.activeTheme().badgeText }}
                  </div>
                </div>
              </button>

              <div class="flex items-center gap-2">
                <button
                  (click)="showCountryPicker.set(!showCountryPicker())"
                  class="px-2.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 border border-white/20">
                  <span>{{ currency.selectedCountry().code }}</span>
                  <span class="opacity-70">•</span>
                  <span class="font-mono">{{ currency.selectedCountry().currency }}</span>
                </button>

                <button
                  (click)="activeTab.set('profile')"
                  aria-label="Open Profile"
                  [style.color]="holiday.activeTheme().accentHex"
                  class="w-9 h-9 rounded-full bg-white font-extrabold text-xs flex items-center justify-center shadow-sm border-2 border-white/60">
                  {{ auth.currentUser()!.initials }}
                </button>
              </div>
            </div>

            @if (showCountryPicker()) {
              <div class="relative z-20 mt-3 p-2.5 rounded-2xl bg-white/95 dark:bg-[#181B22]/95 text-[#141413] dark:text-stone-100 shadow-xl border border-stone-200 dark:border-stone-800 grid grid-cols-2 gap-1.5">
                @for (c of currency.countries; track c.code) {
                  <button
                    (click)="currency.selectCountry(c.code); showCountryPicker.set(false)"
                    [class.ring-2]="currency.selectedCountry().code === c.code"
                    class="px-2.5 py-2 rounded-xl text-left text-xs flex items-center justify-between hover:bg-stone-100 dark:hover:bg-stone-800 ring-[#1B4332]">
                    <span class="font-semibold">{{ c.name }}</span>
                    <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-stone-200/70 dark:bg-stone-800">
                      {{ c.symbol }} {{ c.currency }}
                    </span>
                  </button>
                }
              </div>
            }
          </header>

          <main class="relative z-10 -mt-6 flex-1 px-4 pb-28 space-y-4">
            @switch (activeTab()) {
              @case ('home') { <app-dashboard-page (navigate)="activeTab.set($event)" /> }
              @case ('add') { <app-add-split-page (saved)="activeTab.set('home')" /> }
              @case ('settle') { <app-settle-budgets-page /> }
              @case ('ai') { <app-ai-copilot-page /> }
              @case ('profile') {
                <app-profile-page
                  [darkMode]="darkMode()"
                  (toggleDark)="darkMode.set(!darkMode())"
                  (replaySplash)="triggerSplash()" />
              }
            }
          </main>

          <!-- Floating Bottom Dock Synchronized to Active Festival Accent -->
          <nav class="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-24px)] max-w-[448px] rounded-2xl bg-white/90 dark:bg-[#181B22]/90 backdrop-blur-xl border border-stone-200/80 dark:border-stone-800 shadow-lg px-2 py-1.5 flex items-center justify-around">
            @for (item of navItems; track item.id) {
              <button
                (click)="activeTab.set(item.id)"
                [style.background-color]="activeTab() === item.id ? holiday.activeTheme().accentHex : 'transparent'"
                [class]="activeTab() === item.id ? 'text-white shadow-sm' : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/70'"
                class="flex-1 py-2 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path [attr.d]="item.iconPath" />
                </svg>
                <span class="text-[11px] font-semibold tracking-tight">{{ item.label }}</span>
              </button>
            }
          </nav>
        }
      </div>
    </div>
  `
})
export class AppComponent implements OnInit {
  readonly auth = inject(AuthVaultService);
  readonly holiday = inject(HolidayEngineService);
  readonly currency = inject(CurrencyService);

  readonly activeTab = signal<AppTab>('home');
  readonly darkMode = signal<boolean>(false);
  readonly showSplash = signal<boolean>(true);
  readonly logoPulse = signal<boolean>(false);
  readonly showCountryPicker = signal<boolean>(false);

  readonly navItems: { id: AppTab; label: string; iconPath: string }[] = [
    { id: 'home', label: 'Home', iconPath: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z' },
    { id: 'add', label: 'Add / Voice', iconPath: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8' },
    { id: 'settle', label: 'Settle', iconPath: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 17h6M17 14v6' },
    { id: 'ai', label: 'Spendly AI', iconPath: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z' }
  ];

  ngOnInit(): void {
    this.triggerSplash();
  }

  onUserUnlocked(): void {
    this.activeTab.set('home');
    this.triggerSplash();
  }

  onLogoClick(): void {
    this.activeTab.set('home');
    this.logoPulse.set(false);
    setTimeout(() => this.logoPulse.set(true), 10);
    setTimeout(() => this.logoPulse.set(false), 1400);
  }

  triggerSplash(): void {
    this.showSplash.set(true);
    setTimeout(() => this.showSplash.set(false), 3200);
  }
}
