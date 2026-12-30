import { Component, inject, signal } from '@angular/core';
import * as QRCode from 'qrcode';
import { BudgetPlannerComponent } from './budget-planner.component';
import { LedgerStore, FriendDebt } from '@entities/ledger/ledger.store';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';

@Component({
  selector: 'app-settle-budgets-page',
  standalone: true,
  imports: [BudgetPlannerComponent],
  template: `
    <div class="space-y-4">
      <app-budget-planner />

      <section class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-extrabold">Pending Friend Settlements</h2>
          <span class="font-mono text-xs font-bold">₹{{ ledger.totalOwedByFriends() }} total</span>
        </div>

        @if (ledger.friendDebts().length === 0) {
          <p class="text-xs text-stone-500 py-2">No pending settlements yet. Split an expense in the Add tab to generate UPI QR codes.</p>
        }

        @for (friend of ledger.friendDebts(); track friend.id) {
          <div class="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/70 flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-bold">{{ friend.name }}</div>
              <div class="text-xs text-stone-500">{{ friend.reason }} • <span class="font-mono font-bold">₹{{ friend.amountInr }}</span></div>
            </div>
            <div class="flex items-center gap-1.5">
              <button (click)="showQr(friend)" [style.background-color]="holiday.activeTheme().accentHex" class="px-3 py-1.5 rounded-xl text-white text-xs font-bold">UPI QR</button>
              <button (click)="ledger.settleFriend(friend.id); selectedQrFriend.set(null)" class="px-2.5 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Settled</button>
            </div>
          </div>
        }

        @if (selectedQrFriend(); as f) {
          <div class="mt-3 p-4 rounded-2xl bg-white text-stone-900 border-2 border-[#1B4332] text-center space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider">Scan via GPay / PhonePe / Paytm</div>
            @if (qr()) {
              <img [src]="qr()" alt="UPI payment QR" class="w-44 h-44 mx-auto" />
              <div class="font-mono text-xs font-bold break-all">Pay ₹{{ f.amountInr }} to {{ auth.currentUser()?.upiId }}</div>
            } @else {
              <p class="text-xs">Add your UPI ID in Profile to get a payment QR.</p>
            }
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
  readonly qr = signal('');

  async showQr(f: FriendDebt): Promise<void> {
    this.selectedQrFriend.set(f);
    this.qr.set('');
    const me = this.auth.currentUser();
    if (!me?.upiId) return;
    const url = `upi://pay?pa=${encodeURIComponent(me.upiId).replace('%40', '@')}&pn=${encodeURIComponent(me.name)}&am=${f.amountInr}&cu=INR`;
    this.qr.set(await QRCode.toDataURL(url, { width: 352, margin: 2 }));
  }
}
