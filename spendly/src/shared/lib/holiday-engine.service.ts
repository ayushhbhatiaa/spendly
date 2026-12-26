import { Injectable, signal, computed } from '@angular/core';

export type FestivalId =
  | 'default' | 'newyear' | 'sankranti' | 'pongal' | 'republic' | 'shivratri'
  | 'holi' | 'rathyatra' | 'monsoon' | 'rakhi' | 'independence' | 'janmashtami'
  | 'ganesh' | 'durgapuja' | 'dussehra' | 'diwali' | 'chhath' | 'gurpurab'
  | 'wedding' | 'winter' | 'christmas';

export interface FestivalThemeConfig {
  id: FestivalId;
  name: string;
  priority: number;
  skyGradient: string;
  accentHex: string;
  accentSoftBg: string;
  ribbonPrimary: string;
  ribbonSecondary: string;
  squircleBg: string;
  squircleBorder: string;
  motifLabel: string;
  badgeText: string;
  cushionMultiplier: number;
}

interface ComputedHoliday {
  id: FestivalId;
  name: string;
  date: Date;
  priority: number;
}

export const FESTIVAL_CATALOG: Record<FestivalId, FestivalThemeConfig> = {
  default: {
    id: 'default', name: 'Default Calm', priority: 0,
    skyGradient: 'linear-gradient(135deg, #1B4332 0%, #2D6A4F 100%)',
    accentHex: '#1B4332', accentSoftBg: '#F6F5F0',
    ribbonPrimary: '#1B4332', ribbonSecondary: '#D97706',
    squircleBg: '#FAF8F3', squircleBorder: '#D6D0C4',
    motifLabel: 'Silky Satin Ribbon • Everyday Balance', badgeText: 'Everyday Calm Mode', cushionMultiplier: 1.0
  },
  newyear: {
    id: 'newyear', name: 'New Year', priority: 95,
    skyGradient: 'linear-gradient(135deg, #0F172A 0%, #312E81 60%, #B45309 100%)',
    accentHex: '#312E81', accentSoftBg: '#F3F4FA',
    ribbonPrimary: '#F59E0B', ribbonSecondary: '#818CF8',
    squircleBg: '#0F172A', squircleBorder: '#F59E0B',
    motifLabel: 'Midnight Fireworks & Champagne Gold', badgeText: 'Happy New Year', cushionMultiplier: 1.15
  },
  sankranti: {
    id: 'sankranti', name: 'Makar Sankranti', priority: 88,
    skyGradient: 'linear-gradient(135deg, #0284C7 0%, #EA580C 100%)',
    accentHex: '#C2410C', accentSoftBg: '#FFF8F1',
    ribbonPrimary: '#EA580C', ribbonSecondary: '#FACC15',
    squircleBg: '#FFF7ED', squircleBorder: '#F97316',
    motifLabel: 'Soaring Patang Kites & Winter Sun', badgeText: 'Makar Sankranti', cushionMultiplier: 1.1
  },
  pongal: {
    id: 'pongal', name: 'Pongal Harvest', priority: 88,
    skyGradient: 'linear-gradient(135deg, #15803D 0%, #CA8A04 100%)',
    accentHex: '#15803D', accentSoftBg: '#F6FBF4',
    ribbonPrimary: '#15803D', ribbonSecondary: '#EAB308',
    squircleBg: '#FEFCE8', squircleBorder: '#CA8A04',
    motifLabel: 'Overflowing Clay Pot & Sugarcane', badgeText: 'Happy Pongal', cushionMultiplier: 1.1
  },
  republic: {
    id: 'republic', name: 'Republic Day (26 Jan)', priority: 100,
    skyGradient: 'linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 55%, #EA580C 100%)',
    accentHex: '#1E3A8A', accentSoftBg: '#F4F7FC',
    ribbonPrimary: '#FF9933', ribbonSecondary: '#138808',
    squircleBg: '#F8FAFC', squircleBorder: '#1E3A8A',
    motifLabel: 'Ashoka Chakra & Parade Ribbon', badgeText: 'Republic Day', cushionMultiplier: 1.05
  },
  shivratri: {
    id: 'shivratri', name: 'Maha Shivratri', priority: 90,
    skyGradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #0369A1 100%)',
    accentHex: '#0369A1', accentSoftBg: '#F2F6FA',
    ribbonPrimary: '#38BDF8', ribbonSecondary: '#E2E8F0',
    squircleBg: '#0F172A', squircleBorder: '#38BDF8',
    motifLabel: 'Crescent Moon, Trishul & Sacred Vibes', badgeText: 'Maha Shivratri', cushionMultiplier: 1.05
  },
  holi: {
    id: 'holi', name: 'Holi Festival of Colors', priority: 94,
    skyGradient: 'linear-gradient(135deg, #BE185D 0%, #7E22CE 52%, #EA580C 100%)',
    accentHex: '#BE185D', accentSoftBg: '#FDF4F8',
    ribbonPrimary: '#EC4899', ribbonSecondary: '#F59E0B',
    squircleBg: '#FFF5F8', squircleBorder: '#EC4899',
    motifLabel: 'Pichkari Streams & Gulal Silk', badgeText: 'Happy Holi (+15% Cushion)', cushionMultiplier: 1.15
  },
  rathyatra: {
    id: 'rathyatra', name: 'Rath Yatra', priority: 89,
    skyGradient: 'linear-gradient(135deg, #B91C1C 0%, #D97706 100%)',
    accentHex: '#B91C1C', accentSoftBg: '#FDF6F3',
    ribbonPrimary: '#DC2626', ribbonSecondary: '#FACC15',
    squircleBg: '#FEF2F2', squircleBorder: '#D97706',
    motifLabel: 'Nandighosha Chariot & Spoked Wheels', badgeText: 'Shubh Rath Yatra', cushionMultiplier: 1.1
  },
  monsoon: {
    id: 'monsoon', name: 'Monsoon Rain', priority: 80,
    skyGradient: 'linear-gradient(135deg, #0F4C5C 0%, #0D9488 100%)',
    accentHex: '#0F4C5C', accentSoftBg: '#F2F9F9',
    ribbonPrimary: '#0D9488', ribbonSecondary: '#38BDF8',
    squircleBg: '#ECFEFF', squircleBorder: '#0D9488',
    motifLabel: 'Raindrop Canopy & Rippling Water', badgeText: 'Monsoon Breeze Mode', cushionMultiplier: 1.0
  },
  rakhi: {
    id: 'rakhi', name: 'Raksha Bandhan', priority: 87,
    skyGradient: 'linear-gradient(135deg, #9F1239 0%, #D97706 100%)',
    accentHex: '#9F1239', accentSoftBg: '#FDF5F6',
    ribbonPrimary: '#E11D48', ribbonSecondary: '#F59E0B',
    squircleBg: '#FFF1F2', squircleBorder: '#E11D48',
    motifLabel: 'Braided Mauli Silk & Zari Medallion', badgeText: 'Happy Raksha Bandhan', cushionMultiplier: 1.15
  },
  independence: {
    id: 'independence', name: 'Independence Day (15 Aug)', priority: 100,
    skyGradient: 'linear-gradient(135deg, #EA580C 0%, #15803D 100%)',
    accentHex: '#15803D', accentSoftBg: '#F4FBF6',
    ribbonPrimary: '#FF9933', ribbonSecondary: '#138808',
    squircleBg: '#FFFBF5', squircleBorder: '#15803D',
    motifLabel: 'Tiranga Sunrise, Red Fort & Kites', badgeText: 'Independence Day', cushionMultiplier: 1.05
  },
  janmashtami: {
    id: 'janmashtami', name: 'Krishna Janmashtami', priority: 91,
    skyGradient: 'linear-gradient(135deg, #1E1B4B 0%, #0F766E 100%)',
    accentHex: '#0F766E', accentSoftBg: '#F2F7F9',
    ribbonPrimary: '#14B8A6', ribbonSecondary: '#FACC15',
    squircleBg: '#1E1B4B', squircleBorder: '#14B8A6',
    motifLabel: 'Vrindavan Moon, Bansuri & Peacock Plume', badgeText: 'Happy Janmashtami', cushionMultiplier: 1.1
  },
  ganesh: {
    id: 'ganesh', name: 'Ganesh Chaturthi', priority: 93,
    skyGradient: 'linear-gradient(135deg, #9A3412 0%, #EA580C 60%, #F59E0B 100%)',
    accentHex: '#C2410C', accentSoftBg: '#FFF7F2',
    ribbonPrimary: '#EA580C', ribbonSecondary: '#FACC15',
    squircleBg: '#FFF7ED', squircleBorder: '#EA580C',
    motifLabel: 'Vakratunda Crown, Tilak & Modak', badgeText: 'Ganpati Bappa Morya', cushionMultiplier: 1.15
  },
  durgapuja: {
    id: 'durgapuja', name: 'Durga Puja & Navratri', priority: 95,
    skyGradient: 'linear-gradient(135deg, #881337 0%, #BE123C 55%, #D97706 100%)',
    accentHex: '#9F1239', accentSoftBg: '#FDF3F5',
    ribbonPrimary: '#BE123C', ribbonSecondary: '#F59E0B',
    squircleBg: '#FFF1F2', squircleBorder: '#BE123C',
    motifLabel: 'Trinayani Devi & Golden Trishul', badgeText: 'Shubho Durga Puja', cushionMultiplier: 1.15
  },
  dussehra: {
    id: 'dussehra', name: 'Dussehra (Vijayadashami)', priority: 92,
    skyGradient: 'linear-gradient(135deg, #7C2D12 0%, #C2410C 55%, #EAB308 100%)',
    accentHex: '#B45309', accentSoftBg: '#FDF7F1',
    ribbonPrimary: '#D97706', ribbonSecondary: '#DC2626',
    squircleBg: '#FFFBEB', squircleBorder: '#D97706',
    motifLabel: 'Golden Bow, Arrow & Victory Flame', badgeText: 'Happy Dussehra', cushionMultiplier: 1.1
  },
  diwali: {
    id: 'diwali', name: 'Diwali Festival of Lights', priority: 99,
    skyGradient: 'linear-gradient(135deg, #311042 0%, #9A3412 52%, #D97706 100%)',
    accentHex: '#B45309', accentSoftBg: '#FCF7F1',
    ribbonPrimary: '#F59E0B', ribbonSecondary: '#EC4899',
    squircleBg: '#270E36', squircleBorder: '#F59E0B',
    motifLabel: 'Glowing Brass Diya & Golden Fireworks', badgeText: 'Happy Diwali (+15% Cushion)', cushionMultiplier: 1.15
  },
  chhath: {
    id: 'chhath', name: 'Chhath Puja', priority: 90,
    skyGradient: 'linear-gradient(135deg, #7C2D12 0%, #EA580C 50%, #F59E0B 100%)',
    accentHex: '#C2410C', accentSoftBg: '#FFF8F1',
    ribbonPrimary: '#F97316', ribbonSecondary: '#FDE047',
    squircleBg: '#FFF7ED', squircleBorder: '#F97316',
    motifLabel: 'Rising Surya Arghya & River Waves', badgeText: 'Shubh Chhath Puja', cushionMultiplier: 1.1
  },
  gurpurab: {
    id: 'gurpurab', name: 'Gurpurab (Prakash Parv)', priority: 94,
    skyGradient: 'linear-gradient(135deg, #1E3A8A 0%, #1E40AF 50%, #D97706 100%)',
    accentHex: '#1E3A8A', accentSoftBg: '#F4F7FC',
    ribbonPrimary: '#F59E0B', ribbonSecondary: '#1E3A8A',
    squircleBg: '#172554', squircleBorder: '#F59E0B',
    motifLabel: 'Khanda Sahib • Saffron & Royal Navy', badgeText: 'Happy Gurpurab', cushionMultiplier: 1.1
  },
  wedding: {
    id: 'wedding', name: 'Indian Wedding Season', priority: 82,
    skyGradient: 'linear-gradient(135deg, #7F1D1D 0%, #991B1B 55%, #B45309 100%)',
    accentHex: '#991B1B', accentSoftBg: '#FDF5F5',
    ribbonPrimary: '#B91C1C', ribbonSecondary: '#F59E0B',
    squircleBg: '#FFF5F5', squircleBorder: '#D97706',
    motifLabel: 'Royal Mandap, Kalash & Gathbandhan', badgeText: 'Wedding Season (+15% Cushion)', cushionMultiplier: 1.15
  },
  winter: {
    id: 'winter', name: 'Winter Solstice', priority: 81,
    skyGradient: 'linear-gradient(135deg, #1E293B 0%, #0F4C81 100%)',
    accentHex: '#0F4C81', accentSoftBg: '#F3F7FB',
    ribbonPrimary: '#38BDF8', ribbonSecondary: '#E2E8F0',
    squircleBg: '#F0F9FF', squircleBorder: '#38BDF8',
    motifLabel: 'Crystal Snowflakes & Cozy Knit', badgeText: 'Winter Chill Mode', cushionMultiplier: 1.05
  },
  christmas: {
    id: 'christmas', name: 'Christmas', priority: 96,
    skyGradient: 'linear-gradient(135deg, #0F2942 0%, #14532D 55%, #991B1B 100%)',
    accentHex: '#14532D', accentSoftBg: '#F3F8F5',
    ribbonPrimary: '#DC2626', ribbonSecondary: '#16A34A',
    squircleBg: '#0F2942', squircleBorder: '#F59E0B',
    motifLabel: 'Santa Sleigh, Reindeer & Falling Snow', badgeText: 'Merry Christmas (+15% Cushion)', cushionMultiplier: 1.15
  }
};

@Injectable({ providedIn: 'root' })
export class HolidayEngineService {
  readonly allFestivals: FestivalThemeConfig[] = Object.values(FESTIVAL_CATALOG);
  // Automatically initialized to live device date on app launch
  readonly activeDate = signal<Date>(new Date());
  readonly isLiveToday = signal<boolean>(true);
  readonly manualOverrideId = signal<FestivalId | null>(null);

  readonly activeTheme = computed<FestivalThemeConfig>(() => {
    const override = this.manualOverrideId();
    if (override) return FESTIVAL_CATALOG[override];

    const target = this.activeDate();
    const holidays = this.getHolidaysForYear(target.getFullYear());
    const matches = holidays
      .map((h) => ({
        holiday: h,
        diffDays: Math.round((this.stripTime(target) - this.stripTime(h.date)) / 86400000)
      }))
      .filter((m) => m.diffDays >= -3 && m.diffDays <= 3)
      .sort((a, b) => b.holiday.priority - a.holiday.priority);

    if (matches.length > 0) {
      const winner = matches[0];
      const base = FESTIVAL_CATALOG[winner.holiday.id];
      const offsetText =
        winner.diffDays === 0 ? 'Festival Day' : winner.diffDays < 0 ? `${Math.abs(winner.diffDays)}d before` : `+${winner.diffDays}d after`;
      return { ...base, badgeText: `${winner.holiday.name} • ${offsetText}` };
    }

    // Seasonal fallback (Monsoon Jul-Aug, Wedding Nov-Dec, Winter Jan)
    const m = target.getMonth();
    if (m === 6 || m === 7) return FESTIVAL_CATALOG['monsoon'];
    if (m === 10) return FESTIVAL_CATALOG['wedding'];
    if (m === 0) return FESTIVAL_CATALOG['winter'];
    return FESTIVAL_CATALOG['default'];
  });

  setDateFromIso(iso: string): void {
    const parsed = new Date(iso + 'T12:00:00');
    if (!isNaN(parsed.getTime())) {
      this.manualOverrideId.set(null);
      this.isLiveToday.set(false);
      this.activeDate.set(parsed);
    }
  }

  resetToLiveToday(): void {
    this.manualOverrideId.set(null);
    this.isLiveToday.set(true);
    this.activeDate.set(new Date());
  }

  previewFestival(id: FestivalId): void {
    this.manualOverrideId.set(id);
    this.isLiveToday.set(false);
  }

  getTodayIso(): string {
    const d = this.activeDate();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  getHolidaysForYear(year: number): ComputedHoliday[] {
    const synodic = 29.530588853;
    const baseNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
    const vernalEquinox = Date.UTC(year, 2, 20);
    const k = Math.round((vernalEquinox - baseNewMoon) / (synodic * 86400000));
    const phalgunaNewMoon = new Date(baseNewMoon + k * synodic * 86400000);
    const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 86400000);

    return [
      { id: 'newyear', name: 'New Year', date: new Date(year, 0, 1), priority: 95 },
      { id: 'sankranti', name: 'Makar Sankranti', date: new Date(year, 0, 14), priority: 88 },
      { id: 'pongal', name: 'Pongal', date: new Date(year, 0, 15), priority: 88 },
      { id: 'republic', name: 'Republic Day', date: new Date(year, 0, 26), priority: 100 },
      { id: 'shivratri', name: 'Maha Shivratri', date: addDays(phalgunaNewMoon, -30), priority: 90 },
      { id: 'holi', name: 'Holi', date: addDays(phalgunaNewMoon, -15), priority: 94 },
      { id: 'rathyatra', name: 'Rath Yatra', date: addDays(phalgunaNewMoon, 105), priority: 89 },
      { id: 'independence', name: 'Independence Day', date: new Date(year, 7, 15), priority: 100 },
      { id: 'rakhi', name: 'Raksha Bandhan', date: addDays(phalgunaNewMoon, 162), priority: 87 },
      { id: 'janmashtami', name: 'Krishna Janmashtami', date: addDays(phalgunaNewMoon, 170), priority: 91 },
      { id: 'ganesh', name: 'Ganesh Chaturthi', date: addDays(phalgunaNewMoon, 181), priority: 93 },
      { id: 'durgapuja', name: 'Durga Puja', date: addDays(phalgunaNewMoon, 214), priority: 95 },
      { id: 'dussehra', name: 'Dussehra', date: addDays(phalgunaNewMoon, 216), priority: 92 },
      { id: 'diwali', name: 'Diwali', date: addDays(phalgunaNewMoon, 236), priority: 99 },
      { id: 'chhath', name: 'Chhath Puja', date: addDays(phalgunaNewMoon, 242), priority: 90 },
      { id: 'gurpurab', name: 'Gurpurab', date: addDays(phalgunaNewMoon, 251), priority: 94 },
      { id: 'christmas', name: 'Christmas', date: new Date(year, 11, 25), priority: 96 }
    ];
  }

  private stripTime(d: Date): number {
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
}
