import { Injectable, signal } from '@angular/core';

export interface CountryCurrency {
  code: string;
  name: string;
  currency: string;
  symbol: string;
  rateToInr: number;
}

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  readonly countries: CountryCurrency[] = [
    { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', rateToInr: 1 },
    { code: 'US', name: 'United States', currency: 'USD', symbol: '$', rateToInr: 84.5 },
    { code: 'AE', name: 'UAE', currency: 'AED', symbol: 'AED ', rateToInr: 23.0 },
    { code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '£', rateToInr: 107.2 },
    { code: 'EU', name: 'Eurozone', currency: 'EUR', symbol: '€', rateToInr: 91.4 },
    { code: 'SG', name: 'Singapore', currency: 'SGD', symbol: 'S$', rateToInr: 62.8 },
    { code: 'JP', name: 'Japan', currency: 'JPY', symbol: '¥', rateToInr: 0.56 },
    { code: 'TH', name: 'Thailand', currency: 'THB', symbol: '฿', rateToInr: 2.48 }
  ];

  readonly selectedCountry = signal<CountryCurrency>(this.countries[0]);

  selectCountry(code: string): void {
    const found = this.countries.find((c) => c.code === code);
    if (found) this.selectedCountry.set(found);
  }

  toInr(localAmount: number): number {
    return Math.round(localAmount * this.selectedCountry().rateToInr);
  }
}
