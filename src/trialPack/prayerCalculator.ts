import { AsrSchoolId, CalculationMethodId } from './packConfig';

export interface CityPreset {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export const PRESET_CITIES: CityPreset[] = [
  { name: 'Karachi', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011 },
  { name: 'Lahore', country: 'Pakistan', latitude: 31.5204, longitude: 74.3587 },
  { name: 'Islamabad', country: 'Pakistan', latitude: 33.6844, longitude: 73.0479 },
  { name: 'Peshawar', country: 'Pakistan', latitude: 34.0151, longitude: 71.5249 },
  { name: 'Multan', country: 'Pakistan', latitude: 30.1575, longitude: 71.5249 },
  { name: 'Quetta', country: 'Pakistan', latitude: 30.1798, longitude: 66.975 },
  { name: 'Makkah', country: 'Saudi Arabia', latitude: 21.4225, longitude: 39.8262 },
  { name: 'Madinah', country: 'Saudi Arabia', latitude: 24.4672, longitude: 39.6112 },
  { name: 'Riyadh', country: 'Saudi Arabia', latitude: 24.7136, longitude: 46.6753 },
  { name: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708 },
  { name: 'Istanbul', country: 'Turkey', latitude: 41.0082, longitude: 28.9784 },
  { name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357 },
  { name: 'Delhi', country: 'India', latitude: 28.7041, longitude: 77.1025 },
  { name: 'Mumbai', country: 'India', latitude: 19.076, longitude: 72.8777 },
  { name: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125 },
  { name: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.139, longitude: 101.6869 },
  { name: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456 },
  { name: 'London', country: 'UK', latitude: 51.5072, longitude: -0.1276 },
  { name: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832 },
  { name: 'New York', country: 'USA', latitude: 40.7128, longitude: -74.006 },
];

export const CALCULATION_METHODS: Record<
  CalculationMethodId,
  { label: string; fajrAngle: number; ishaAngle?: number; ishaMinutes?: number }
> = {
  karachi: { label: 'University of Islamic Sciences, Karachi', fajrAngle: 18, ishaAngle: 18 },
  mwl: { label: 'Muslim World League (MWL)', fajrAngle: 18, ishaAngle: 17 },
  isna: { label: 'Islamic Society of North America (ISNA)', fajrAngle: 15, ishaAngle: 15 },
  umm_al_qura: { label: 'Umm al-Qura, Makkah', fajrAngle: 18.5, ishaMinutes: 90 },
  egypt: { label: 'Egyptian General Authority', fajrAngle: 19.5, ishaAngle: 17.5 },
};

export interface ComputedPrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function fixAngle(angle: number): number {
  let a = angle - 360 * Math.floor(angle / 360);
  if (a < 0) a += 360;
  return a;
}

function fixHour(hour: number): number {
  let h = hour - 24 * Math.floor(hour / 24);
  if (h < 0) h += 24;
  return h;
}

function toJulianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd: number): { declination: number; equation: number } {
  const d = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * Math.sin(g * DEG_TO_RAD) + 0.02 * Math.sin(2 * g * DEG_TO_RAD));
  const e = 23.439 - 0.00000036 * d;
  const ra =
    Math.atan2(Math.cos(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD), Math.cos(l * DEG_TO_RAD)) *
    RAD_TO_DEG;
  const raHours = fixHour(ra / 15);
  const declination =
    Math.asin(Math.sin(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD)) * RAD_TO_DEG;
  const equation = q / 15 - raHours;
  return { declination, equation };
}

function hourAngleOffset(lat: number, decl: number, angleDeg: number): number {
  const term =
    (-Math.sin(angleDeg * DEG_TO_RAD) -
      Math.sin(lat * DEG_TO_RAD) * Math.sin(decl * DEG_TO_RAD)) /
    (Math.cos(lat * DEG_TO_RAD) * Math.cos(decl * DEG_TO_RAD));
  const clamped = Math.max(-0.9999, Math.min(0.9999, term));
  return (Math.acos(clamped) * RAD_TO_DEG) / 15;
}

function asrOffset(lat: number, decl: number, shadowFactor: number): number {
  const angleRad = Math.atan(
    1 / (shadowFactor + Math.tan(Math.abs(lat - decl) * DEG_TO_RAD))
  );
  const term =
    (Math.sin(angleRad) - Math.sin(lat * DEG_TO_RAD) * Math.sin(decl * DEG_TO_RAD)) /
    (Math.cos(lat * DEG_TO_RAD) * Math.cos(decl * DEG_TO_RAD));
  const clamped = Math.max(-0.9999, Math.min(0.9999, term));
  return (Math.acos(clamped) * RAD_TO_DEG) / 15;
}

function hoursToLocalDate(baseDate: Date, hours: number): Date {
  const totalMinutes = Math.round(fixHour(hours) * 60);
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), h, m, 0, 0);
}

/**
 * Computes offline local prayer times for a given date & coordinates using standard solar equations.
 */
export function calculatePrayerTimes(
  date: Date,
  latitude: number,
  longitude: number,
  methodId: CalculationMethodId,
  school: AsrSchoolId
): ComputedPrayerTimes {
  const method = CALCULATION_METHODS[methodId];
  const tzOffsetHours = -date.getTimezoneOffset() / 60;
  const jd = toJulianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) - longitude / 360;
  const { declination, equation } = sunPosition(jd + 0.5);

  const dhuhrHours = fixHour(12 + tzOffsetHours - longitude / 15 - equation);
  const sunriseHours = dhuhrHours - hourAngleOffset(latitude, declination, 0.833);
  const maghribHours = dhuhrHours + hourAngleOffset(latitude, declination, 0.833);
  const fajrHours = dhuhrHours - hourAngleOffset(latitude, declination, method.fajrAngle);
  const asrShadow = school === 'hanafi' ? 2 : 1;
  const asrHours = dhuhrHours + asrOffset(latitude, declination, asrShadow);

  const ishaHours = method.ishaMinutes
    ? maghribHours + method.ishaMinutes / 60
    : dhuhrHours + hourAngleOffset(latitude, declination, method.ishaAngle ?? 18);

  return {
    fajr: hoursToLocalDate(date, fajrHours),
    sunrise: hoursToLocalDate(date, sunriseHours),
    dhuhr: hoursToLocalDate(date, dhuhrHours),
    asr: hoursToLocalDate(date, asrHours),
    maghrib: hoursToLocalDate(date, maghribHours),
    isha: hoursToLocalDate(date, ishaHours),
  };
}

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

/**
 * Calculates Qibla initial great-circle bearing in degrees clockwise from true North (0..360) toward the Kaaba.
 */
export function calculateQiblaBearing(latitude: number, longitude: number): number {
  const kaabaLat = KAABA_LAT * DEG_TO_RAD;
  const lat = latitude * DEG_TO_RAD;
  const deltaLng = (KAABA_LNG - longitude) * DEG_TO_RAD;

  const y = Math.sin(deltaLng) * Math.cos(kaabaLat);
  const x =
    Math.cos(lat) * Math.sin(kaabaLat) -
    Math.sin(lat) * Math.cos(kaabaLat) * Math.cos(deltaLng);
  if (Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12) {
    return 0;
  }
  return fixAngle(Math.atan2(y, x) * RAD_TO_DEG);
}

/**
 * Calculates great-circle distance in kilometers from the given coordinates to the Kaaba.
 */
export function calculateDistanceToKaabaKm(latitude: number, longitude: number): number {
  const earthRadiusKm = 6371.0088;
  const phi1 = latitude * DEG_TO_RAD;
  const phi2 = KAABA_LAT * DEG_TO_RAD;
  const deltaPhi = (KAABA_LAT - latitude) * DEG_TO_RAD;
  const deltaLambda = (KAABA_LNG - longitude) * DEG_TO_RAD;

  const sinHalfPhi = Math.sin(deltaPhi / 2);
  const sinHalfLambda = Math.sin(deltaLambda / 2);
  const a =
    sinHalfPhi * sinHalfPhi +
    Math.cos(phi1) * Math.cos(phi2) * sinHalfLambda * sinHalfLambda;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return earthRadiusKm * c;
}

const COMPASS_POINTS_16 = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
] as const;

export function getCardinalDirectionLabel(bearingDeg: number): string {
  const normalized = fixAngle(bearingDeg);
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_POINTS_16[index];
}

export function getNextPrayerInfo(
  times: ComputedPrayerTimes,
  now: Date
): { key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; time: Date; remainingMs: number } {
  const sequence: Array<{ key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; time: Date }> = [
    { key: 'fajr', time: times.fajr },
    { key: 'dhuhr', time: times.dhuhr },
    { key: 'asr', time: times.asr },
    { key: 'maghrib', time: times.maghrib },
    { key: 'isha', time: times.isha },
  ];
  for (const item of sequence) {
    if (item.time.getTime() > now.getTime()) {
      return { key: item.key, time: item.time, remainingMs: item.time.getTime() - now.getTime() };
    }
  }
  const tomorrowFajr = new Date(times.fajr.getTime() + 24 * 3600_000);
  return {
    key: 'fajr',
    time: tomorrowFajr,
    remainingMs: Math.max(0, tomorrowFajr.getTime() - now.getTime()),
  };
}

export function formatRemainingDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function formatPrayerClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
