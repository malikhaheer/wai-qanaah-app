import { AppLanguage } from '../types/journal';

export interface HijriDateInfo {
  day: number;
  month: number; // 1..12
  year: number;
  monthNameEn: string;
  monthNameUr: string;
}

const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qa'dah",
  'Dhu al-Hijjah',
];

const HIJRI_MONTHS_UR = [
  'محرم',
  'صفر',
  'ربیع الاول',
  'ربیع الثانی',
  'جمادی الاولیٰ',
  'جمادی الثانیہ',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذوالقعدہ',
  'ذوالحجہ',
];

function applyDayAdjustment(date: Date, adjustmentDays: number): Date {
  if (!adjustmentDays) return date;
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + adjustmentDays);
  return copy;
}

/**
 * Computes Hijri date offline using Intl Islamic Umm al-Qura calendar with tabular fallback.
 */
export function getHijriDate(date: Date, adjustmentDays = 0): HijriDateInfo {
  const adjusted = applyDayAdjustment(date, adjustmentDays);
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(adjusted);
    const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
    const year = Number(parts.find((p) => p.type === 'year')?.value ?? 1447);
    if (Number.isFinite(day) && Number.isFinite(month) && month >= 1 && month <= 12) {
      return {
        day,
        month,
        year,
        monthNameEn: HIJRI_MONTHS_EN[month - 1],
        monthNameUr: HIJRI_MONTHS_UR[month - 1],
      };
    }
  } catch {
    // Fallback to Kuwaiti/tabular approximation below
  }

  // Tabular Islamic calendar fallback
  const d = adjusted.getDate();
  const m = adjusted.getMonth() + 1;
  const y = adjusted.getFullYear();
  const jd =
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
    d -
    32075;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.max(1, Math.min(12, Math.floor((24 * l) / 709)));
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return {
    day,
    month,
    year,
    monthNameEn: HIJRI_MONTHS_EN[month - 1],
    monthNameUr: HIJRI_MONTHS_UR[month - 1],
  };
}

export function formatHijriDate(
  date: Date,
  language: AppLanguage,
  adjustmentDays = 0
): string {
  const h = getHijriDate(date, adjustmentDays);
  if (language === 'ur') {
    return `${h.day} ${h.monthNameUr} ${h.year} ہجری`;
  }
  return `${h.day} ${h.monthNameEn} ${h.year} AH`;
}

export type SunnahFastType = 'monday' | 'thursday' | 'ayyam_beed' | null;

export function getSunnahFastType(date: Date, adjustmentDays = 0): SunnahFastType {
  const h = getHijriDate(date, adjustmentDays);
  if (h.day >= 13 && h.day <= 15) return 'ayyam_beed';
  const dow = date.getDay();
  if (dow === 1) return 'monday';
  if (dow === 4) return 'thursday';
  return null;
}
