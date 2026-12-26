import { Injectable, inject } from '@angular/core';
import { LedgerStore } from '@entities/ledger/ledger.store';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';

@Injectable({ providedIn: 'root' })
export class SpenndlyAiService {
  private readonly ledger = inject(LedgerStore);
  private readonly holiday = inject(HolidayEngineService);

  ask(prompt: string): { reply: string; outOfScope: boolean } {
    const q = prompt.trim().toLowerCase();
    const keywords = [
      'spend', 'spent', 'money', 'budget', 'friend', 'owe', 'split', 'bill', 'category', 'top',
      'food', 'grocery', 'transport', 'festival', 'save', 'safe', 'upi', 'qr', 'voice', 'analytics'
    ];
    if (!keywords.some((kw) => q.includes(kw))) {
      return {
        outOfScope: true,
        reply:
          "I'm Spenndly AI, scoped strictly to your personal expenses, category analytics, Splitwise settlements, and budgets. Try asking: 'Which category has my highest spend?' or 'What is my safe daily spend?'"
      };
    }

    if (q.includes('category') || q.includes('top') || q.includes('most') || q.includes('highest')) {
      const txs = this.ledger.transactions().filter((t) => !t.isSelfTransfer);
      if (txs.length === 0) {
        return { outOfScope: false, reply: 'You have ₹0 recorded expenses so far. Add an expense via Voice or Manual entry to see category insights.' };
      }
      const map = new Map<string, number>();
      for (const t of txs) map.set(t.category, (map.get(t.category) || 0) + t.amountInr);
      const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
      const [topCat, topAmt] = sorted[0];
      const pct = Math.round((topAmt / this.ledger.totalSpentInr()) * 100);
      return {
        outOfScope: false,
        reply: `Your highest spending category is ${topCat} at ₹${topAmt} (${pct}% of total spend). Open the Analytics tab for the full visual breakdown.`
      };
    }

    if (q.includes('friend') || q.includes('owe') || q.includes('split')) {
      const total = this.ledger.totalOwedByFriends();
      const names = this.ledger.friendDebts().map((f) => `${f.name} (₹${f.amountInr})`).join(', ');
      return { outOfScope: false, reply: `Friends currently owe you ₹${total}: ${names || 'All settled!'}. Open Settle to share a UPI QR.` };
    }

    if (q.includes('festival')) {
      const t = this.holiday.activeTheme();
      return { outOfScope: false, reply: `Active seasonal mode: ${t.badgeText}. Spenndly adjusts automatically to your device date.` };
    }

    return {
      outOfScope: false,
      reply: `You have spent ₹${this.ledger.totalSpentInr()} of your ₹${this.ledger.monthlyBudgetInr()} monthly budget. Safe-to-Spend today: ₹${this.ledger.safeToSpendDaily()}/day.`
    };
  }
}
