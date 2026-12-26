import { Injectable } from '@angular/core';
import { TransactionItem } from '@entities/ledger/ledger.store';

export interface ParsedSmsResult {
  merchant: string;
  amountInr: number;
  category: TransactionItem['category'];
  isSelfTransfer: boolean;
}

@Injectable({ providedIn: 'root' })
export class EdgeSlmParserService {
  parseSms(rawSms: string): ParsedSmsResult {
    const amountMatch = rawSms.match(/(?:rs\.?|inr|₹)\s*([0-9,]+(?:\.\d{1,2})?)/i);
    const amountInr = amountMatch ? Math.round(parseFloat(amountMatch[1].replace(/,/g, ''))) : 250;
    const lower = rawSms.toLowerCase();
    const isSelfTransfer = lower.includes('self') || lower.includes('own a/c');
    let category: TransactionItem['category'] = 'Other';
    let merchant = 'UPI Merchant';

    if (lower.includes('zomato') || lower.includes('swiggy')) { category = 'Food & Dining'; merchant = lower.includes('swiggy') ? 'Swiggy Order' : 'Zomato Order'; }
    else if (lower.includes('kirana') || lower.includes('blinkit')) { category = 'Groceries'; merchant = 'Local Kirana / Mart'; }
    else if (lower.includes('metro') || lower.includes('irctc')) { category = 'Transport'; merchant = 'Metro / Transit'; }
    else if (lower.includes('uppcl') || lower.includes('airtel') || lower.includes('jio')) { category = 'Bills'; merchant = 'Utility Bill'; }

    return { merchant: isSelfTransfer ? 'Own Account Transfer (Excluded)' : merchant, amountInr, category, isSelfTransfer };
  }
}
