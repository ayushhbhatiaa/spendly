import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LedgerStore, FriendDebt } from '@entities/ledger/ledger.store';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';

@Component({
  selector: 'app-settle-budgets-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="space-y-4">
      <section class="p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-stone-500">Monthly Budget</div>
          <div [style.color]="holiday.activeTheme().accentHex" class="font-mono text-lg font-extrabold dark:!text-emerald-400">₹{{ ledger.monthlyBudgetInr() }}</div>
        </div>
        <div class="flex items-center gap-1.5">
          <input type="number" [(ngModel)]="budgetDraft" placeholder="New ₹" class="w-24 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono text-xs" />
          <button (click)="updateBudget()" [style.background-color]="holiday.activeTheme().accentHex" class="px-3 py-2 rounded-xl text-white text-xs font-bold">Set</button>
        </div>
      </section>

      <section class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-extrabold">Pending Friend Settlements</h2>
          <span class="font-mono text-xs font-bold">₹{{ ledger.totalOwedByFriends() }} total</span>
        </div>

        @if (ledger.friendDebts().length === 0) {
          <p class="text-xs text-stone-500 py-2">No pending settlements yet. Split an expense in Add / Voice to generate UPI QR codes.</p>
        }

        @for (friend of ledger.friendDebts(); track friend.id) {
          <div class="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/70 flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-bold">{{ friend.name }}</div>
              <div class="text-xs text-stone-500">{{ friend.reason }} • <span class="font-mono font-bold">₹{{ friend.amountInr }}</span></div>
            </div>
            <div class="flex items-center gap-1.5">
              <button (click)="selectedQrFriend.set(friend)" [style.background-color]="holiday.activeTheme().accentHex" class="px-3 py-1.5 rounded-xl text-white text-xs font-bold">UPI QR</button>
              <button (click)="ledger.settleFriend(friend.id); selectedQrFriend.set(null)" class="px-2.5 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Settled</button>
            </div>
          </div>
        }

        @if (selectedQrFriend(); as f) {
          <div class="mt-3 p-4 rounded-2xl bg-white text-stone-900 border-2 border-[#1B4332] text-center space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider">Scan via GPay / PhonePe / Paytm</div>
            <svg class="w-36 h-36 mx-auto" viewBox="0 0 100 100">
              <rect width="100" height="100" fill="#FFFFFF"/>
              <rect x="10" y="10" width="24" height="24" fill="none" stroke="#141413" stroke-width="4"/><rect x="16" y="16" width="12" height="12" fill="#141413"/>
              <rect x="66" y="10" width="24" height="24" fill="none" stroke="#141413" stroke-width="4"/><rect x="72" y="16" width="12" height="12" fill="#141413"/>
              <rect x="10" y="66" width="24" height="24" fill="none" stroke="#141413" stroke-width="4"/><rect x="16" y="72" width="12" height="12" fill="#141413"/>
              <rect x="44" y="16" width="12" height="12" fill="#1B4332"/><rect x="42" y="42" width="16" height="16" fill="#1B4332"/>
              <rect x="66" y="46" width="10" height="10" fill="#141413"/><rect x="46" y="70" width="14" height="14" fill="#141413"/><rect x="70" y="68" width="18" height="18" fill="#1B4332"/>
            </svg>
            <div class="font-mono text-xs font-bold">Pay ₹{{ f.amountInr }} to {{ auth.currentUser()?.upiId }}</div>
            <div class="text-[11px] text-stone-500 break-all">upi://pay?pa={{ auth.currentUser()?.upiId }}&pn={{ auth.currentUser()?.name }}&am={{ f.amountInr }}&cu=INR</div>
          </div>
        }
      </section>
    </div>
  `
})
export class SettleBudgetsPageComponent {
  readonly ledger = inject(LedgerStore);
  readonly auth = inject(AuthVaultService);
  readonly holiday = inject(HolidayEngineService);
  readonly selectedQrFriend = signal<FriendDebt | null>(null);
  budgetDraft: number | null = null;
  updateBudget(): void { if (this.budgetDraft && this.budgetDraft > 0) { this.ledger.setMonthlyBudget(this.budgetDraft); this.budgetDraft = null; } }
}
