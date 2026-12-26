import { Component, Input } from '@angular/core';
import { FESTIVAL_CATALOG, FestivalId } from '@shared/lib/holiday-engine.service';

@Component({
  selector: 'app-spendly-logo',
  standalone: true,
  template: `
    <div class="relative inline-flex items-center justify-center" [style.width.px]="size" [style.height.px]="size">
      @if (animated) {
        <span
          class="absolute inset-0 rounded-[28%] border-2 animate-halo-expand"
          [style.border-color]="cfg.ribbonSecondary">
        </span>
      }

      <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 88 88" fill="none" [class.animate-silk-float]="animated">
        <!-- Squircle App Box -->
        <rect x="3" y="3" width="82" height="82" rx="22" [attr.fill]="cfg.squircleBg" [attr.stroke]="cfg.squircleBorder" stroke-width="2.5"/>
        <rect x="8" y="8" width="72" height="72" rx="17" fill="none" [attr.stroke]="cfg.ribbonSecondary" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="3 3"/>

        <!-- Base Silky Satin S-Weave Ribbon (Smooth cubic curves across every festival) -->
        <path
          d="M58 24C58 17 30 17 30 27C30 37 58 37 58 49C58 61 30 63 30 56"
          [attr.stroke]="cfg.ribbonPrimary"
          stroke-width="7.5"
          stroke-linecap="round"
          [class.animate-silk-unfurl]="animated"/>
        <path
          d="M58 24C58 17 30 17 30 27C30 37 58 37 58 49C58 61 30 63 30 56"
          stroke="#FFFFFF"
          stroke-opacity="0.35"
          stroke-width="2.1"
          stroke-linecap="round"
          [class.animate-silk-unfurl]="animated"/>

        <!-- Authentic Festival Emblem Overlay -->
        @switch (festivalId) {
          @case ('gurpurab') {
            <!-- Authentic Khanda Sahib: Central double-edged Khanda, Chakkar ring, and two crossed curved Kirpans -->
            <g>
              <circle cx="44" cy="44" r="13.5" stroke="#F59E0B" stroke-width="2.8" fill="#172554" fill-opacity="0.88"/>
              <path d="M44 21L47.5 29L46 57L44 63L42 57L40.5 29L44 21Z" fill="#FBBF24"/>
              <path d="M39 58H49" stroke="#FBBF24" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M27 31C23 44 29 57 42 61" stroke="#F59E0B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
              <path d="M61 31C65 44 59 57 46 61" stroke="#F59E0B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
            </g>
          }

          @case ('ganesh') {
            <!-- Lord Ganesha: Three-tiered golden Mukut crown, forehead Tilak, fanning ears, curved Vakratunda trunk & Modak -->
            <g>
              <circle cx="44" cy="46" r="15" fill="#FFF7ED" stroke="#EA580C" stroke-width="2"/>
              <path d="M34 32L44 19L54 32H34Z" fill="#F59E0B" stroke="#B45309" stroke-width="1.5"/>
              <ellipse cx="27" cy="45" rx="5.5" ry="9" fill="#FDBA74" stroke="#EA580C" stroke-width="1.6"/>
              <ellipse cx="61" cy="45" rx="5.5" ry="9" fill="#FDBA74" stroke="#EA580C" stroke-width="1.6"/>
              <path d="M44 41V52C44 57 50 58 52 54" stroke="#C2410C" stroke-width="3.4" stroke-linecap="round" fill="none"/>
              <path d="M41 37H47M44 35V40" stroke="#DC2626" stroke-width="1.8" stroke-linecap="round"/>
              <circle cx="56" cy="60" r="4.5" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
            </g>
          }

          @case ('durgapuja') {
            <!-- Maa Durga Trinayani: Third eye, Sindoor bindi, expressive eyes, crescent Nath & golden Trishul -->
            <g>
              <circle cx="44" cy="46" r="16" fill="#FFF1F2" stroke="#BE123C" stroke-width="2"/>
              <path d="M44 20V32M37 24C37 29 44 30 44 30C44 30 51 29 51 24" stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round" fill="none"/>
              <circle cx="44" cy="39" r="3" fill="#DC2626"/>
              <path d="M33 46C36 43 40 43 42 46C40 48 36 48 33 46Z" fill="#141413"/>
              <path d="M46 46C48 43 52 43 55 46C52 48 48 48 46 46Z" fill="#141413"/>
              <path d="M45 50C49 52 48 56 44 55" stroke="#F59E0B" stroke-width="1.8" stroke-linecap="round" fill="none"/>
            </g>
          }

          @case ('rathyatra') {
            <!-- Puri Nandighosha Chariot: Striped red-yellow dome, Patitapabana flag & spoked wheels -->
            <g>
              <path d="M44 17V24L53 20.5L44 17Z" fill="#DC2626"/>
              <path d="M29 42C29 29 36 24 44 24C52 24 59 29 59 42H29Z" fill="#FACC15" stroke="#B91C1C" stroke-width="2"/>
              <path d="M37 26V42M44 24V42M51 26V42" stroke="#DC2626" stroke-width="2.2"/>
              <rect x="26" y="42" width="36" height="12" rx="3" fill="#B91C1C"/>
              <circle cx="33" cy="59" r="7" fill="#FEF2F2" stroke="#B45309" stroke-width="2.4" class="animate-slow-spin"/>
              <circle cx="55" cy="59" r="7" fill="#FEF2F2" stroke="#B45309" stroke-width="2.4" class="animate-slow-spin"/>
            </g>
          }

          @case ('diwali') {
            <!-- Flickering Brass Diya & Fireworks -->
            <g>
              <path d="M26 51C26 60 62 60 62 51H26Z" fill="#B45309" stroke="#FBBF24" stroke-width="1.8"/>
              <path d="M44 25C49 34 50 42 44 48C38 42 39 34 44 25Z" fill="#FACC15" class="animate-flicker"/>
              <circle cx="24" cy="24" r="3" fill="#F472B6"/>
              <circle cx="64" cy="26" r="3" fill="#FACC15"/>
            </g>
          }

          @case ('republic') {
            <!-- 24-Spoke Ashoka Chakra -->
            <g class="animate-slow-spin">
              <circle cx="44" cy="44" r="14" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2.6"/>
              <circle cx="44" cy="44" r="3" fill="#1E3A8A"/>
              <path d="M44 30V58M30 44H58M34 34L54 54M54 34L34 54" stroke="#1E3A8A" stroke-width="1.6"/>
            </g>
          }

          @case ('christmas') {
            <!-- Santa Sleigh & Glowing Star -->
            <g>
              <circle cx="60" cy="25" r="7" fill="#FEF08A"/>
              <path d="M24 55C32 61 54 61 62 53" stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round"/>
              <rect x="27" y="45" width="16" height="9" rx="3" fill="#DC2626"/>
              <circle cx="35" cy="41" r="4" fill="#FCA5A5"/>
              <circle cx="56" cy="47" r="4" fill="#B45309"/>
              <circle cx="60" cy="46" r="1.6" fill="#EF4444"/>
            </g>
          }

          @default {
            <!-- Golden Jewel Accent Knot -->
            <circle cx="60" cy="24" r="5" [attr.fill]="cfg.ribbonSecondary"/>
          }
        }
      </svg>
    </div>
  `
})
export class SpendlyLogoComponent {
  @Input() size = 40;
  @Input() festivalId: FestivalId = 'default';
  @Input() animated = false;

  get cfg() {
    return FESTIVAL_CATALOG[this.festivalId] ?? FESTIVAL_CATALOG['default'];
  }
}
