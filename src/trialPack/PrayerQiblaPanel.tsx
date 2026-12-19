import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Compass, LocateFixed, MapPin, Navigation } from 'lucide-react';
import { AppLanguage } from '../types/journal';
import { AsrSchoolId, CalculationMethodId, TrialPackSettings } from './packConfig';
import {
  CALCULATION_METHODS,
  calculatePrayerTimes,
  calculateQiblaBearing,
  formatPrayerClock,
  formatRemainingDuration,
  getNextPrayerInfo,
  PRESET_CITIES,
} from './prayerCalculator';
import { getTrialPackTranslations } from './trialPackTranslations';

interface PrayerQiblaPanelProps {
  language: AppLanguage;
  now: Date;
  packSettings: TrialPackSettings;
  onUpdatePackSettings: (updater: (prev: TrialPackSettings) => TrialPackSettings) => void;
}

export const PrayerQiblaPanel: React.FC<PrayerQiblaPanelProps> = ({
  language,
  now,
  packSettings,
  onUpdatePackSettings,
}) => {
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);
  const tp = getTrialPackTranslations(language);

  const times = useMemo(
    () =>
      calculatePrayerTimes(
        now,
        packSettings.latitude,
        packSettings.longitude,
        packSettings.calculationMethod,
        packSettings.asrSchool
      ),
    [
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      packSettings.latitude,
      packSettings.longitude,
      packSettings.calculationMethod,
      packSettings.asrSchool,
    ]
  );

  const nextPrayer = useMemo(() => getNextPrayerInfo(times, now), [times, now]);
  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(packSettings.latitude, packSettings.longitude),
    [packSettings.latitude, packSettings.longitude]
  );

  useEffect(() => {
    if (!compassActive) return;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as unknown as { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && Number.isFinite(webkitHeading)) {
        setCompassHeading(webkitHeading);
      } else if (typeof event.alpha === 'number' && Number.isFinite(event.alpha)) {
        setCompassHeading((360 - event.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [compassActive]);

  const handleEnableCompass = async () => {
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof devOrient?.requestPermission === 'function') {
      try {
        const res = await devOrient.requestPermission();
        if (res === 'granted') setCompassActive(true);
      } catch {
        setCompassActive(false);
      }
      return;
    }
    setCompassActive(true);
  };

  const handleUseLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocError(tp.prayer.locationError);
      return;
    }
    setLocError('');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onUpdatePackSettings((prev) => ({
          ...prev,
          cityName: `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }));
      },
      () => {
        setLocating(false);
        setLocError(tp.prayer.locationError);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const needleRotation =
    compassHeading !== null ? (qiblaBearing - compassHeading + 360) % 360 : qiblaBearing;
  const isAligned =
    compassHeading !== null &&
    (needleRotation <= 12 || needleRotation >= 348);

  const prayerRows: Array<{
    key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
    label: string;
    date: Date;
    arabic: string;
  }> = [
    { key: 'fajr', label: tp.prayer.fajr, date: times.fajr, arabic: 'الفَجْر' },
    { key: 'sunrise', label: tp.prayer.sunrise, date: times.sunrise, arabic: 'الشُّرُوق' },
    { key: 'dhuhr', label: tp.prayer.dhuhr, date: times.dhuhr, arabic: 'الظُّهْر' },
    { key: 'asr', label: tp.prayer.asr, date: times.asr, arabic: 'العَصْر' },
    { key: 'maghrib', label: tp.prayer.maghrib, date: times.maghrib, arabic: 'المَغْرِب' },
    { key: 'isha', label: tp.prayer.isha, date: times.isha, arabic: 'العِشَاء' },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.9fr]">
      {/* Prayer Times Card */}
      <section className="space-y-4 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-5 dark:border-white/10 dark:bg-[#171D1A]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {tp.prayer.heading}
            </h3>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              <MapPin className="h-3.5 w-3.5 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
              <span>{packSettings.cityName}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#1F6A52]/20 bg-[#1F6A52]/[0.08] px-3.5 py-2 text-end dark:border-[#7FD1B2]/25 dark:bg-[#7FD1B2]/[0.1]">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#1F6A52] dark:text-[#7FD1B2]">
              {tp.prayer.nextPrayerLabel} · {tp.prayer[nextPrayer.key]}
            </p>
            <p dir="ltr" className="font-display text-xl font-semibold tabular-nums text-[#1C2420] dark:text-[#F2F0E9]">
              {formatRemainingDuration(nextPrayer.remainingMs)}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#1C2420]/10 rounded-2xl border border-[#1C2420]/10 bg-white/75 dark:divide-white/10 dark:border-white/10 dark:bg-[#111614]/70">
          {prayerRows.map((row) => {
            const isNext = row.key === nextPrayer.key;
            return (
              <div
                key={row.key}
                className={`flex items-center justify-between px-4 py-3 ${
                  isNext ? 'bg-[#1F6A52]/[0.08] dark:bg-[#7FD1B2]/[0.1]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isNext
                        ? 'bg-[#1F6A52] dark:bg-[#7FD1B2]'
                        : 'bg-[#1C2420]/15 dark:bg-white/20'
                    }`}
                  />
                  <span className="text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {row.label}
                  </span>
                  <span dir="rtl" lang="ar" className="font-arabic text-sm text-[#5E6A63] dark:text-[#9CA7A1]">
                    {row.arabic}
                  </span>
                </div>
                <span dir="ltr" className="text-sm font-semibold tabular-nums text-[#1C2420] dark:text-[#F2F0E9]">
                  {formatPrayerClock(row.date)}
                </span>
              </div>
            );
          })}
        </div>

        {/* City, Method & School Controls */}
        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
              {tp.prayer.cityLabel}
            </label>
            <select
              value={
                PRESET_CITIES.some((c) => c.name === packSettings.cityName)
                  ? packSettings.cityName
                  : '__custom__'
              }
              onChange={(e) => {
                const chosen = PRESET_CITIES.find((c) => c.name === e.target.value);
                if (!chosen) return;
                onUpdatePackSettings((prev) => ({
                  ...prev,
                  cityName: chosen.name,
                  latitude: chosen.latitude,
                  longitude: chosen.longitude,
                }));
              }}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3 text-xs text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
            >
              {!PRESET_CITIES.some((c) => c.name === packSettings.cityName) && (
                <option value="__custom__">{packSettings.cityName}</option>
              )}
              {PRESET_CITIES.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}, {city.country}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={locating}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#1F6A52]/30 bg-[#1F6A52]/[0.08] px-3 text-xs font-semibold text-[#1F6A52] transition-colors hover:bg-[#1F6A52]/15 disabled:opacity-60 dark:border-[#7FD1B2]/30 dark:bg-[#7FD1B2]/[0.1] dark:text-[#7FD1B2]"
            >
              <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locating ? tp.prayer.locating : tp.prayer.useLocationBtn}</span>
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
              {tp.prayer.methodLabel}
            </label>
            <select
              value={packSettings.calculationMethod}
              onChange={(e) =>
                onUpdatePackSettings((prev) => ({
                  ...prev,
                  calculationMethod: e.target.value as CalculationMethodId,
                }))
              }
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3 text-xs text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
            >
              {(Object.keys(CALCULATION_METHODS) as CalculationMethodId[]).map((key) => (
                <option key={key} value={key}>
                  {CALCULATION_METHODS[key].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
              {tp.prayer.schoolLabel}
            </label>
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              {(['hanafi', 'shafi'] as AsrSchoolId[]).map((school) => (
                <button
                  key={school}
                  type="button"
                  onClick={() =>
                    onUpdatePackSettings((prev) => ({ ...prev, asrSchool: school }))
                  }
                  className={`min-h-[40px] rounded-xl border text-xs font-medium transition-colors ${
                    packSettings.asrSchool === school
                      ? 'border-[#1F6A52] bg-[#1F6A52] text-white dark:border-[#7FD1B2] dark:bg-[#7FD1B2] dark:text-[#111614]'
                      : 'border-[#1C2420]/12 text-[#4F5A54] dark:border-white/12 dark:text-[#AAB5AE]'
                  }`}
                >
                  {school === 'hanafi' ? tp.prayer.hanafi : tp.prayer.shafi}
                </button>
              ))}
            </div>
          </div>
        </div>

        {locError && (
          <p role="alert" className="text-xs font-medium text-[#8C3B32] dark:text-[#E89B93]">
            {locError}
          </p>
        )}

        <label className="flex cursor-pointer items-center gap-2.5 border-t border-[#1C2420]/10 pt-3 text-xs font-medium text-[#35403A] dark:border-white/10 dark:text-[#CBD3CE]">
          <input
            type="checkbox"
            checked={packSettings.prayerNotificationsEnabled}
            onChange={(e) =>
              onUpdatePackSettings((prev) => ({
                ...prev,
                prayerNotificationsEnabled: e.target.checked,
              }))
            }
            className="h-4 w-4 accent-[#1F6A52] dark:accent-[#7FD1B2]"
          />
          <Bell className="h-3.5 w-3.5 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
          <span>{tp.prayer.notifyToggle}</span>
        </label>
      </section>

      {/* Qibla Compass Card */}
      <section className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-5 text-center dark:border-white/10 dark:bg-[#171D1A]">
        <div>
          <h3 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            <Compass className="h-5 w-5 text-[#B37D2E] dark:text-[#E7BE74]" aria-hidden="true" />
            <span>{tp.prayer.qiblaHeading}</span>
          </h3>
          <p dir="ltr" className="mt-1 text-xs text-[#5E6A63] dark:text-[#9CA7A1] tabular-nums">
            {tp.prayer.qiblaBearingLabel}: <strong>{Math.round(qiblaBearing)}°</strong>
          </p>
        </div>

        <div className="relative flex h-56 w-56 items-center justify-center">
          <svg viewBox="0 0 220 220" className="h-full w-full">
            <circle
              cx="110"
              cy="110"
              r="98"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[#1C2420]/15 dark:text-white/15"
            />
            <circle
              cx="110"
              cy="110"
              r="80"
              fill="none"
              stroke="currentColor"
              strokeDasharray="3 6"
              strokeWidth="1"
              className="text-[#B37D2E]/35 dark:text-[#E7BE74]/35"
            />
            <text x="110" y="26" textAnchor="middle" className="fill-[#5E6A63] text-[12px] font-semibold dark:fill-[#AAB5AE]">N</text>
            <text x="196" y="114" textAnchor="middle" className="fill-[#5E6A63] text-[11px] dark:fill-[#AAB5AE]">E</text>
            <text x="110" y="201" textAnchor="middle" className="fill-[#5E6A63] text-[11px] dark:fill-[#AAB5AE]">S</text>
            <text x="24" y="114" textAnchor="middle" className="fill-[#5E6A63] text-[11px] dark:fill-[#AAB5AE]">W</text>
          </svg>

          <div
            className="absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${needleRotation}deg)` }}
          >
            <div className="relative flex h-44 w-6 flex-col items-center">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md ${
                  isAligned
                    ? 'bg-[#1F6A52] text-white dark:bg-[#7FD1B2] dark:text-[#111614]'
                    : 'bg-[#B37D2E] text-white dark:bg-[#E7BE74] dark:text-[#161C19]'
                }`}
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="h-14 w-1 rounded-full bg-gradient-to-b from-[#B37D2E] to-[#B37D2E]/20 dark:from-[#E7BE74] dark:to-[#E7BE74]/20" />
            </div>
          </div>

          <div className="absolute flex h-12 w-12 items-center justify-center rounded-full border border-[#1C2420]/10 bg-[#FCFBF8] text-[10px] font-semibold text-[#1C2420] shadow-xs dark:border-white/10 dark:bg-[#111614] dark:text-[#F2F0E9]">
            <span dir="rtl" lang="ar" className="font-arabic text-base text-[#B37D2E] dark:text-[#E7BE74]">
              الْقِبْلَة
            </span>
          </div>
        </div>

        <div className="space-y-2">
          {isAligned && (
            <p className="text-xs font-semibold text-[#1F6A52] dark:text-[#7FD1B2]">
              {tp.prayer.qiblaAligned}
            </p>
          )}
          <button
            type="button"
            onClick={() => void handleEnableCompass()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#B37D2E]/35 bg-[#C4882E]/10 px-4 text-xs font-semibold text-[#9A651D] transition-colors hover:bg-[#C4882E]/18 dark:border-[#E7BE74]/35 dark:bg-[#E7BE74]/12 dark:text-[#E7BE74]"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {compassActive ? tp.prayer.qiblaLiveCompass : tp.prayer.qiblaEnableCompass}
            </span>
          </button>
          <p className="max-w-xs text-[11px] leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
            {tp.prayer.qiblaStaticNote}
          </p>
        </div>
      </section>
    </div>
  );
};
