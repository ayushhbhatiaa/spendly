import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LedgerStore, CATEGORIES, ExpenseCategory } from '@entities/ledger/ledger.store';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';

@Component({
  selector: 'app-budget-planner',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
      <h2 class="text-base font-extrabold">Monthly Budget Planner</h2>
      <div class="grid grid-cols-2 gap-2 text-xs font-bold">
        <label>Salary (₹)<input type="number" inputmode="numeric" min="0" [(ngModel)]="salary" class="mt-1 w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono" /></label>
        <label>Other income (₹)<input type="number" inputmode="numeric" min="0" [(ngModel)]="other" class="mt-1 w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono" /></label>
      </div>
      @for (cat of categories; track cat) {
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-bold">{{ cat }}</span>
            <input type="number" inputmode="numeric" min="0" [attr.aria-label]="cat + ' budget'" [(ngModel)]="limits[cat]" placeholder="₹ limit" class="w-28 px-2.5 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono" />
          </div>
          @if (ledger.plan().limits[cat]; as max) {
            <div class="h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div class="h-full" [style.width.%]="(spent(cat) / max) * 100" [style.background-color]="cat !== 'Savings' && spent(cat) > max ? '#DC2626' : holiday.activeTheme().accentHex"></div>
            </div>
            <div class="text-[11px] text-stone-500">₹{{ spent(cat) }} of ₹{{ max }} {{ cat === 'Savings' ? 'saved' : 'spent' }} this month</div>
          }
        </div>
      }
      <p class="text-xs font-semibold" [class.text-red-600]="left() < 0">{{ total() === 0 ? 'Enter income and limits' : income() === 0 ? 'Planned ₹' + total() : left() < 0 ? 'Over income by ₹' + -left() : 'Unassigned ₹' + left() }}</p>
      @if (message()) { <p class="text-xs font-semibold" role="status">{{ message() }}</p> }
      <button type="button" (click)="save()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-3 rounded-2xl text-white text-sm font-bold">Save Plan</button>
    </section>
  `
})
export class BudgetPlannerComponent implements OnInit {
  readonly ledger = inject(LedgerStore);
  readonly holiday = inject(HolidayEngineService);
  readonly categories = CATEGORIES;
  readonly message = signal('');
  salary: number | null = null;
  other: number | null = null;
  limits: Partial<Record<ExpenseCategory, number | null>> = {};

  ngOnInit(): void {
    const p = this.ledger.plan();
    this.salary = p.salary || null;
    this.other = p.otherIncome || null;
    this.limits = { ...p.limits };
  }
  spent(c: ExpenseCategory): number { return this.ledger.spentByCategory()[c] ?? 0; }
  income(): number { return (this.salary ?? 0) + (this.other ?? 0); }
  total(): number { return this.categories.reduce((a, c) => a + (this.limits[c] ?? 0), 0); }
  left(): number { return this.income() ? this.income() - this.total() : 0; }

  save(): void {
    const all = [this.salary, this.other, ...this.categories.map((c) => this.limits[c])];
    if (all.some((v) => v != null && (!Number.isInteger(v) || v < 0 || v > 1e9))) {
      this.message.set('Use whole rupee amounts between 0 and 100 crore.');
      return;
    }
    if (this.left() < 0) {
      this.message.set('Limits add up to more than your income. Lower them to save.');
      return;
    }
    const limits: Partial<Record<ExpenseCategory, number>> = {};
    for (const c of this.categories) if (this.limits[c]) limits[c] = this.limits[c]!;
    this.ledger.plan.set({ salary: this.salary ?? 0, otherIncome: this.other ?? 0, limits });
    this.message.set('Plan saved.');
  }
}
