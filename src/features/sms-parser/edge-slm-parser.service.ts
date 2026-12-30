import { Injectable } from '@angular/core';
import { ExpenseCategory } from '@entities/ledger/ledger.store';

export interface ParsedSmsResult {
  merchant: string;
  amountInr: number;
  category: ExpenseCategory;
  isSelfTransfer: boolean;
}

@Injectable({ providedIn: 'root' })
export class EdgeSlmParserService {
  parseSms(rawSms: string): ParsedSmsResult | null {
    const clean = rawSms.trim();
    if (!clean) return null;

    if (/declined|failed|unsuccessful/i.test(clean)) return null;
    // Ignore "available balance / limit" figures so they are not read as the payment.
    const body = clean.replace(/(?:avl\.?|avail(?:able)?|total|clear)?\s*\b(?:bal(?:ance)?|limit|lmt)\b\.?\s*(?:is\s*)?:?\s*(?:rs\.?|inr|₹)\s*[0-9,]+(?:\.\d+)?/gi, '');
    const amountMatch = body.match(/(?:rs\.?|inr|₹)\s*([0-9,]+(?:\.\d{1,2})?)/i);
    if (!amountMatch) return null;

    const amountInr = Math.round(parseFloat(amountMatch[1].replace(/,/g, '')));
    if (!amountInr || amountInr <= 0) return null;

    const lower = clean.toLowerCase();
    // Money received or an OTP message is not an expense.
    if (/\botp\b/.test(lower) || (/credited|received/.test(lower) && !/debited|spent|paid|sent/.test(lower))) return null;
    const isSelfTransfer = /\bself\b/.test(lower) || lower.includes('own a/c') || lower.includes('own account');
    let category: ExpenseCategory = 'Other';
    let merchant = 'Bank / UPI Debit';

    if (/(zomato|swiggy|dominos|cafe|restaurant)/.test(lower)) {
      category = 'Food & Dining';
      merchant = lower.includes('swiggy') ? 'Swiggy' : lower.includes('dominos') ? 'Dominos' : 'Zomato / Dining';
    } else if (/(kirana|blinkit|zepto|mart|bigbasket|fresh)/.test(lower)) {
      category = 'Groceries';
      merchant = 'Groceries / Quick-Commerce';
    } else if (/(metro|dmrc|nmrc|irctc|uber|ola|rapido|petrol)/.test(lower)) {
      category = 'Travel';
      merchant = 'Transit / Travel';
    } else if (/(uppcl|airtel|jio|broadband|electricity|rent)/.test(lower)) {
      category = 'Bills';
      merchant = 'Utility Bill';
    } else {
      const toMatch = clean.match(/(?:to|at|vpa)\s+([A-Za-z0-9 ._-]{2,28})/i);
      if (toMatch) merchant = toMatch[1].trim();
    }

    return {
      merchant: isSelfTransfer ? 'Own Account Transfer (Excluded)' : merchant,
      amountInr,
      category,
      isSelfTransfer
    };
  }
}
