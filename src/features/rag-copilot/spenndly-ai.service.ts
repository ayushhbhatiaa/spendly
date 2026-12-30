import { Injectable, inject } from '@angular/core';
import { LedgerStore, ExpenseCategory } from '@entities/ledger/ledger.store';

@Injectable({ providedIn: 'root' })
export class SpenndlyAiService {
  private readonly ledger = inject(LedgerStore);

  ask(prompt: string): { reply: string; outOfScope: boolean } {
    const q = prompt.trim().toLowerCase();
    const spent = this.ledger.spentByCategory();
    const limits = this.ledger.plan().limits;
    const total = this.ledger.totalSpentInr();
    const left = this.ledger.monthlyBudgetInr() - total;
    const say = (reply: string) => ({ outOfScope: false, reply });

    const afford = q.match(/afford\D*([\d,]+)/);
    if (afford) {
      const n = Number(afford[1].replace(/,/g, ''));
      return say(n <= left ? `Yes. ₹${n} fits, leaving ₹${left - n} for this month.` : `No. ₹${n} is more than the ₹${Math.max(0, left)} left this month.`);
    }

    const words: [RegExp, ExpenseCategory][] = [
      [/food|dining/, 'Food & Dining'], [/grocer/, 'Groceries'], [/travel|transport/, 'Travel'],
      [/saving|saved/, 'Savings'], [/festival|gift/, 'Festival & Gifts'], [/\bbills?\b/, 'Bills']
    ];
    const cat = words.find(([re]) => re.test(q))?.[1];
    if (cat) {
      const max = limits[cat];
      return say(`${cat} this month: ₹${spent[cat] ?? 0}${max ? ` of your ₹${max} plan` : ''}.`);
    }

    if (/categor|top|most|highest/.test(q)) {
      const top = Object.entries(spent).filter(([c]) => c !== 'Savings').sort((a, b) => b[1] - a[1])[0];
      return say(top ? `Your highest category this month is ${top[0]} at ₹${top[1]} (${Math.round((top[1] / total) * 100)}% of spend).` : 'No spending recorded this month yet.');
    }

    if (/friend|owe|split/.test(q)) {
      const names = this.ledger.friendDebts().map((f) => `${f.name} (₹${f.amountInr})`).join(', ');
      return say(`Friends owe you ₹${this.ledger.totalOwedByFriends()}: ${names || 'all settled'}.`);
    }

    if (/spen[dt]|budget|left|safe|money/.test(q)) {
      return say(`You have spent ₹${total} of ₹${this.ledger.monthlyBudgetInr()} this month. Safe to spend: ₹${this.ledger.safeToSpendDaily()}/day.`);
    }

    return { outOfScope: true, reply: "I can answer about this month's spending, categories, friends who owe you, or \"Can I afford 500?\"" };
  }
}
