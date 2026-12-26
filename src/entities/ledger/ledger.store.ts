import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';

export type ExpenseCategory = 'Food & Dining' | 'Groceries' | 'Transport' | 'Festival & Gifts' | 'Bills' | 'Other';

export interface TransactionItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  amountInr: number;
  originalAmount: number;
  currency: string;
  isSelfTransfer?: boolean;
  splitNote?: string;
  source: 'SMS Auto-Sync' | 'Manual' | 'Splitwise' | 'Voice SLM';
  createdAt: string;
  timestampMs: number;
}

export interface FriendDebt {
  id: string;
  name: string;
  upiId: string;
  amountInr: number;
  reason: string;
}

export interface BillReminder {
  id: string;
  title: string;
  amountInr: number;
  dueLabel: string;
  snoozed: boolean;
}

const LEGACY_KEYS = ['spendly_ledger_v1', 'spendly_accounts_registry_v2', 'spendly_accounts_registry_v3', 'spendly_accounts_registry_final_v4'];

@Injectable({ providedIn: 'root' })
export class LedgerStore {
  private readonly auth = inject(AuthVaultService);
  private loadedForUserId: string | null = null;

  // Guaranteed zero pre-added / dummy expenses
  readonly monthlyBudgetInr = signal<number>(20000);
  readonly transactions = signal<TransactionItem[]>([]);
  readonly friendDebts = signal<FriendDebt[]>([]);
  readonly bills = signal<BillReminder[]>([]);

  constructor() {
    this.purgeLegacyDummyData();

    effect(
      () => {
        const user = this.auth.currentUser();
        if (!user) {
          this.loadedForUserId = null;
          this.monthlyBudgetInr.set(20000);
          this.transactions.set([]);
          this.friendDebts.set([]);
          this.bills.set([]);
          return;
        }
        if (this.loadedForUserId !== user.id) {
          this.loadUserVault(user.id);
          this.loadedForUserId = user.id;
        }
      },
      { allowSignalWrites: true }
    );

    effect(() => {
      const userId = this.auth.currentUserId();
      if (!userId || this.loadedForUserId !== userId) return;
      try {
        localStorage.setItem(
          `spenndly_vault_ledger_v2_${userId}`,
          JSON.stringify({
            monthlyBudgetInr: this.monthlyBudgetInr(),
            transactions: this.transactions(),
            friendDebts: this.friendDebts(),
            bills: this.bills()
          })
        );
      } catch { /* ignore */ }
    });
  }

  private purgeLegacyDummyData(): void {
    try {
      if (localStorage.getItem('spenndly_clean_purge_v2')) return;
      for (const k of LEGACY_KEYS) localStorage.removeItem(k);
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith('spendly_vault_ledger_')) {
          localStorage.removeItem(key);
        }
      }
      localStorage.setItem('spenndly_clean_purge_v2', '1');
    } catch { /* ignore */ }
  }

  private loadUserVault(userId: string): void {
    try {
      const raw = localStorage.getItem(`spenndly_vault_ledger_v2_${userId}`);
      if (!raw) {
        this.monthlyBudgetInr.set(20000);
        this.transactions.set([]);
        this.friendDebts.set([]);
        this.bills.set([]);
        return;
      }
      const parsed = JSON.parse(raw);
      this.monthlyBudgetInr.set(parsed.monthlyBudgetInr ?? 20000);
      this.transactions.set(Array.isArray(parsed.transactions) ? parsed.transactions : []);
      this.friendDebts.set(Array.isArray(parsed.friendDebts) ? parsed.friendDebts : []);
      this.bills.set(Array.isArray(parsed.bills) ? parsed.bills : []);
    } catch {
      this.transactions.set([]);
      this.friendDebts.set([]);
      this.bills.set([]);
    }
  }

  readonly totalSpentInr = computed(() =>
    this.transactions().filter((t) => !t.isSelfTransfer).reduce((acc, t) => acc + t.amountInr, 0)
  );

  readonly totalOwedByFriends = computed(() =>
    this.friendDebts().reduce((acc, f) => acc + f.amountInr, 0)
  );

  readonly safeToSpendDaily = computed(() => {
    const remaining = Math.max(0, this.monthlyBudgetInr() - this.totalSpentInr());
    const today = new Date();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    return Math.round(remaining / Math.max(1, lastDay - today.getDate() + 1));
  });

  setMonthlyBudget(amount: number): void {
    if (amount > 0) this.monthlyBudgetInr.set(Math.round(amount));
  }

  addTransaction(tx: Omit<TransactionItem, 'id' | 'createdAt' | 'timestampMs'>): void {
    const now = Date.now();
    const label = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.transactions.update((list) => [
      { ...tx, id: 'tx-' + now + '-' + Math.floor(Math.random() * 1000), createdAt: `Today, ${label}`, timestampMs: now },
      ...list
    ]);
  }

  deleteTransaction(id: string): void {
    this.transactions.update((list) => list.filter((t) => t.id !== id));
  }

  clearAllVaultData(): void {
    this.transactions.set([]);
    this.friendDebts.set([]);
    this.bills.set([]);
  }

  addFriendDebt(debt: Omit<FriendDebt, 'id'>): void {
    this.friendDebts.update((list) => [{ ...debt, id: 'f-' + Date.now() }, ...list]);
  }

  settleFriend(id: string): void {
    this.friendDebts.update((list) => list.filter((f) => f.id !== id));
  }

  addBillReminder(title: string, amountInr: number, dueLabel: string): void {
    if (!title.trim() || amountInr <= 0) return;
    this.bills.update((list) => [
      { id: 'b-' + Date.now(), title: title.trim(), amountInr: Math.round(amountInr), dueLabel: dueLabel || 'Due soon', snoozed: false },
      ...list
    ]);
  }

  snoozeBill(id: string): void {
    this.bills.update((list) =>
      list.map((b) => (b.id === id ? { ...b, snoozed: !b.snoozed, dueLabel: b.snoozed ? 'Due soon' : 'Snoozed +1 day' } : b))
    );
  }

  payBill(id: string): void {
    const bill = this.bills().find((b) => b.id === id);
    if (!bill) return;
    this.addTransaction({
      title: bill.title, category: 'Bills', amountInr: bill.amountInr,
      originalAmount: bill.amountInr, currency: 'INR', source: 'Manual'
    });
    this.bills.update((list) => list.filter((b) => b.id !== id));
  }
}
