import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { LedgerStore } from '@entities/ledger/ledger.store';
import { SpenndlyLogoComponent } from '@shared/ui/spenndly-logo.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [SpenndlyLogoComponent],
  template: `
    <div class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-4">
      <!-- Clean User Identity Header (Festival List & Date Tester Removed) -->
      <div class="flex items-center gap-3.5">
        @if (auth.currentUser()!.avatarUrl) {
          <img [src]="auth.currentUser()!.avatarUrl" alt="Avatar" class="w-14 h-14 rounded-2xl object-cover border-2 border-stone-200 dark:border-stone-700" />
        } @else {
          <app-spenndly-logo [size]="56" [festivalId]="holiday.activeTheme().id" [animated]="true" />
        }
        <div class="min-w-0">
          <h2 class="text-lg font-extrabold truncate">{{ auth.currentUser()!.name }}</h2>
          <p class="text-xs text-stone-500 truncate">{{ auth.currentUser()!.email }}</p>
          <span class="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
            {{ auth.currentUser()!.authProvider }} {{ auth.currentUser()!.emailVerified ? '• Verified' : '' }}
          </span>
        </div>
      </div>

      <div class="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/70 space-y-1.5 text-xs">
        <div class="flex justify-between"><span class="text-stone-500">Date of Birth</span><span class="font-mono font-semibold">{{ auth.currentUser()!.dob }}</span></div>
        <div class="flex justify-between"><span class="text-stone-500">Mobile</span><span class="font-mono font-semibold">{{ auth.currentUser()!.phone }}</span></div>
        <div class="flex justify-between"><span class="text-stone-500">UPI Handle</span><span class="font-mono font-semibold">{{ auth.currentUser()!.upiId }}</span></div>
        <div class="flex justify-between"><span class="text-stone-500">Seasonal Theme</span><span class="font-bold text-emerald-700 dark:text-emerald-400">Auto-Synced</span></div>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <button (click)="toggleDark.emit()" class="py-3 px-3 rounded-2xl border border-stone-300 dark:border-stone-700 text-xs font-bold">
          {{ darkMode ? 'Light Mode' : 'Dark Mode' }}
        </button>
        <button (click)="replaySplash.emit()" class="py-3 px-3 rounded-2xl border border-stone-300 dark:border-stone-700 text-xs font-bold">
          Replay Intro
        </button>
      </div>

      <div class="flex gap-1.5">
        <input #upi type="text" autocapitalize="none" [value]="auth.currentUser()!.upiId" placeholder="Your UPI ID (name@bank)" class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono text-xs" />
        <button type="button" (click)="upiMsg.set(auth.setUpiId(upi.value) ? 'UPI ID saved.' : 'Enter a valid UPI ID like name@bank.')" [style.background-color]="holiday.activeTheme().accentHex" class="px-3 py-2 rounded-xl text-white text-xs font-bold">Save</button>
      </div>
      <p class="text-xs" role="status">{{ upiMsg() }}</p>

      <!-- Clear All Expenses Control -->
      @if (confirmClear()) {
        <div class="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
          <p class="text-xs font-semibold text-amber-800 dark:text-amber-200">Permanently clear all recorded expenses, bills, and settlements from your vault?</p>
          <div class="grid grid-cols-2 gap-2">
            <button (click)="confirmClear.set(false)" class="py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-bold">Cancel</button>
            <button (click)="clearData()" class="py-2 rounded-xl bg-amber-600 text-white text-xs font-bold">Yes, Clear All</button>
          </div>
        </div>
      } @else {
        <button (click)="confirmClear.set(true)" class="w-full py-3 rounded-2xl border border-amber-500/40 text-amber-700 dark:text-amber-300 font-bold text-xs">
          Clear All My Expenses
        </button>
      }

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
  readonly ledger = inject(LedgerStore);
  readonly upiMsg = signal('');
  readonly confirmClear = signal(false);

  clearData(): void {
    this.ledger.clearAllVaultData();
    this.confirmClear.set(false);
  }
}
