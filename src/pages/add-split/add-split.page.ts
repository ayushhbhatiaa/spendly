import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LedgerStore, ExpenseCategory, CATEGORIES } from '@entities/ledger/ledger.store';
import { CurrencyService } from '@shared/lib/currency.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';
import { VoiceExpenseService, VoiceParsedExpense } from '@features/voice-expense/voice-expense.service';

@Component({
  selector: 'app-add-split-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="space-y-4">
      <!-- Fixed Hinglish & English Voice-to-Expense Card -->
      <section class="p-4 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-3">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-extrabold">Voice-to-Expense (English & Hinglish)</h2>
            <p class="text-[11px] text-stone-500">{{ voice.statusMessage() }}</p>
          </div>
          <button
            type="button"
            (click)="recordVoice()"
            [style.background-color]="voice.isListening() ? '#DC2626' : holiday.activeTheme().accentHex"
            [class.animate-mic-wave]="voice.isListening()"
            class="w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-md">
            @if (voice.isListening()) {
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
            } @else {
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="23"/>
              </svg>
            }
          </button>
        </div>

        @if (voice.liveTranscript()) {
          <div class="px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 text-xs font-medium italic">
            "{{ voice.liveTranscript() }}"
          </div>
        }

        <!-- Direct Natural-Language Parser Input (works on every browser even without mic) -->
        <form (ngSubmit)="parseNaturalText()" class="flex gap-1.5">
          <input
            type="text"
            [(ngModel)]="naturalPhrase"
            name="naturalPhrase"
            placeholder='Speak or type: "Zomato 420 aur auto 80"'
            class="flex-1 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
          <button type="submit" class="px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs font-bold">
            Parse
          </button>
        </form>

        @if (parsedVoiceItems().length > 0) {
          <div class="p-3 rounded-2xl bg-emerald-950/5 dark:bg-emerald-500/10 border border-emerald-700/20 space-y-2">
            @for (item of parsedVoiceItems(); track $index) {
              <div class="flex items-center justify-between text-xs font-semibold gap-2">
                <span class="truncate">{{ item.title }} <span class="text-stone-400 font-normal">({{ item.category }})</span></span>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="font-mono">₹{{ item.amount }}</span>
                  <button type="button" (click)="removeVoiceItem($index)" class="text-red-500 text-[11px] font-bold">×</button>
                </div>
              </div>
            }
            <button type="button" (click)="commitVoiceItems()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-2.5 rounded-xl text-white text-xs font-bold">
              Save All {{ parsedVoiceItems().length }} Voice Entries
            </button>
          </div>
        }
      </section>

      <!-- Manual + Splitwise + Travel Currency Entry -->
      <section class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-extrabold">Manual Expense or Split</h2>
          <span class="px-2.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 font-mono text-xs font-bold">
            {{ currency.selectedCountry().symbol }} {{ currency.selectedCountry().currency }}
          </span>
        </div>

        <input type="number" [(ngModel)]="amount" placeholder="Amount ({{ currency.selectedCountry().symbol }})" class="w-full px-4 py-3 rounded-2xl border border-stone-300 dark:border-stone-700 bg-transparent font-mono text-2xl font-bold" />
        @if (currency.selectedCountry().code !== 'IN' && amount && amount > 0) {
          <p class="text-xs text-emerald-700 dark:text-emerald-400 font-mono">Auto-converted: ₹{{ currency.toInr(amount) }} INR</p>
        }

        <input type="text" [(ngModel)]="title" placeholder="Description (e.g., Groceries, Coffee)" class="w-full px-4 py-3 rounded-2xl border border-stone-300 dark:border-stone-700 bg-transparent text-sm" />

        <div class="grid grid-cols-3 gap-2">
          @for (cat of categories; track cat) {
            <button
              type="button"
              (click)="category.set(cat)"
              [style.background-color]="category() === cat ? holiday.activeTheme().accentHex : ''"
              [class]="category() === cat ? 'text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'"
              class="py-2 px-2 rounded-xl text-xs font-semibold truncate">
              {{ cat }}
            </button>
          }
        </div>

        <div class="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/70 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold">Split 50/50 with Friend (Track My Share Only)</span>
            <input type="checkbox" [(ngModel)]="splitEnabled" class="w-4 h-4" />
          </div>
          @if (splitEnabled) {
            <input type="text" [(ngModel)]="friendName" placeholder="Friend's Name" class="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#181B22] text-xs" />
          }
        </div>

        <button (click)="saveEntry()" [style.background-color]="holiday.activeTheme().accentHex" class="w-full py-3.5 rounded-2xl text-white font-bold text-sm shadow-md">Save Expense</button>
      </section>
    </div>
  `
})
export class AddSplitPageComponent {
  @Output() saved = new EventEmitter<void>();
  readonly ledger = inject(LedgerStore);
  readonly currency = inject(CurrencyService);
  readonly holiday = inject(HolidayEngineService);
  readonly voice = inject(VoiceExpenseService);

  amount: number | null = null;
  title = '';
  splitEnabled = false;
  friendName = '';
  naturalPhrase = '';
  readonly category = signal<ExpenseCategory>('Food & Dining');
  readonly parsedVoiceItems = signal<VoiceParsedExpense[]>([]);
  readonly categories: ExpenseCategory[] = CATEGORIES;

  recordVoice(): void {
    this.voice.toggleListening((items) => {
      if (items.length > 0) this.parsedVoiceItems.set(items);
    });
  }

  parseNaturalText(): void {
    const clean = this.naturalPhrase.trim();
    if (!clean) return;
    const items = this.voice.parseUtterance(clean);
    this.voice.liveTranscript.set(clean);
    this.parsedVoiceItems.set(items);
    this.voice.statusMessage.set(items.length ? `Extracted ${items.length} expense(s)` : 'Include a number/amount to parse.');
  }

  removeVoiceItem(idx: number): void {
    this.parsedVoiceItems.update((list) => list.filter((_, i) => i !== idx));
  }

  commitVoiceItems(): void {
    for (const item of this.parsedVoiceItems()) {
      this.ledger.addTransaction({
        title: item.title, category: item.category, amountInr: this.currency.toInr(item.amount),
        originalAmount: item.amount, currency: this.currency.selectedCountry().currency, source: 'Voice SLM'
      });
    }
    this.parsedVoiceItems.set([]);
    this.naturalPhrase = '';
    this.voice.liveTranscript.set('');
    this.saved.emit();
  }

  saveEntry(): void {
    if (!this.amount || this.amount <= 0) return;
    if (this.splitEnabled && !this.friendName.trim()) {
      alert("Enter your friend's name, or turn off the split.");
      return;
    }
    const totalInr = this.currency.toInr(this.amount);
    if (totalInr < 1 || totalInr > 1e8) {
      alert('Enter an amount between ₹1 and ₹10 crore.');
      return;
    }
    const label = this.title.trim() || this.category();
    if (this.splitEnabled && this.friendName.trim()) {
      const half = Math.round(totalInr / 2);
      this.ledger.addTransaction({
        title: `${label} (Split)`, category: this.category(), amountInr: half,
        originalAmount: this.amount, currency: this.currency.selectedCountry().currency,
        splitNote: `My share ₹${half} • ${this.friendName.trim()} owes ₹${totalInr - half}`, source: 'Splitwise'
      });
      this.ledger.addFriendDebt({
        name: this.friendName.trim(), upiId: `${this.friendName.trim().toLowerCase().replace(/\s+/g, '.')}@okaxis`,
        amountInr: totalInr - half, reason: label
      });
    } else {
      this.ledger.addTransaction({
        title: label, category: this.category(), amountInr: totalInr,
        originalAmount: this.amount, currency: this.currency.selectedCountry().currency, source: 'Manual'
      });
    }
    this.amount = null; this.title = ''; this.friendName = ''; this.splitEnabled = false;
    this.saved.emit();
  }
}
