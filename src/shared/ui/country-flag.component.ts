import { Component, Input } from '@angular/core';
import { CountryCode } from '@shared/lib/currency.service';

@Component({
  selector: 'app-country-flag',
  standalone: true,
  template: `
    <svg [attr.width]="width" [attr.height]="height" viewBox="0 0 28 20" class="rounded-[4px] shrink-0 shadow-xs border border-black/10">
      @switch (code) {
        @case ('IN') {
          <rect width="28" height="6.67" fill="#FF9933"/>
          <rect y="6.67" width="28" height="6.67" fill="#FFFFFF"/>
          <rect y="13.33" width="28" height="6.67" fill="#138808"/>
          <circle cx="14" cy="10" r="2.3" fill="none" stroke="#1E3A8A" stroke-width="0.8"/>
          <circle cx="14" cy="10" r="0.6" fill="#1E3A8A"/>
        }
        @case ('US') {
          <rect width="28" height="20" fill="#FFFFFF"/>
          <rect y="0" width="28" height="2" fill="#B91C1C"/>
          <rect y="4" width="28" height="2" fill="#B91C1C"/>
          <rect y="8" width="28" height="2" fill="#B91C1C"/>
          <rect y="12" width="28" height="2" fill="#B91C1C"/>
          <rect y="16" width="28" height="2" fill="#B91C1C"/>
          <rect width="12" height="10" fill="#1E3A8A"/>
          <circle cx="3" cy="3" r="0.7" fill="#FFF"/><circle cx="6" cy="3" r="0.7" fill="#FFF"/><circle cx="9" cy="3" r="0.7" fill="#FFF"/>
          <circle cx="4.5" cy="6.5" r="0.7" fill="#FFF"/><circle cx="7.5" cy="6.5" r="0.7" fill="#FFF"/>
        }
        @case ('AE') {
          <rect x="7" y="0" width="21" height="6.67" fill="#00732F"/>
          <rect x="7" y="6.67" width="21" height="6.67" fill="#FFFFFF"/>
          <rect x="7" y="13.33" width="21" height="6.67" fill="#111111"/>
          <rect width="7" height="20" fill="#CE1126"/>
        }
        @case ('GB') {
          <rect width="28" height="20" fill="#012169"/>
          <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" stroke-width="3.6"/>
          <path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" stroke-width="1.6"/>
          <path d="M14 0V20M0 10H28" stroke="#FFFFFF" stroke-width="5"/>
          <path d="M14 0V20M0 10H28" stroke="#C8102E" stroke-width="3"/>
        }
        @case ('EU') {
          <rect width="28" height="20" fill="#003399"/>
          <circle cx="14" cy="4.5" r="0.9" fill="#FFCC00"/>
          <circle cx="14" cy="15.5" r="0.9" fill="#FFCC00"/>
          <circle cx="8.5" cy="10" r="0.9" fill="#FFCC00"/>
          <circle cx="19.5" cy="10" r="0.9" fill="#FFCC00"/>
          <circle cx="10.2" cy="6.2" r="0.9" fill="#FFCC00"/>
          <circle cx="17.8" cy="6.2" r="0.9" fill="#FFCC00"/>
          <circle cx="10.2" cy="13.8" r="0.9" fill="#FFCC00"/>
          <circle cx="17.8" cy="13.8" r="0.9" fill="#FFCC00"/>
        }
        @case ('SG') {
          <rect width="28" height="10" fill="#EF3340"/>
          <rect y="10" width="28" height="10" fill="#FFFFFF"/>
          <circle cx="7" cy="5" r="3.2" fill="#FFFFFF"/>
          <circle cx="8.2" cy="5" r="2.7" fill="#EF3340"/>
          <circle cx="10.8" cy="3.5" r="0.6" fill="#FFFFFF"/>
          <circle cx="12" cy="5" r="0.6" fill="#FFFFFF"/>
          <circle cx="10.8" cy="6.5" r="0.6" fill="#FFFFFF"/>
        }
        @case ('JP') {
          <rect width="28" height="20" fill="#FFFFFF"/>
          <circle cx="14" cy="10" r="5.2" fill="#BC002D"/>
        }
        @case ('TH') {
          <rect width="28" height="3.3" fill="#A51931"/>
          <rect y="3.3" width="28" height="3.3" fill="#FFFFFF"/>
          <rect y="6.6" width="28" height="6.8" fill="#2D2A4A"/>
          <rect y="13.4" width="28" height="3.3" fill="#FFFFFF"/>
          <rect y="16.7" width="28" height="3.3" fill="#A51931"/>
        }
      }
    </svg>
  `
})
export class CountryFlagComponent {
  @Input() code: CountryCode = 'IN';
  @Input() width = 22;
  @Input() height = 16;
}
