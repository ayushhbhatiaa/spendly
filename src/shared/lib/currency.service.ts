import { Injectable, signal } from '@angular/core';

export type CountryCode = 'IN' | 'US' | 'AE' | 'GB' | 'EU' | 'SG' | 'JP' | 'TH';

export interface CountryCurrency {
  code: CountryCode;
  currency: string;
  symbol: string;
  rateToInr: number;
}

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  readonly countries: CountryCurrency[] = [
    { code: 'IN', currency: 'INR', symbol: '₹', rateToInr: 1 },
    { code: 'US', currency: 'USD', symbol: '$', rateToInr: 84.5 },
    { code: 'AE', currency: 'AED', symbol: 'د.إ', rateToInr: 23.0 },
    { code: 'GB', currency: 'GBP', symbol: '£', rateToInr: 107.2 },
    { code: 'EU', currency: 'EUR', symbol: '€', rateToInr: 91.4 },
    { code: 'SG', currency: 'SGD', symbol: 'S$', rateToInr: 62.8 },
    { code: 'JP', currency: 'JPY', symbol: '¥', rateToInr: 0.56 },
    { code: 'TH', currency: 'THB', symbol: '฿', rateToInr: 2.48 }
  ];

  readonly selectedCountry = signal<CountryCurrency>(this.countries[0]);

  selectCountry(code: CountryCode): void {
    const found = this.countries.find((c) => c.code === code);
    if (found) this.selectedCountry.set(found);
  }

  toInr(localAmount: number): number {
    return Math.round(localAmount * this.selectedCountry().rateToInr);
  }
}
