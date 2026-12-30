import { Injectable, signal } from '@angular/core';
import { ExpenseCategory } from '@entities/ledger/ledger.store';

export interface VoiceParsedExpense {
  title: string;
  amount: number;
  category: ExpenseCategory;
}

@Injectable({ providedIn: 'root' })
export class VoiceExpenseService {
  readonly isListening = signal<boolean>(false);
  readonly liveTranscript = signal<string>('');
  readonly statusMessage = signal<string>('Tap mic and speak naturally (English or Hinglish)');
  readonly speechSupported = signal<boolean>(this.detectSupport());

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private activeRecognition: any = null;

  private detectSupport(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w['SpeechRecognition'] || w['webkitSpeechRecognition']);
  }

  stopListening(): void {
    try {
      this.activeRecognition?.stop?.();
    } catch { /* ignore */ }
    this.isListening.set(false);
  }

  async toggleListening(onParsed: (items: VoiceParsedExpense[], finalTranscript: string) => void): Promise<void> {
    if (this.isListening()) {
      this.stopListening();
      return;
    }

    const w = window as unknown as Record<string, unknown>;
    const SpeechRec = w['SpeechRecognition'] || w['webkitSpeechRecognition'];

    if (!SpeechRec) {
      this.statusMessage.set('Voice mic is unsupported in this browser (use Chrome/Edge/Android) — type naturally below.');
      return;
    }

    // Explicitly request microphone access first so browser/Android permissions trigger cleanly
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch {
        this.statusMessage.set('Microphone permission denied. Allow mic access in browser settings.');
        return;
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRec as any)();
    this.activeRecognition = recognition;
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    this.liveTranscript.set('');
    this.isListening.set(true);
    this.statusMessage.set('Listening... Speak now (e.g., "Zomato 420 aur auto 80")');

    let latestText = '';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript + ' ';
      }
      latestText = combined.trim();
      this.liveTranscript.set(latestText);

      const lastResult = event.results[event.results.length - 1];
      if (lastResult?.isFinal) {
        const items = this.parseUtterance(latestText);
        this.statusMessage.set(
          items.length > 0
            ? `Extracted ${items.length} expense(s) — review and save below`
            : 'Heard you, but no amount was detected. Try saying "Coffee 150".'
        );
        onParsed(items, latestText);
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (err: any) => {
      this.isListening.set(false);
      const code = err?.error || 'unknown';
      if (code === 'not-allowed') this.statusMessage.set('Microphone blocked. Allow mic permission and retry.');
      else if (code === 'no-speech') this.statusMessage.set('No speech detected. Tap mic and speak closer.');
      else if (code === 'network') this.statusMessage.set('Voice recognition needs internet access in Chrome.');
      else this.statusMessage.set(`Voice error (${code}). You can also type naturally below.`);
    };

    recognition.onend = () => {
      this.isListening.set(false);
      if (latestText) {
        const items = this.parseUtterance(latestText);
        if (items.length > 0) {
          this.statusMessage.set(`Extracted ${items.length} expense(s) — review and save below`);
          onParsed(items, latestText);
        }
      }
    };

    try {
      recognition.start();
    } catch {
      this.isListening.set(false);
      this.statusMessage.set('Could not start mic. Tap again to retry.');
    }
  }

  parseUtterance(rawText: string): VoiceParsedExpense[] {
    const normalized = this.normalizeSpokenNumbers(rawText);
    const clauses = normalized
      .replace(/(\d),(?=\d{2,3}\b)/g, '$1')
      .split(/\b(?:and|aur|plus|then)\b|,/i)
      .map((c) => c.trim())
      .filter(Boolean);

    const results: VoiceParsedExpense[] = [];

    for (const clause of clauses) {
      const cleanedNums = clause.replace(/(\d),(\d)/g, '$1$2');
      const numMatch = cleanedNums.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)/i);
      if (!numMatch) continue;

      const amount = Math.round(parseFloat(numMatch[1]));
      if (!amount || amount <= 0) continue;

      const lower = cleanedNums.toLowerCase();
      let category: ExpenseCategory = 'Other';

      if (/\b(zomato|swiggy|dinner|lunch|breakfast|chai|tea|coffee|pizza|burger|cafe|restaurant|food|snacks|biryani|maggi)(es|s)?\b/.test(lower)) {
        category = 'Food & Dining';
      } else if (/\b(auto|uber|ola|rapido|metro|cab|taxi|bus|train|irctc|petrol|diesel|fuel|parking|toll)(es|s)?\b/.test(lower)) {
        category = 'Travel';
      } else if (/\b(milk|kirana|sabzi|vegetable|fruit|grocery|groceries|blinkit|zepto|instamart|dmart|mart|bread|eggs)(es|s)?\b/.test(lower)) {
        category = 'Groceries';
      } else if (/\b(gift|diwali|holi|rakhi|sweets|mithai|wedding|shagun|clothes|shopping)(es|s)?\b/.test(lower)) {
        category = 'Festival & Gifts';
      } else if (/\b(bill|recharge|electricity|wifi|broadband|jio|airtel|rent|emi|gas|cylinder|water)(es|s)?\b/.test(lower)) {
        category = 'Bills';
      }

      let title = cleanedNums
        .replace(/(?:₹|rs\.?|inr)?\s*\d+(?:\.\d{1,2})?/gi, '')
        .replace(/\b(?:rupees|rupee|bucks|pe|par|ka|ki|ke|ko|mein|me|for|on|at|to|spent|paid|bought|kal|raat|aaj|subah|shaam|rs)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

      title = title ? title.charAt(0).toUpperCase() + title.slice(1) : category;
      results.push({ title, amount, category });
    }

    return results;
  }

  private normalizeSpokenNumbers(input: string): string {
    const replacements: [RegExp, string][] = [
      [/\b(?:ek|one)\s+(?:hazaar|hazar|thousand)\b/gi, '1000'],
      [/\b(?:do|two)\s+(?:hazaar|hazar|thousand)\b/gi, '2000'],
      [/\b(?:paanch|five)\s+(?:sau|hundred)\b/gi, '500'],
      [/\b(?:char|four)\s+(?:sau|hundred)\b/gi, '400'],
      [/\b(?:teen|three)\s+(?:sau|hundred)\b/gi, '300'],
      [/\b(?:do|two)\s+(?:sau|hundred)\b/gi, '200'],
      [/\b(?:ek|one)\s+(?:sau|hundred)\b/gi, '100'],
      [/\b(?:sau|hundred)\b/gi, '100'],
      [/\b(?:pachas|pachaas|fifty)\b/gi, '50'],
      [/\b(?:bees|twenty)\b/gi, '20'],
      [/\b(?:das|ten)\b/gi, '10']
    ];
    let out = input;
    for (const [pattern, val] of replacements) {
      out = out.replace(pattern, val);
    }
    // "2k" / "1.5k", and "200 50" spoken as "do sau pachas".
    out = out.replace(/(\d+(?:\.\d+)?)\s*k\b/gi, (_, n) => String(Math.round(Number(n) * 1000)));
    return out.replace(/\b([1-9]\d*00)\s+([1-9]0)\b/g, (_, a, b) => String(Number(a) + Number(b)));
  }
}
