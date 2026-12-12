import {
  DailyNamazRecord,
  PrayerId,
  PrayerStatus,
  WorshipState,
  ZikrItem,
} from '../types/journal';

const WORSHIP_STORAGE_KEY = 'wai_qanaah_worship_v1';

export const PRAYER_ORDER: PrayerId[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getFridayKeyForDate(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  // If Thursday evening (>= 18:00), map to upcoming Friday so Jumu'ah night counts cleanly
  if (date.getDay() === 4 && date.getHours() >= 18) {
    d.setDate(d.getDate() + 1);
  }
  return getLocalDateKey(d);
}

export function isSurahKahfWindow(date: Date = new Date()): boolean {
  const day = date.getDay();
  // Friday all day, or Thursday evening after 6:00 PM (start of Jumu'ah night)
  return day === 5 || (day === 4 && date.getHours() >= 18);
}

export function createDefaultZikrItems(): ZikrItem[] {
  return [
    {
      id: 'zikr-subhanallah',
      arabic: 'سُبْحَانَ اللَّهِ',
      transliteration: 'SubhanAllah',
      meaningEn: 'Glory be to Allah',
      meaningUr: 'اللہ پاک ہے',
      target: 33,
      count: 0,
    },
    {
      id: 'zikr-alhamdulillah',
      arabic: 'الْحَمْدُ لِلَّهِ',
      transliteration: 'Alhamdulillah',
      meaningEn: 'All praise is for Allah',
      meaningUr: 'تمام تعریفیں اللہ کے لیے ہیں',
      target: 33,
      count: 0,
    },
    {
      id: 'zikr-allahuakbar',
      arabic: 'اللَّهُ أَكْبَرُ',
      transliteration: 'Allahu Akbar',
      meaningEn: 'Allah is the Greatest',
      meaningUr: 'اللہ سب سے بڑا ہے',
      target: 34,
      count: 0,
    },
    {
      id: 'zikr-tahlil',
      arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
      transliteration: 'La ilaha illAllah',
      meaningEn: 'There is no deity worthy of worship except Allah',
      meaningUr: 'اللہ کے سوا کوئی معبود نہیں',
      target: 100,
      count: 0,
    },
    {
      id: 'zikr-istighfar',
      arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
      transliteration: 'Astaghfirullah al-Azim',
      meaningEn: 'I seek forgiveness from Allah, the Almighty',
      meaningUr: 'میں اللہ عظیم سے بخشش مانگتا ہوں',
      target: 100,
      count: 0,
    },
    {
      id: 'zikr-salawat',
      arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
      transliteration: 'Allahumma salli ‘ala Muhammad',
      meaningEn: 'O Allah, send peace & blessings upon Muhammad ﷺ',
      meaningUr: 'اے اللہ محمد ﷺ پر درود و سلام نازل فرما',
      target: 100,
      count: 0,
    },
    {
      id: 'zikr-other-hand',
      arabic: 'أَذْكَارٌ مُتَفَرِّقَةٌ',
      transliteration: 'Other Azkar (Hand / Tasbih)',
      meaningEn: 'Counted on fingers or physical tasbih beads',
      meaningUr: 'ہاتھ یا تسبیح پر پڑھے گئے دیگر اذکار',
      target: 100,
      count: 0,
    },
  ];
}

export function createEmptyNamazRecord(dateKey: string): DailyNamazRecord {
  return {
    dateKey,
    prayers: {
      fajr: 'none',
      dhuhr: 'none',
      asr: 'none',
      maghrib: 'none',
      isha: 'none',
    },
    tahajjud: false,
    witr: false,
  };
}

export function createDefaultWorshipState(): WorshipState {
  const items = createDefaultZikrItems();
  const today = getLocalDateKey();
  return {
    zikrItems: items,
    activeZikrId: items[0].id,
    todayZikrDate: today,
    todayZikrTotal: 0,
    lifetimeZikrTotal: 0,
    zikrReminder: {
      enabled: true,
      intervalHours: 2,
      lastRemindedAt: Date.now(),
    },
    namazHistory: {},
    kahf: {
      enabled: true,
      completedFridays: [],
    },
    dailyReport: {
      enabled: true,
      hour: 22,
      minute: 0,
    },
  };
}

export const worshipRepository = {
  load(): WorshipState {
    const defaults = createDefaultWorshipState();
    try {
      const raw = window.localStorage.getItem(WORSHIP_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<WorshipState>;
      const todayKey = getLocalDateKey();

      const loadedItems =
        Array.isArray(parsed.zikrItems) && parsed.zikrItems.length > 0
          ? parsed.zikrItems
          : defaults.zikrItems;

      const hasOtherHand = loadedItems.some((item) => item.id === 'zikr-other-hand');
      const otherHandDefault = defaults.zikrItems.find(
        (item) => item.id === 'zikr-other-hand'
      );
      const zikrItems =
        !hasOtherHand && otherHandDefault
          ? [...loadedItems, otherHandDefault]
          : loadedItems;

      const activeExists = zikrItems.some((item) => item.id === parsed.activeZikrId);
      const isSameDay = parsed.todayZikrDate === todayKey;

      const parsedHour = parsed.dailyReport?.hour;
      const parsedMinute = parsed.dailyReport?.minute;

      return {
        zikrItems,
        activeZikrId: activeExists && parsed.activeZikrId ? parsed.activeZikrId : zikrItems[0].id,
        todayZikrDate: todayKey,
        todayZikrTotal: isSameDay && typeof parsed.todayZikrTotal === 'number' ? parsed.todayZikrTotal : 0,
        lifetimeZikrTotal: typeof parsed.lifetimeZikrTotal === 'number' ? parsed.lifetimeZikrTotal : 0,
        zikrReminder: {
          enabled:
            typeof parsed.zikrReminder?.enabled === 'boolean'
              ? parsed.zikrReminder.enabled
              : true,
          intervalHours:
            typeof parsed.zikrReminder?.intervalHours === 'number'
              ? Math.max(1, Math.min(12, parsed.zikrReminder.intervalHours))
              : 2,
          lastRemindedAt:
            typeof parsed.zikrReminder?.lastRemindedAt === 'number'
              ? parsed.zikrReminder.lastRemindedAt
              : Date.now(),
        },
        namazHistory:
          parsed.namazHistory && typeof parsed.namazHistory === 'object'
            ? parsed.namazHistory
            : {},
        kahf: {
          enabled:
            typeof parsed.kahf?.enabled === 'boolean' ? parsed.kahf.enabled : true,
          completedFridays: Array.isArray(parsed.kahf?.completedFridays)
            ? parsed.kahf.completedFridays.filter((x): x is string => typeof x === 'string')
            : [],
        },
        dailyReport: {
          enabled:
            typeof parsed.dailyReport?.enabled === 'boolean'
              ? parsed.dailyReport.enabled
              : true,
          hour:
            typeof parsedHour === 'number' && parsedHour >= 0 && parsedHour <= 23
              ? parsedHour
              : 22,
          minute:
            typeof parsedMinute === 'number' && parsedMinute >= 0 && parsedMinute <= 59
              ? parsedMinute
              : 0,
        },
      };
    } catch {
      return defaults;
    }
  },

  save(state: WorshipState): void {
    try {
      window.localStorage.setItem(WORSHIP_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota fallback
    }
  },
};

export function countCompletedPrayers(record?: DailyNamazRecord): number {
  if (!record) return 0;
  return PRAYER_ORDER.reduce((acc, id) => {
    const status: PrayerStatus = record.prayers[id] ?? 'none';
    return status !== 'none' ? acc + 1 : acc;
  }, 0);
}
