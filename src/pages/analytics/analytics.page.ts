import { Component, EventEmitter, Output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LedgerStore, ExpenseCategory } from '@entities/ledger/ledger.store';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { AppTab } from '@app/app.component';

type AnalyticsPeriod = 'month' | 'quarter' | 'year' | 'all';

interface CategorySlice {
  category: ExpenseCategory;
  amount: number;
  count: number;
  percent: number;
  color: string;
  dashArray: string;
  dashOffset: number;
}

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  'Food & Dining': '#EA580C',
  'Groceries': '#16A34A',
  'Travel': '#0284C7',
  'Festival & Gifts': '#D97706',
  'Savings': '#0D9488',
  'Bills': '#7C3AED',
  'Other': '#64748B'
};

@Component({
  selector: 'app-analytics-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <!-- Period Switcher -->
      <section class="p-1.5 rounded-2xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 grid grid-cols-4 gap-1 text-[11px] font-bold">
        @for (p of periods; track p.id) {
          <button
            type="button"
            (click)="period.set(p.id); selectedCategory.set(null)"
            [style.background-color]="period() === p.id ? holiday.activeTheme().accentHex : ''"
            [class]="period() === p.id ? 'text-white shadow-xs' : 'text-stone-500'"
            class="py-2 rounded-xl transition">
            {{ p.label }}
          </button>
        }
      </section>

      @if (filteredTxs().length === 0) {
        <section class="p-8 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 text-center space-y-2.5">
          <svg class="w-12 h-12 mx-auto text-stone-300 dark:text-stone-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M18 20V10M12 20V4M6 20v-6"/>
          </svg>
          <h2 class="text-base font-extrabold">No Expense Data to Analyze Yet</h2>
          <p class="text-xs text-stone-500">
            Record expenses using Voice or Manual entry to see your Donut chart, highest spending category, and daily trends.
          </p>
          <button (click)="navigate.emit('add')" [style.background-color]="holiday.activeTheme().accentHex" class="px-4 py-2.5 rounded-xl text-white text-xs font-bold">
            + Add Expense Now
          </button>
        </section>
      } @else {
        <!-- Top Spending Category Callout -->
        @if (topCategory(); as top) {
          <section class="p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
            <div>
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Highest Spending Category</span>
              <h2 class="text-lg font-extrabold mt-0.5 flex items-center gap-2">
                <span class="w-3 h-3 rounded-full" [style.background-color]="top.color"></span>
                <span>{{ top.category }}</span>
              </h2>
              <p class="text-xs text-stone-500 mt-0.5">
                {{ top.percent }}% of total spend across {{ top.count }} transaction(s)
              </p>
            </div>
            <div class="text-right">
              <div class="font-mono text-xl font-extrabold" [style.color]="top.color">₹{{ top.amount }}</div>
              <div class="text-[10px] text-stone-400">of ₹{{ periodTotal() }}</div>
            </div>
          </section>
        }

        <!-- Interactive SVG Donut Chart + Ranked Category Bars -->
        <section class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-stone-500">Category Spend Breakdown</h3>
            @if (selectedCategory()) {
              <button (click)="selectedCategory.set(null)" class="text-[11px] font-bold underline">Show All</button>
            }
          </div>

          <div class="flex items-center justify-center py-1">
            <div class="relative w-44 h-44 flex items-center justify-center">
              <svg class="w-44 h-44 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" class="text-stone-100 dark:text-stone-800" stroke-width="16"/>
                @for (slice of categorySlices(); track slice.category) {
                  <circle
                    cx="60" cy="60" r="44"
                    fill="none"
                    [attr.stroke]="slice.color"
                    stroke-width="16"
                    [attr.stroke-dasharray]="slice.dashArray"
                    [attr.stroke-dashoffset]="slice.dashOffset"
                    (click)="selectedCategory.set(slice.category)"
                    class="cursor-pointer transition-all hover:opacity-80" />
                }
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span class="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Total</span>
                <span class="font-mono text-lg font-extrabold">₹{{ periodTotal() }}</span>
              </div>
            </div>
          </div>

          <!-- Ranked Horizontal Bars (Highest to Lowest) -->
          <div class="space-y-2.5">
            @for (slice of categorySlices(); track slice.category) {
              <button
                type="button"
                (click)="selectedCategory.set(selectedCategory() === slice.category ? null : slice.category)"
                [class]="selectedCategory() === slice.category ? 'ring-2 ring-[#1B4332] bg-stone-50 dark:bg-stone-900' : 'hover:bg-stone-50 dark:hover:bg-stone-900/50'"
                class="w-full p-2.5 rounded-2xl text-left space-y-1.5 transition">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-bold flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full" [style.background-color]="slice.color"></span>
                    <span>{{ slice.category }}</span>
                    <span class="text-[10px] text-stone-400 font-normal">({{ slice.count }})</span>
                  </span>
                  <span class="font-mono font-bold">₹{{ slice.amount }} <span class="text-stone-400 font-normal">• {{ slice.percent }}%</span></span>
                </div>
                <div class="h-2 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div class="h-full rounded-full transition-all" [style.width.%]="slice.percent" [style.background-color]="slice.color"></div>
                </div>
              </button>
            }
          </div>
        </section>

        <!-- Last 7 Days Spending Velocity Chart -->
        <section class="p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-stone-500">Last 7 Days Trend</h3>
          <div class="grid grid-cols-7 gap-1.5 items-end h-28 pt-2">
            @for (day of last7Days(); track day.label) {
              <div class="flex flex-col items-center gap-1 h-full justify-end">
                <span class="text-[9px] font-mono text-stone-400">{{ day.amount > 0 ? ('₹' + day.amount) : '' }}</span>
                <div class="w-full rounded-t-lg transition-all min-h-[6px]"
                     [style.height.%]="day.heightPct"
                     [style.background-color]="day.amount > 0 ? holiday.activeTheme().accentHex : '#E7E5E4'">
                </div>
                <span class="text-[10px] font-semibold text-stone-500">{{ day.label }}</span>
              </div>
            }
          </div>
        </section>

        <!-- Filtered Transactions Drill-Down -->
        <section class="space-y-2">
          <div class="flex items-center justify-between px-1">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              {{ selectedCategory() ? (selectedCategory() + ' Expenses') : 'Expenses in Period' }}
            </h3>
            <span class="text-xs text-stone-500">{{ drilldownTxs().length }} items</span>
          </div>
          @for (tx of drilldownTxs(); track tx.id) {
            <div class="p-3 rounded-2xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold">{{ tx.title }}</div>
                <div class="text-[11px] text-stone-500">{{ tx.category }} • {{ tx.createdAt }}</div>
              </div>
              <span class="font-mono text-xs font-bold text-red-600 dark:text-red-400">-₹{{ tx.amountInr }}</span>
            </div>
          }
        </section>
      }
    </div>
  `
})
export class AnalyticsPageComponent {
  @Output() navigate = new EventEmitter<AppTab>();
  readonly ledger = inject(LedgerStore);
  readonly holiday = inject(HolidayEngineService);

  readonly period = signal<AnalyticsPeriod>('month');
  readonly selectedCategory = signal<ExpenseCategory | null>(null);

  readonly periods: { id: AnalyticsPeriod; label: string }[] = [
    { id: 'month', label: 'Month' },
    { id: 'quarter', label: 'Quarter' },
    { id: 'year', label: 'Year' },
    { id: 'all', label: 'All Time' }
  ];

  readonly filteredTxs = computed(() => {
    const now = new Date();
    const p = this.period();
    return this.ledger.transactions().filter((t) => {
      if (t.isSelfTransfer || t.category === 'Savings') return false;
      if (p === 'all') return true;
      const d = new Date(t.timestampMs || Date.now());
      if (p === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (p === 'quarter') return Math.floor(d.getMonth() / 3) === Math.floor(now.getMonth() / 3) && d.getFullYear() === now.getFullYear();
      return d.getFullYear() === now.getFullYear();
    });
  });

  readonly periodTotal = computed(() =>
    this.filteredTxs().reduce((acc, t) => acc + t.amountInr, 0)
  );

  readonly categorySlices = computed<CategorySlice[]>(() => {
    const total = this.periodTotal();
    if (total <= 0) return [];
    const grouped = new Map<ExpenseCategory, { amount: number; count: number }>();
    for (const t of this.filteredTxs()) {
      const prev = grouped.get(t.category) || { amount: 0, count: 0 };
      grouped.set(t.category, { amount: prev.amount + t.amountInr, count: prev.count + 1 });
    }

    const circumference = 2 * Math.PI * 44; // ~276.46
    let cumulative = 0;

    return Array.from(grouped.entries())
      .sort((a, b) => b[1].amount - a[1].amount)
      .map(([category, info]) => {
        const fraction = info.amount / total;
        const arcLen = Math.max(4, fraction * circumference);
        const offset = -cumulative;
        cumulative += fraction * circumference;
        return {
          category,
          amount: info.amount,
          count: info.count,
          percent: Math.round(fraction * 100),
          color: CATEGORY_COLORS[category] || '#64748B',
          dashArray: `${arcLen} ${circumference}`,
          dashOffset: offset
        };
      });
  });

  readonly topCategory = computed(() => this.categorySlices()[0] ?? null);

  readonly drilldownTxs = computed(() => {
    const cat = this.selectedCategory();
    return cat ? this.filteredTxs().filter((t) => t.category === cat) : this.filteredTxs();
  });

  readonly last7Days = computed(() => {
    const days: { label: string; amount: number; heightPct: number }[] = [];
    const today = new Date();
    const txs = this.ledger.transactions().filter((t) => !t.isSelfTransfer && t.category !== 'Savings');

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const dayTotal = txs
        .filter((t) => {
          const td = new Date(t.timestampMs || Date.now());
          return td.getFullYear() === d.getFullYear() && td.getMonth() === d.getMonth() && td.getDate() === d.getDate();
        })
        .reduce((acc, t) => acc + t.amountInr, 0);
      days.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
        amount: dayTotal,
        heightPct: 10
      });
    }
    const maxAmt = Math.max(1, ...days.map((d) => d.amount));
    return days.map((d) => ({ ...d, heightPct: d.amount > 0 ? Math.max(14, Math.round((d.amount / maxAmt) * 85)) : 8 }));
  });
}
