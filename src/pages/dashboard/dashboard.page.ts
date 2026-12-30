import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LedgerStore } from '@entities/ledger/ledger.store';
import { EdgeSlmParserService } from '@features/sms-parser/edge-slm-parser.service';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { AppTab } from '@app/app.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Daily Safe-to-Spend Hero -->
    <section class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200/90 dark:border-stone-800 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold uppercase tracking-wider text-stone-500">
          {{ auth.currentUser()?.firstName }}'s Safe Daily Spend
        </span>
        <button (click)="navigate.emit('settle')" class="px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold">
          Owed ₹{{ ledger.totalOwedByFriends() }} →
        </button>
      </div>

      <div class="mt-2 flex items-baseline justify-between gap-2">
        <div>
          <span [style.color]="holiday.activeTheme().accentHex" class="text-4xl font-extrabold font-mono tabular-nums dark:!text-emerald-400">
            ₹{{ ledger.safeToSpendDaily() }}
          </span>
          <span class="ml-1.5 text-xs font-medium text-stone-500">per day</span>
        </div>

        <button
          (click)="navigate.emit('analytics')"
          [style.background-color]="holiday.activeTheme().accentHex"
          class="px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M18 20V10M12 20V4M6 20v-6"/>
          </svg>
          <span>Insights</span>
        </button>
      </div>

      <div class="mt-3 h-2 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
        <div class="h-full rounded-full transition-all" [style.background]="holiday.activeTheme().skyGradient" [style.width.%]="spendPercent()"></div>
      </div>

      <div class="mt-2 flex justify-between text-xs text-stone-500 font-mono tabular-nums">
        <span>Spent ₹{{ ledger.totalSpentInr() }}</span>
        <span>Budget ₹{{ ledger.monthlyBudgetInr() }}</span>
      </div>
    </section>

    <!-- Real Bank / UPI SMS Paste Parser (Zero Random Dummy Expenses) -->
    <section class="p-4 rounded-2xl bg-white dark:bg-[#181B22] border border-stone-200/90 dark:border-stone-800 space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full" [class]="smsEnabled() ? 'bg-emerald-500' : 'bg-stone-400'"></span>
          <div>
            <div class="text-xs font-bold">On-Device Bank SMS Parser: {{ smsEnabled() ? 'ON' : 'OFF' }}</div>
            <div class="text-[11px] text-stone-500">Paste any real UPI / bank debit alert to auto-record</div>
          </div>
        </div>
        <button (click)="showSmsDrawer.set(!showSmsDrawer())" class="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs font-bold">
          {{ showSmsDrawer() ? 'Close' : 'Paste SMS' }}
        </button>
      </div>

      @if (showSmsDrawer()) {
        <div class="space-y-2 pt-1">
          <textarea
            rows="2"
            [(ngModel)]="rawSmsInput"
            placeholder="Paste bank SMS here (e.g., Debited Rs. 450 via UPI to Swiggy)..."
            class="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs font-mono"></textarea>
          @if (smsError()) {
            <p class="text-[11px] text-red-600 font-semibold">{{ smsError() }}</p>
          }
          <button (click)="parseRealSms()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-2 rounded-xl text-white text-xs font-bold">
            Parse & Record Transaction
          </button>
        </div>
      }
    </section>

    <!-- Upcoming Bill Reminders -->
    <section class="p-4 rounded-2xl bg-white dark:bg-[#181B22] border border-stone-200/90 dark:border-stone-800 space-y-2.5">
      <div class="flex items-center justify-between">
        <h2 class="text-xs font-extrabold uppercase tracking-wider text-stone-500">Bill Reminders</h2>
        <button (click)="showAddBill.set(!showAddBill())" [style.color]="holiday.activeTheme().accentHex" class="text-xs font-bold dark:!text-emerald-400">
          {{ showAddBill() ? 'Close' : '+ Add Bill' }}
        </button>
      </div>

      @if (showAddBill()) {
        <div class="p-3 rounded-xl bg-stone-50 dark:bg-stone-900/80 space-y-2">
          <div class="grid grid-cols-2 gap-2">
            <input type="text" [(ngModel)]="newBillTitle" placeholder="Bill name (e.g., WiFi)" class="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] text-xs" />
            <input type="number" [(ngModel)]="newBillAmount" placeholder="Amount (₹)" class="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] text-xs font-mono" />
          </div>
          <button (click)="createBill()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-2 rounded-lg text-white text-xs font-bold">Save Bill</button>
        </div>
      }

      @if (ledger.bills().length === 0) {
        <p class="text-xs text-stone-500 py-1">No bills added yet.</p>
      }

      @for (bill of ledger.bills(); track bill.id) {
        <div class="p-3 rounded-xl bg-stone-50 dark:bg-stone-900/70 flex items-center justify-between gap-2">
          <div>
            <div class="text-sm font-bold">{{ bill.title }} • <span class="font-mono">₹{{ bill.amountInr }}</span></div>
            <div class="text-xs" [class]="bill.snoozed ? 'text-amber-600 font-semibold' : 'text-stone-500'">{{ bill.dueLabel }}</div>
          </div>
          <div class="flex items-center gap-1.5">
            <button (click)="ledger.snoozeBill(bill.id)" title="Snooze" class="p-2 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                <line x1="2" y1="2" x2="22" y2="22"/>
              </svg>
            </button>
            <button (click)="ledger.payBill(bill.id)" [style.background-color]="holiday.activeTheme().accentHex" class="px-3.5 py-2 rounded-xl text-white text-xs font-bold">Pay</button>
          </div>
        </div>
      }
    </section>

    <!-- User's Real Ledger (Zero Pre-Added Dummy Expenses) -->
    <section class="space-y-2">
      <div class="flex items-center justify-between px-1">
        <h2 class="text-xs font-extrabold uppercase tracking-wider text-stone-500">Recent Expenses</h2>
        <span class="text-xs text-stone-500">{{ ledger.transactions().length }} entries</span>
      </div>

      @if (ledger.transactions().length === 0) {
        <div class="p-6 rounded-2xl bg-white dark:bg-[#181B22] border border-dashed border-stone-300 dark:border-stone-700 text-center space-y-2">
          <p class="text-sm font-bold">No expenses recorded yet (₹0)</p>
          <p class="text-xs text-stone-500">Tap Add below to record via Voice, Manual Entry, or Splitwise.</p>
          <button (click)="navigate.emit('add')" [style.background-color]="holiday.activeTheme().accentHex" class="mt-1 px-4 py-2 rounded-xl text-white text-xs font-bold">+ Add First Expense</button>
        </div>
      }

      @for (tx of ledger.transactions(); track tx.id) {
        <div class="p-3.5 rounded-2xl bg-white dark:bg-[#181B22] border border-stone-200/90 dark:border-stone-800 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-sm font-bold leading-snug truncate">{{ tx.title }}</div>
            <div class="text-xs text-stone-500 mt-0.5 truncate">{{ tx.splitNote || (tx.category + ' • ' + tx.source) }}</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <div class="text-right">
              <div class="font-mono font-bold text-sm text-red-600 dark:text-red-400 tabular-nums">-₹{{ tx.amountInr }}</div>
              <div class="text-[10px] text-stone-400">{{ tx.createdAt }}</div>
            </div>
            <button (click)="remove(tx.id, tx.title)" title="Delete expense" class="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              </svg>
            </button>
          </div>
        </div>
      }
    </section>
  `
})
export class DashboardPageComponent {
  @Output() navigate = new EventEmitter<AppTab>();
  readonly ledger = inject(LedgerStore);
  readonly smsParser = inject(EdgeSlmParserService);
  readonly auth = inject(AuthVaultService);
  readonly holiday = inject(HolidayEngineService);

  readonly smsEnabled = signal(true);
  readonly showSmsDrawer = signal(false);
  readonly smsError = signal('');
  readonly showAddBill = signal(false);

  rawSmsInput = '';
  newBillTitle = '';
  newBillAmount: number | null = null;

  spendPercent(): number {
    return Math.min(100, Math.round((this.ledger.totalSpentInr() / Math.max(1, this.ledger.monthlyBudgetInr())) * 100));
  }

  remove(id: string, title: string): void {
    if (confirm(`Delete "${title}"?`)) this.ledger.deleteTransaction(id);
  }

  createBill(): void {
    if (!this.newBillTitle.trim() || !this.newBillAmount || this.newBillAmount <= 0) return;
    this.ledger.addBillReminder(this.newBillTitle, this.newBillAmount, 'Due soon');
    this.newBillTitle = ''; this.newBillAmount = null; this.showAddBill.set(false);
  }

  parseRealSms(): void {
    if (!this.smsEnabled()) return;
    const parsed = this.smsParser.parseSms(this.rawSmsInput);
    if (!parsed) {
      this.smsError.set('No debit found. Paste a payment SMS with a ₹ / Rs. amount.');
      return;
    }
    this.smsError.set('');
    this.ledger.addTransaction({
      title: parsed.merchant, category: parsed.category, amountInr: parsed.amountInr,
      originalAmount: parsed.amountInr, currency: 'INR', isSelfTransfer: parsed.isSelfTransfer, source: 'SMS Auto-Sync'
    });
    this.rawSmsInput = '';
    this.showSmsDrawer.set(false);
  }
}
