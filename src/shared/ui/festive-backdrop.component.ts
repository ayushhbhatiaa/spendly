import { Component, Input } from '@angular/core';
import { FestivalId } from '@shared/lib/holiday-engine.service';

@Component({
  selector: 'app-festive-backdrop',
  standalone: true,
  template: `
    <svg class="pointer-events-none absolute inset-0 w-full h-full overflow-hidden" viewBox="0 0 472 130" preserveAspectRatio="xMidYMid slice" fill="none">
      @switch (festivalId) {
        @case ('christmas') {
          <!-- Aurora Wave + Falling Multi-Depth Snowflakes + Twinkling Stars -->
          <path d="M0 32 Q120 8 240 28 T472 20 L472 0 L0 0 Z" fill="#34D399" fill-opacity="0.16"/>
          <g class="animate-snow" style="animation-delay:0s"><circle cx="48" cy="10" r="2.8" fill="#FFFFFF" fill-opacity="0.85"/></g>
          <g class="animate-snow" style="animation-delay:0.8s"><circle cx="118" cy="6" r="2.1" fill="#E0F2FE" fill-opacity="0.8"/></g>
          <g class="animate-snow" style="animation-delay:1.5s"><circle cx="195" cy="12" r="3.1" fill="#FFFFFF" fill-opacity="0.9"/></g>
          <g class="animate-snow" style="animation-delay:0.4s"><circle cx="276" cy="8" r="2.4" fill="#FFFFFF" fill-opacity="0.75"/></g>
          <g class="animate-snow" style="animation-delay:2.1s"><circle cx="348" cy="10" r="3.2" fill="#BAE6FD" fill-opacity="0.85"/></g>
          <g class="animate-snow" style="animation-delay:1.1s"><circle cx="424" cy="4" r="2.5" fill="#FFFFFF" fill-opacity="0.9"/></g>
          <circle cx="395" cy="36" r="14" fill="#FEF08A" fill-opacity="0.22" class="animate-flicker"/>
        }
        @case ('winter') {
          <g class="animate-snow" style="animation-delay:0s"><circle cx="62" cy="10" r="2.8" fill="#FFFFFF" fill-opacity="0.85"/></g>
          <g class="animate-snow" style="animation-delay:1.1s"><circle cx="164" cy="8" r="2.2" fill="#E0F2FE" fill-opacity="0.8"/></g>
          <g class="animate-snow" style="animation-delay:2.0s"><circle cx="268" cy="12" r="3.0" fill="#FFFFFF" fill-opacity="0.9"/></g>
          <g class="animate-snow" style="animation-delay:0.6s"><circle cx="372" cy="6" r="2.4" fill="#BAE6FD" fill-opacity="0.85"/></g>
          <g class="animate-snow" style="animation-delay:1.7s"><circle cx="438" cy="10" r="2.7" fill="#FFFFFF" fill-opacity="0.8"/></g>
        }
        @case ('newyear') {
          <!-- Animated Gold & Indigo Firework Bursts + Rising Champagne Bokeh -->
          <g class="animate-firework" style="animation-delay:0s">
            <circle cx="95" cy="38" r="2" fill="#FDE047"/>
            <path d="M95 18V27M95 49V58M75 38H84M106 38H115M81 24L87 30M103 46L109 52M109 24L103 30M87 46L81 52" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g class="animate-firework" style="animation-delay:1.2s">
            <circle cx="365" cy="34" r="2.2" fill="#F472B6"/>
            <path d="M365 14V23M365 45V54M345 34H354M376 34H385M351 20L357 26M373 42L379 48M379 20L373 26M357 42L351 48" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/>
          </g>
          <circle cx="210" cy="88" r="5" fill="#FDE047" fill-opacity="0.35" class="animate-bokeh"/>
          <circle cx="290" cy="96" r="7" fill="#A5B4FC" fill-opacity="0.3" class="animate-bokeh" style="animation-delay:1.3s"/>
        }
        @case ('diwali') {
          <!-- Bursting Fireworks + Flickering Warm Diya Glow Orbs -->
          <g class="animate-firework" style="animation-delay:0.3s">
            <path d="M120 14V24M120 44V54M100 34H110M130 34H140M106 20L113 27M127 41L134 48M134 20L127 27M113 41L106 48" stroke="#FDE047" stroke-width="2.2" stroke-linecap="round"/>
          </g>
          <g class="animate-firework" style="animation-delay:1.5s">
            <path d="M350 18V27M350 45V54M332 36H341M359 36H368" stroke="#F472B6" stroke-width="2.2" stroke-linecap="round"/>
          </g>
          <circle cx="235" cy="78" r="14" fill="#F59E0B" fill-opacity="0.28" class="animate-flicker"/>
          <circle cx="65" cy="92" r="8" fill="#FDE047" fill-opacity="0.32" class="animate-bokeh"/>
          <circle cx="410" cy="90" r="9" fill="#FBBF24" fill-opacity="0.3" class="animate-bokeh" style="animation-delay:1.4s"/>
        }
        @case ('holi') {
          <!-- Morphing Gulal Watercolor Clouds -->
          <circle cx="88" cy="34" r="40" fill="#F472B6" fill-opacity="0.3" class="animate-silk-float"/>
          <circle cx="236" cy="24" r="46" fill="#FACC15" fill-opacity="0.25" class="animate-silk-float" style="animation-delay:0.9s"/>
          <circle cx="388" cy="38" r="42" fill="#38BDF8" fill-opacity="0.28" class="animate-silk-float" style="animation-delay:1.6s"/>
          <circle cx="160" cy="84" r="6" fill="#FDE047" fill-opacity="0.45" class="animate-bokeh"/>
          <circle cx="310" cy="88" r="5" fill="#F472B6" fill-opacity="0.45" class="animate-bokeh" style="animation-delay:1s"/>
        }
        @case ('monsoon') {
          <!-- Slanted Rain Streaks -->
          <line x1="70" y1="8" x2="58" y2="32" stroke="#BAE6FD" stroke-opacity="0.6" stroke-width="1.8" stroke-linecap="round" class="animate-rain"/>
          <line x1="150" y1="4" x2="138" y2="28" stroke="#BAE6FD" stroke-opacity="0.55" stroke-width="1.8" stroke-linecap="round" class="animate-rain" style="animation-delay:0.35s"/>
          <line x1="230" y1="12" x2="218" y2="36" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.6" stroke-linecap="round" class="animate-rain" style="animation-delay:0.7s"/>
          <line x1="315" y1="6" x2="303" y2="30" stroke="#BAE6FD" stroke-opacity="0.6" stroke-width="1.8" stroke-linecap="round" class="animate-rain" style="animation-delay:0.2s"/>
          <line x1="405" y1="10" x2="393" y2="34" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.8" stroke-linecap="round" class="animate-rain" style="animation-delay:0.9s"/>
        }
        @case ('sankranti') {
          <!-- Soaring Diamond Kites -->
          <g class="animate-kite-sway">
            <polygon points="150,24 162,36 150,48 138,36" fill="#FACC15" fill-opacity="0.6"/>
            <path d="M150 48 Q154 62 146 74" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.4"/>
          </g>
          <g class="animate-kite-sway" style="animation-delay:1.2s">
            <polygon points="340,20 350,30 340,40 330,30" fill="#FB923C" fill-opacity="0.65"/>
            <path d="M340 40 Q345 55 336 68" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.4"/>
          </g>
        }
        @case ('independence') {
          <g class="animate-kite-sway">
            <polygon points="165,24 176,35 165,46 154,35" fill="#FF9933" fill-opacity="0.65"/>
            <polygon points="165,35 176,35 165,46 154,35" fill="#FFFFFF" fill-opacity="0.55"/>
          </g>
          <g class="animate-kite-sway" style="animation-delay:1.1s">
            <polygon points="335,22 346,33 335,44 324,33" fill="#22C55E" fill-opacity="0.6"/>
          </g>
        }
        @default {
          <!-- Smooth Sunlit Ambient Bokeh Orbs (Zero Text!) -->
          <circle cx="90" cy="86" r="24" fill="#FFFFFF" fill-opacity="0.09" class="animate-bokeh"/>
          <circle cx="240" cy="36" r="34" fill="#FDE047" fill-opacity="0.08" class="animate-silk-float"/>
          <circle cx="380" cy="92" r="20" fill="#FFFFFF" fill-opacity="0.1" class="animate-bokeh" style="animation-delay:1.6s"/>
          <circle cx="315" cy="48" r="6" fill="#FDE047" fill-opacity="0.35" class="animate-flicker"/>
        }
      }
    </svg>
  `
})
export class FestiveBackdropComponent {
  @Input() festivalId: FestivalId = 'default';
}
