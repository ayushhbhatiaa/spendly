import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { SpendlyLogoComponent } from '@shared/ui/spendly-logo.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [SpendlyLogoComponent],
  template: `
    <div class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-4">
      <div class="flex items-center gap-3.5">
        <app-spendly-logo [size]="56" [festivalId]="holiday.activeTheme().id" [animated]="true" />
        <div>
          <h2 class="text-lg font-extrabold">{{ auth.currentUser()!.name }}</h2>
          <p class="text-xs text-stone-500">{{ auth.currentUser()!.email }} • {{ auth.currentUser()!.authProvider }}</p>
        </div>
      </div>

      <div class="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/70 space-y-1.5 text-xs">
        <div class="flex justify-between"><span class="text-stone-500">Date of Birth</span><span class="font-mono font-semibold">{{ auth.currentUser()!.dob }}</span></div>
        <div class="flex justify-between"><span class="text-stone-500">UPI Handle</span><span class="font-mono font-semibold">{{ auth.currentUser()!.upiId }}</span></div>
        <div class="flex justify-between"><span class="text-stone-500">Calendar Sync</span><span class="font-bold">{{ holiday.isLiveToday() ? 'Live System Date' : 'Simulated Date / Preview' }}</span></div>
      </div>

      <!-- Perpetual Date Picker + Reset to Today -->
      <div class="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/70 space-y-2">
        <div class="flex items-center justify-between">
          <label class="text-xs font-bold">Auto Festival Date Tester (2020–2100+)</label>
          <button (click)="holiday.resetToLiveToday()" class="text-[11px] font-bold underline">Reset Today</button>
        </div>
        <input type="date" [value]="holiday.getTodayIso()" (change)="onDateChange($event)" class="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] text-xs font-mono" />
      </div>

      <!-- Preview Any of the 21 Synchronized Festival Themes -->
      <div class="space-y-2">
        <label class="block text-xs font-bold">Preview All 21 Synchronized Festival Themes & Logos</label>
        <div class="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
          @for (fest of holiday.allFestivals; track fest.id) {
            <button
              type="button"
              (click)="holiday.previewFestival(fest.id); replaySplash.emit()"
              [class]="holiday.activeTheme().id === fest.id ? 'border-[#1B4332] bg-stone-100 dark:bg-stone-800' : 'border-stone-200 dark:border-stone-800'"
              class="p-1.5 rounded-xl border flex flex-col items-center text-center">
              <app-spendly-logo [size]="32" [festivalId]="fest.id" />
              <span class="mt-1 text-[10px] font-bold truncate w-full">{{ fest.name }}</span>
            </button>
          }
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <button (click)="toggleDark.emit()" class="py-3 px-3 rounded-2xl border border-stone-300 dark:border-stone-700 text-xs font-bold">
          {{ darkMode ? 'Light Mode' : 'Dark Mode' }}
        </button>
        <button (click)="replaySplash.emit()" class="py-3 px-3 rounded-2xl border border-stone-300 dark:border-stone-700 text-xs font-bold">
          Replay 3.2s Splash
        </button>
      </div>

      <button (click)="auth.logout()" class="w-full py-3.5 rounded-2xl bg-red-600 text-white font-bold text-xs">
        Log Out (Preserves Vault Data)
      </button>
    </div>
  `
})
export class ProfilePageComponent {
  @Input() darkMode = false;
  @Output() toggleDark = new EventEmitter<void>();
  @Output() replaySplash = new EventEmitter<void>();
  readonly auth = inject(AuthVaultService);
  readonly holiday = inject(HolidayEngineService);

  onDateChange(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    if (val) this.holiday.setDateFromIso(val);
  }
}
