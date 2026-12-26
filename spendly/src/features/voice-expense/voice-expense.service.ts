import { Injectable, signal } from '@angular/core';
import { TransactionItem } from '@entities/ledger/ledger.store';

export interface VoiceParsedExpense {
  title: string;
  amount: number;
  category: TransactionItem['category'];
}

@Injectable({ providedIn: 'root' })
export class VoiceExpenseService {
  readonly isListening = signal<boolean>(false);
  readonly transcript = signal<string>('');
  readonly statusMessage = signal<string>('Tap mic and speak in English or Hinglish');

  startListening(onComplete: (items: VoiceParsedExpense[], spokenText: string) => void): void {
    const SpeechRec = (window as unknown as Record<string, unknown>)['SpeechRecognition'] ||
      (window as unknown as Record<string, unknown>)['webkitSpeechRecognition'];

    if (!SpeechRec) {
      this.isListening.set(true);
      this.statusMessage.set('Listening (Demo Hinglish Voice)...');
      setTimeout(() => {
        const sample = 'Kal raat Zomato pe 420 aur auto 80';
        this.transcript.set(sample);
        this.isListening.set(false);
        this.statusMessage.set('Parsed 2 items from voice!');
        onComplete(this.parseUtterance(sample), sample);
      }, 1200);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRec as any)();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    this.isListening.set(true);
    this.statusMessage.set('Listening... Speak now (e.g., "Zomato 420 aur auto 80")');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const spoken = event.results?.[0]?.[0]?.transcript ?? '';
      this.transcript.set(spoken);
      this.isListening.set(false);
      const items = this.parseUtterance(spoken);
      this.statusMessage.set(items.length ? `Extracted ${items.length} expense(s)` : 'Could not detect amount—try again');
      onComplete(items, spoken);
    };
    recognition.onerror = () => {
      this.isListening.set(false);
      this.statusMessage.set('Mic unavailable—tap a sample phrase below.');
    };
    recognition.onend = () => this.isListening.set(false);
    recognition.start();
  }

  parseUtterance(utterance: string): VoiceParsedExpense[] {
    const clauses = utterance.split(/\b(?:and|aur|plus)\b|,/i).map((c) => c.trim()).filter(Boolean);
    const results: VoiceParsedExpense[] = [];

    for (const clause of clauses) {
      const numMatch = clause.match(/(\d+(?:\.\d{1,2})?)/);
      if (!numMatch) continue;
      const amount = Math.round(parseFloat(numMatch[1]));
      const lower = clause.toLowerCase();
      let category: TransactionItem['category'] = 'Other';
      let title = clause.replace(/(\d+(?:\.\d{1,2})?)/g, '').replace(/\b(?:rupees|rs|inr|pe|ka|ki|ke|for|spent|kal|raat|aaj)\b/gi, '').trim();

      if (/(zomato|swiggy|dinner|lunch|chai|coffee|food)/.test(lower)) category = 'Food & Dining';
      else if (/(auto|uber|ola|metro|cab|petrol)/.test(lower)) category = 'Transport';
      else if (/(milk|kirana|sabzi|grocery|blinkit)/.test(lower)) category = 'Groceries';
      else if (/(gift|diwali|holi|rakhi)/.test(lower)) category = 'Festival & Gifts';
      else if (/(bill|recharge|electricity|wifi)/.test(lower)) category = 'Bills';

      title = title ? title.charAt(0).toUpperCase() + title.slice(1) : category;
      results.push({ title, amount, category });
    }
    return results;
  }
}
