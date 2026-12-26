import { Injectable, inject } from '@angular/core';
import { LedgerStore } from '@entities/ledger/ledger.store';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';

@Injectable({ providedIn: 'root' })
export class SpendlyAiService {
  private readonly ledger = inject(LedgerStore);
  private readonly holiday = inject(HolidayEngineService);

  ask(prompt: string): { reply: string; outOfScope: boolean } {
    const q = prompt.trim().toLowerCase();
    const keywords = ['spend', 'spent', 'money', 'budget', 'friend', 'owe', 'split', 'bill', 'food', 'grocery', 'transport', 'festival', 'diwali', 'holi', 'gurpurab', 'save', 'safe', 'upi', 'qr', 'voice'];
    if (!keywords.some((kw) => q.includes(kw))) {
      return {
        outOfScope: true,
        reply: "I'm Spendly AI, focused strictly on your expenses, budgets, Splitwise settlements, and festival forecasts. Try asking: 'How much do friends owe me?' or 'What is my safe daily spend?'"
      };
    }
    if (q.includes('friend') || q.includes('owe') || q.includes('split')) {
      const total = this.ledger.totalOwedByFriends();
      const names = this.ledger.friendDebts().map((f) => `${f.name} (₹${f.amountInr})`).join(', ');
      return { outOfScope: false, reply: `Friends owe you ₹${total}: ${names || 'All settled!'}. Open Settle to share a UPI Collect QR.` };
    }
    if (q.includes('festival') || q.includes('diwali') || q.includes('holi') || q.includes('gurpurab')) {
      const t = this.holiday.activeTheme();
      return { outOfScope: false, reply: `Active theme: ${t.badgeText}. Spendly automatically applies a ${Math.round((t.cushionMultiplier - 1) * 100)}% celebration cushion.` };
    }
    return {
      outOfScope: false,
      reply: `You have spent ₹${this.ledger.totalSpentInr()} of your ₹${this.ledger.monthlyBudgetInr()} monthly budget. Safe-to-Spend today: ₹${this.ledger.safeToSpendDaily()}/day.`
    };
  }
}
