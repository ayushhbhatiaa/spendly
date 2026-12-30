import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';

export type ExpenseCategory = 'Food & Dining' | 'Groceries' | 'Travel' | 'Savings' | 'Festival & Gifts' | 'Bills' | 'Other';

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

export const CATEGORIES: ExpenseCategory[] = ['Food & Dining', 'Groceries', 'Travel', 'Savings', 'Festival & Gifts', 'Bills', 'Other'];

export interface BudgetPlan {
  salary: number;
  otherIncome: number;
  limits: Partial<Record<ExpenseCategory, number>>;
}
const emptyPlan = (): BudgetPlan => ({ salary: 0, otherIncome: 0, limits: {} });
const stamp = (ms: number) => new Date(ms).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const migrate = (t: TransactionItem): TransactionItem => ({
  ...t,
  category: (t.category as string) === 'Transport' ? 'Travel' : t.category,
  createdAt: t.timestampMs ? stamp(t.timestampMs) : t.createdAt
});

@Injectable({ providedIn: 'root' })
export class LedgerStore {
  private readonly auth = inject(AuthVaultService);
  private loadedForUserId: string | null = null;

  // Guaranteed zero pre-added / dummy expenses
  readonly manualBudgetInr = signal<number>(20000);
  readonly plan = signal<BudgetPlan>(emptyPlan());
  readonly income = computed(() => this.plan().salary + this.plan().otherIncome);
  // With income set, spendable = income minus the savings target.
  readonly monthlyBudgetInr = computed(() =>
    this.income() > 0 ? Math.max(0, this.income() - (this.plan().limits['Savings'] ?? 0)) : this.manualBudgetInr()
  );
  readonly transactions = signal<TransactionItem[]>([]);
  readonly friendDebts = signal<FriendDebt[]>([]);
  readonly bills = signal<BillReminder[]>([]);

  constructor() {
    this.purgeLegacyDummyData();
    document.addEventListener('visibilitychange', () => this.today.set(new Date().toDateString()));

    effect(
      () => {
        const user = this.auth.currentUser();
        if (!user) {
          this.loadedForUserId = null;
          this.manualBudgetInr.set(20000);
          this.plan.set(emptyPlan());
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
            monthlyBudgetInr: this.manualBudgetInr(),
            plan: this.plan(),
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
        this.plan.set(emptyPlan());
        this.manualBudgetInr.set(20000);
        this.transactions.set([]);
        this.friendDebts.set([]);
        this.bills.set([]);
        return;
      }
      const parsed = JSON.parse(raw);
      this.manualBudgetInr.set(parsed.monthlyBudgetInr ?? 20000);
      this.plan.set({ ...emptyPlan(), ...parsed.plan });
      this.transactions.set(Array.isArray(parsed.transactions) ? parsed.transactions.map(migrate) : []);
      this.friendDebts.set(Array.isArray(parsed.friendDebts) ? parsed.friendDebts : []);
      this.bills.set(Array.isArray(parsed.bills) ? parsed.bills : []);
    } catch {
      // Keep a copy of unreadable data before the next save replaces it.
      const bad = localStorage.getItem(`spenndly_vault_ledger_v2_${userId}`);
      if (bad) localStorage.setItem(`spenndly_corrupt_backup_${userId}`, bad);
      this.plan.set(emptyPlan());
      this.transactions.set([]);
      this.friendDebts.set([]);
      this.bills.set([]);
    }
  }

  // Changes when the app is reopened on a new day, so monthly totals roll over.
  readonly today = signal(new Date().toDateString());

  readonly spentByCategory = computed(() => {
    const now = new Date(this.today());
    const out: Partial<Record<ExpenseCategory, number>> = {};
    for (const x of this.transactions()) {
      const d = new Date(x.timestampMs);
      if (x.isSelfTransfer || d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) continue;
      out[x.category] = (out[x.category] ?? 0) + x.amountInr;
    }
    return out;
  });

  // This month only. Savings is money kept, so it is not counted as spending.
  readonly totalSpentInr = computed(() =>
    Object.entries(this.spentByCategory()).reduce((acc, [c, v]) => acc + (c === 'Savings' ? 0 : v), 0)
  );

  readonly totalOwedByFriends = computed(() =>
    this.friendDebts().reduce((acc, f) => acc + f.amountInr, 0)
  );

  readonly safeToSpendDaily = computed(() => {
    const remaining = Math.max(0, this.monthlyBudgetInr() - this.totalSpentInr());
    const today = new Date(this.today());
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    return Math.round(remaining / Math.max(1, lastDay - today.getDate() + 1));
  });

  setMonthlyBudget(amount: number): void {
    if (amount > 0) this.manualBudgetInr.set(Math.round(amount));
  }

  addTransaction(tx: Omit<TransactionItem, 'id' | 'createdAt' | 'timestampMs'>): void {
    if (!(tx.amountInr >= 1 && tx.amountInr <= 1e8)) return;
    const now = Date.now();
    this.transactions.update((list) => [
      { ...tx, id: 'tx-' + now + '-' + Math.floor(Math.random() * 1000), createdAt: stamp(now), timestampMs: now },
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
    if (!title.trim() || !(amountInr >= 1 && amountInr <= 1e8)) return;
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
