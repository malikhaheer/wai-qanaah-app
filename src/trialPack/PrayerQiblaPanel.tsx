import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Check,
  Compass,
  LocateFixed,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AppLanguage } from '../types/journal';
import { CalculationMethodId, TrialPackSettings } from './packConfig';
import {
  CALCULATION_METHODS,
  calculateDistanceToKaabaKm,
  calculatePrayerTimes,
  calculateQiblaBearing,
  findNearestPresetCity,
  formatPrayerClock,
  formatRemainingDuration,
  getCardinalDirectionLabel,
  getNextPrayerInfo,
  PRESET_CITIES,
} from './prayerCalculator';
import { getTrialPackTranslations } from './trialPackTranslations';

const QIBLA_OFFSET_KEY = 'wai_qanaah_qibla_offset_v1';

function shortestAngleDelta(target: number, current: number): number {
  return ((target - current + 540) % 360) - 180;
}

function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  const screenAngle = window.screen?.orientation?.angle;
  if (typeof screenAngle === 'number' && Number.isFinite(screenAngle)) {
    return screenAngle;
  }
  const legacyOrientation = (window as unknown as { orientation?: number }).orientation;
  return typeof legacyOrientation === 'number' && Number.isFinite(legacyOrientation)
    ? legacyOrientation
    : 0;
}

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
  const [gpsAccuracyMeters, setGpsAccuracyMeters] = useState<number | null>(null);
  const [cityQuery, setCityQuery] = useState('');
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const [unwrappedDialDeg, setUnwrappedDialDeg] = useState<number>(0);
  const [compassActive, setCompassActive] = useState(false);
  const [sensorIsRelative, setSensorIsRelative] = useState(false);
  const [hasSensorEvents, setHasSensorEvents] = useState(false);
  const [manualPreviewHeading, setManualPreviewHeading] = useState<number>(0);
  const [showCalibration, setShowCalibration] = useState(false);
  const [magneticOffsetDeg, setMagneticOffsetDeg] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(QIBLA_OFFSET_KEY));
      return Number.isFinite(saved) && saved >= -25 && saved <= 25 ? saved : 0;
    } catch {
      return 0;
    }
  });

  const gotAbsoluteRef = useRef(false);
  const smoothedHeadingRef = useRef<number | null>(null);
  const unwrappedHeadingRef = useRef<number>(0);
  const wasAlignedRef = useRef(false);
  const lastSavedCoordsRef = useRef<{ lat: number; lng: number } | null>(null);
  const cityPickerRef = useRef<HTMLDivElement | null>(null);

  const tp = getTrialPackTranslations(language);

  useEffect(() => {
    try {
      localStorage.setItem(QIBLA_OFFSET_KEY, String(magneticOffsetDeg));
    } catch {
      // Ignore storage error
    }
  }, [magneticOffsetDeg]);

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
  const filteredGroupedCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    const matches = q
      ? PRESET_CITIES.filter(
          (city) =>
            city.name.toLowerCase().includes(q) ||
            city.country.toLowerCase().includes(q) ||
            (city.region ?? '').toLowerCase().includes(q)
        )
      : PRESET_CITIES;

    const groups = new Map<string, typeof PRESET_CITIES>();
    for (const city of matches) {
      const groupName = city.region ?? city.country;
      const list = groups.get(groupName);
      if (list) {
        list.push(city);
      } else {
        groups.set(groupName, [city]);
      }
    }
    return Array.from(groups.entries());
  }, [cityQuery]);
  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(packSettings.latitude, packSettings.longitude),
    [packSettings.latitude, packSettings.longitude]
  );
  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(packSettings.latitude, packSettings.longitude),
    [packSettings.latitude, packSettings.longitude]
  );
  const qiblaCardinal = useMemo(
    () => getCardinalDirectionLabel(qiblaBearing),
    [qiblaBearing]
  );

  const applyHeadingSample = useCallback((rawHeading: number, isRelative: boolean) => {
    const normalized = ((rawHeading % 360) + 360) % 360;
    setHasSensorEvents(true);
    setSensorIsRelative(isRelative);

    if (smoothedHeadingRef.current === null) {
      smoothedHeadingRef.current = normalized;
      unwrappedHeadingRef.current = normalized;
    } else {
      const delta = shortestAngleDelta(normalized, smoothedHeadingRef.current);
      // Low-pass filter on shortest angular distance to stop jitter and avoid 359->0 wrap jumps
      const step = Math.abs(delta) < 0.25 ? 0 : delta * 0.22;
      smoothedHeadingRef.current = ((smoothedHeadingRef.current + step) % 360 + 360) % 360;
      unwrappedHeadingRef.current += step;
    }

    setCompassHeading(smoothedHeadingRef.current);
    setUnwrappedDialDeg(-unwrappedHeadingRef.current);
  }, []);

  // Auto-start compass on devices that don't require an explicit iOS gesture
  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return;
    }
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof devOrient?.requestPermission !== 'function') {
      setCompassActive(true);
    }
  }, []);

  useEffect(() => {
    if (!compassActive) return;

    const handleAbsoluteOrientation = (event: DeviceOrientationEvent) => {
      if (typeof event.alpha !== 'number' || !Number.isFinite(event.alpha)) return;
      gotAbsoluteRef.current = true;
      const screenAngle = getScreenOrientationAngle();
      const heading = ((360 - event.alpha + screenAngle) % 360 + 360) % 360;
      applyHeadingSample(heading, false);
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as unknown as { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && Number.isFinite(webkitHeading)) {
        gotAbsoluteRef.current = true;
        applyHeadingSample(webkitHeading, false);
        return;
      }

      if (gotAbsoluteRef.current) return;
      if (typeof event.alpha !== 'number' || !Number.isFinite(event.alpha)) return;
      const screenAngle = getScreenOrientationAngle();
      const heading = ((360 - event.alpha + screenAngle) % 360 + 360) % 360;
      applyHeadingSample(heading, event.absolute !== true);
    };

    window.addEventListener(
      'deviceorientationabsolute' as keyof WindowEventMap,
      handleAbsoluteOrientation as EventListener,
      true
    );
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      window.removeEventListener(
        'deviceorientationabsolute' as keyof WindowEventMap,
        handleAbsoluteOrientation as EventListener,
        true
      );
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [compassActive, applyHeadingSample]);

  const handleEnableCompass = async () => {
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof devOrient?.requestPermission === 'function') {
      try {
        const res = await devOrient.requestPermission();
        if (res === 'granted') {
          gotAbsoluteRef.current = false;
          smoothedHeadingRef.current = null;
          setCompassActive(true);
        }
      } catch {
        setCompassActive(false);
      }
      return;
    }
    gotAbsoluteRef.current = false;
    smoothedHeadingRef.current = null;
    setCompassActive((prev) => !prev);
  };

  const applyPositionUpdate = useCallback(
    (pos: GeolocationPosition, isLive: boolean) => {
      const { latitude, longitude, accuracy } = pos.coords;
      setLocating(false);
      setLocError('');
      setGpsAccuracyMeters(
        typeof accuracy === 'number' && Number.isFinite(accuracy)
          ? Math.round(accuracy)
          : null
      );

      // Avoid spamming state updates for tiny GPS jitter when watching continuously
      const prevCoords = lastSavedCoordsRef.current;
      if (
        isLive &&
        prevCoords &&
        Math.abs(prevCoords.lat - latitude) < 0.002 &&
        Math.abs(prevCoords.lng - longitude) < 0.002
      ) {
        return;
      }

      lastSavedCoordsRef.current = { lat: latitude, lng: longitude };
      const nearest = findNearestPresetCity(latitude, longitude, 60);
      const label = nearest
        ? nearest.distanceKm <= 8
          ? nearest.city.name
          : `${tp.prayer.nearCityPrefix} ${nearest.city.name}`
        : `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`;

      onUpdatePackSettings((prev) => ({
        ...prev,
        cityName: label,
        latitude,
        longitude,
        ...(isLive ? { liveLocationEnabled: true } : {}),
      }));
    },
    [onUpdatePackSettings, tp.prayer.nearCityPrefix]
  );

  // Close searchable city dropdown when clicking outside
  useEffect(() => {
    if (!cityDropdownOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (cityPickerRef.current && !cityPickerRef.current.contains(event.target as Node)) {
        setCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [cityDropdownOpen]);

  // Live continuous GPS tracking for prayer times & Qibla when enabled
  useEffect(() => {
    if (!packSettings.liveLocationEnabled) return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocError(tp.prayer.locationError);
      return;
    }

    setLocError('');
    setLocating(true);
    const watchId = navigator.geolocation.watchPosition(
      (pos) => applyPositionUpdate(pos, true),
      () => {
        setLocating(false);
        setLocError(tp.prayer.locationError);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [packSettings.liveLocationEnabled, applyPositionUpdate, tp.prayer.locationError]);

  const handleUseLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocError(tp.prayer.locationError);
      return;
    }
    setLocError('');
    setLocating(true);
    lastSavedCoordsRef.current = null;
    navigator.geolocation.getCurrentPosition(
      (pos) => applyPositionUpdate(pos, Boolean(packSettings.liveLocationEnabled)),
      () => {
        setLocating(false);
        setLocError(tp.prayer.locationError);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  };

  const handleSelectCity = (city: (typeof PRESET_CITIES)[number]) => {
    setCityQuery('');
    setCityDropdownOpen(false);
    setLocError('');
    lastSavedCoordsRef.current = null;
    onUpdatePackSettings((prev) => ({
      ...prev,
      cityName: city.name,
      latitude: city.latitude,
      longitude: city.longitude,
      liveLocationEnabled: false,
    }));
  };

  const activeHeading = hasSensorEvents
    ? (((compassHeading ?? 0) + magneticOffsetDeg) % 360 + 360) % 360
    : manualPreviewHeading;
  const activeDialDeg = hasSensorEvents
    ? unwrappedDialDeg - magneticOffsetDeg
    : -manualPreviewHeading;
  // Signed turn delta from current heading to Qibla (-180..+180): positive = turn right, negative = turn left
  const signedTurnDelta = shortestAngleDelta(qiblaBearing, activeHeading);
  const absTurnDelta = Math.abs(signedTurnDelta);
  const isAligned = absTurnDelta <= 5;
  const facingCardinal = getCardinalDirectionLabel(activeHeading);

  useEffect(() => {
    if (hasSensorEvents && isAligned && !wasAlignedRef.current) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(25);
        } catch {
          // Ignore vibrate restriction
        }
      }
    }
    wasAlignedRef.current = isAligned;
  }, [hasSensorEvents, isAligned]);

  const compassPoints = useMemo(() => {
    const isUrdu = language === 'ur';
    return [
      { label: isUrdu ? 'شمال' : 'N', sub: isUrdu ? 'N' : undefined, angle: 0, major: true, isNorth: true },
      { label: isUrdu ? 'ش‌م' : 'NE', angle: 45, major: false, isNorth: false },
      { label: isUrdu ? 'مشرق' : 'E', sub: isUrdu ? 'E' : undefined, angle: 90, major: true, isNorth: false },
      { label: isUrdu ? 'ج‌م' : 'SE', angle: 135, major: false, isNorth: false },
      { label: isUrdu ? 'جنوب' : 'S', sub: isUrdu ? 'S' : undefined, angle: 180, major: true, isNorth: false },
      { label: isUrdu ? 'ج‌غ' : 'SW', angle: 225, major: false, isNorth: false },
      { label: isUrdu ? 'مغرب' : 'W', sub: isUrdu ? 'W' : undefined, angle: 270, major: true, isNorth: false },
      { label: isUrdu ? 'ش‌غ' : 'NW', angle: 315, major: false, isNorth: false },
    ];
  }, [language]);

  const degreeTicks = useMemo(() => {
    const list: Array<{ angle: number; major: boolean; medium: boolean }> = [];
    for (let deg = 0; deg < 360; deg += 5) {
      list.push({
        angle: deg,
        major: deg % 30 === 0,
        medium: deg % 15 === 0,
      });
    }
    return list;
  }, []);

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
          <div ref={cityPickerRef} className="relative">
            <label
              htmlFor="prayer-city-search"
              className="block text-[11px] font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
            >
              {tp.prayer.cityLabel}
            </label>
            <div className="relative mt-1 flex items-center">
              <Search
                className="pointer-events-none absolute start-3 h-3.5 w-3.5 text-[#5E6A63] dark:text-[#9CA7A1]"
                aria-hidden="true"
              />
              <input
                id="prayer-city-search"
                type="text"
                role="combobox"
                aria-expanded={cityDropdownOpen}
                aria-controls="prayer-city-listbox"
                autoComplete="off"
                value={cityDropdownOpen ? cityQuery : cityQuery || packSettings.cityName}
                placeholder={tp.prayer.citySearchPlaceholder}
                onFocus={() => {
                  setCityDropdownOpen(true);
                  setCityQuery('');
                }}
                onChange={(e) => {
                  setCityQuery(e.target.value);
                  setCityDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setCityDropdownOpen(false);
                    setCityQuery('');
                  } else if (e.key === 'Enter') {
                    const firstGroup = filteredGroupedCities[0];
                    if (firstGroup && firstGroup[1][0]) {
                      e.preventDefault();
                      handleSelectCity(firstGroup[1][0]);
                    }
                  }
                }}
                className="min-h-[40px] w-full rounded-xl border border-[#1C2420]/15 bg-white ps-8 pe-8 text-xs text-[#1C2420] placeholder:text-[#7A867F] focus:border-[#1F6A52] focus:outline-none dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#7FD1B2]"
              />
              {(cityQuery || cityDropdownOpen) && (
                <button
                  type="button"
                  aria-label={tp.prayer.clearSearchLabel}
                  onClick={() => {
                    setCityQuery('');
                    setCityDropdownOpen(false);
                  }}
                  className="absolute end-1.5 flex h-7 w-7 items-center justify-center rounded-lg text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {cityDropdownOpen && (
              <div
                id="prayer-city-listbox"
                role="listbox"
                className="absolute z-30 mt-1.5 max-h-60 w-full overflow-y-auto rounded-2xl border border-[#1C2420]/15 bg-[#FCFBF8] p-1.5 shadow-lg dark:border-white/15 dark:bg-[#171D1A]"
              >
                {filteredGroupedCities.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
                    {tp.prayer.citySearchEmpty}
                  </p>
                ) : (
                  filteredGroupedCities.map(([groupLabel, cities]) => (
                    <div key={groupLabel} className="mb-1.5 last:mb-0">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#5E6A63] dark:text-[#9CA7A1]">
                        {groupLabel}
                      </p>
                      {cities.map((city) => {
                        const isSelected =
                          !packSettings.liveLocationEnabled &&
                          packSettings.cityName === city.name;
                        return (
                          <button
                            key={`${city.country}-${city.name}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSelectCity(city);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
                              isSelected
                                ? 'bg-[#1F6A52]/12 font-semibold text-[#1F6A52] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]'
                                : 'text-[#1C2420] hover:bg-[#1C2420]/6 dark:text-[#F2F0E9] dark:hover:bg-white/6'
                            }`}
                          >
                            <span>
                              {city.country === 'Pakistan'
                                ? city.name
                                : `${city.name}, ${city.country}`}
                            </span>
                            {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-end gap-1.5">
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

          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#1C2420]/10 bg-white/65 px-3 py-2.5 dark:border-white/10 dark:bg-[#111614]/60">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(packSettings.liveLocationEnabled)}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setLocError('');
                    if (next) lastSavedCoordsRef.current = null;
                    onUpdatePackSettings((prev) => ({
                      ...prev,
                      liveLocationEnabled: next,
                    }));
                  }}
                  className="mt-0.5 h-4 w-4 accent-[#1F6A52] dark:accent-[#7FD1B2]"
                />
                <div>
                  <p className="text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {tp.prayer.liveLocationToggle}
                  </p>
                  <p className="text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
                    {packSettings.liveLocationEnabled
                      ? `${tp.prayer.liveLocationActive}${gpsAccuracyMeters !== null ? ` (±${gpsAccuracyMeters} m)` : ''}`
                      : tp.prayer.liveLocationHint}
                  </p>
                </div>
              </div>
              {packSettings.liveLocationEnabled && (
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1F6A52] dark:bg-[#7FD1B2]" aria-hidden="true" />
              )}
            </label>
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
            <p className="block text-[11px] font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
              {tp.prayer.schoolLabel}
            </p>
            <div className="mt-1 flex min-h-[40px] items-center justify-center rounded-xl border border-[#1F6A52]/25 bg-[#1F6A52]/[0.08] px-3 text-xs font-semibold text-[#1F6A52] dark:border-[#7FD1B2]/25 dark:bg-[#7FD1B2]/[0.1] dark:text-[#7FD1B2]">
              {tp.prayer.hanafi}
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
        <div className="space-y-1">
          <h3 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            <Compass className="h-5 w-5 text-[#B37D2E] dark:text-[#E7BE74]" aria-hidden="true" />
            <span>{tp.prayer.qiblaHeading}</span>
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#5E6A63] dark:text-[#9CA7A1] tabular-nums">
            <span dir="ltr">
              {tp.prayer.qiblaBearingLabel}:{' '}
              <strong className="text-[#1C2420] dark:text-[#F2F0E9]">
                {qiblaBearing.toFixed(1)}° {qiblaCardinal}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span dir="ltr">
              {tp.prayer.qiblaFacingLabel}:{' '}
              <strong className="text-[#1C2420] dark:text-[#F2F0E9]">
                {Math.round(activeHeading)}° {facingCardinal}
              </strong>
            </span>
          </div>
          <p dir="ltr" className="text-[11px] text-[#5E6A63] dark:text-[#9CA7A1] tabular-nums">
            {tp.prayer.qiblaDistanceLabel}: {Math.round(distanceKm).toLocaleString()} km
            {gpsAccuracyMeters !== null ? ` · ${tp.prayer.qiblaGpsAccuracyLabel} ±${gpsAccuracyMeters} m` : ''}
          </p>
        </div>

        {/* Live Moving Compass Dial */}
        <div className="relative flex h-64 w-64 items-center justify-center select-none sm:h-72 sm:w-72">
          {/* Outer Fixed Housing Ring + Top Lubber Marker (Phone Front) */}
          <svg
            viewBox="0 0 260 260"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx="130"
              cy="130"
              r="122"
              fill="none"
              strokeWidth={isAligned ? '3' : '1.5'}
              className={
                isAligned
                  ? 'stroke-[#1F6A52] transition-colors duration-300 dark:stroke-[#7FD1B2]'
                  : 'stroke-[#1C2420]/15 transition-colors duration-300 dark:stroke-white/15'
              }
            />
            <circle
              cx="130"
              cy="130"
              r="116"
              fill="none"
              strokeWidth="1"
              className="stroke-[#1C2420]/8 dark:stroke-white/8"
            />
            {/* Fixed top phone-heading marker */}
            <polygon
              points="130,17 122,2 138,2"
              className={
                isAligned
                  ? 'fill-[#1F6A52] transition-colors duration-300 dark:fill-[#7FD1B2]'
                  : 'fill-[#B37D2E] transition-colors duration-300 dark:fill-[#E7BE74]'
              }
            />
          </svg>

          {/* Moving Compass Rose Layer (Rotates opposite to phone heading so N/E/S/W track reality) */}
          <div
            className="absolute inset-0 will-change-transform"
            style={{
              transform: `rotate(${activeDialDeg}deg)`,
              transition: hasSensorEvents ? 'transform 80ms linear' : 'transform 160ms ease-out',
            }}
          >
            <svg viewBox="0 0 260 260" className="h-full w-full">
              {/* Subtle inner rings */}
              <circle
                cx="130"
                cy="130"
                r="109"
                fill="none"
                strokeWidth="1"
                className="stroke-[#1C2420]/10 dark:stroke-white/10"
              />
              <circle
                cx="130"
                cy="130"
                r="72"
                fill="none"
                strokeDasharray="2 5"
                strokeWidth="1"
                className="stroke-[#B37D2E]/30 dark:stroke-[#E7BE74]/25"
              />

              {/* Degree Tick Marks */}
              {degreeTicks.map((tick) => {
                const rad = ((tick.angle - 90) * Math.PI) / 180;
                const outerR = 109;
                const innerR = tick.major ? 98 : tick.medium ? 102 : 105;
                const isNorthTick = tick.angle === 0;
                return (
                  <line
                    key={tick.angle}
                    x1={130 + innerR * Math.cos(rad)}
                    y1={130 + innerR * Math.sin(rad)}
                    x2={130 + outerR * Math.cos(rad)}
                    y2={130 + outerR * Math.sin(rad)}
                    strokeWidth={isNorthTick ? 2.6 : tick.major ? 1.8 : 1}
                    strokeLinecap="round"
                    className={
                      isNorthTick
                        ? 'stroke-[#C04A3A] dark:stroke-[#F08A7B]'
                        : tick.major
                          ? 'stroke-[#1C2420]/55 dark:stroke-white/55'
                          : 'stroke-[#1C2420]/22 dark:stroke-white/22'
                    }
                  />
                );
              })}

              {/* Small red North pointer notch on rim */}
              <polygon
                points="130,21 125.5,29 134.5,29"
                className="fill-[#C04A3A] dark:fill-[#F08A7B]"
              />

              {/* Subtle crosshairs connecting N-S and E-W */}
              <line x1="130" y1="54" x2="130" y2="206" strokeWidth="0.75" className="stroke-[#1C2420]/10 dark:stroke-white/10" />
              <line x1="54" y1="130" x2="206" y2="130" strokeWidth="0.75" className="stroke-[#1C2420]/10 dark:stroke-white/10" />

              {/* Moving N / E / S / W and NE / SE / SW / NW labels kept upright for easy reading */}
              {compassPoints.map((pt) => {
                const rad = ((pt.angle - 90) * Math.PI) / 180;
                const labelR = pt.major ? 84 : 86;
                const x = 130 + labelR * Math.cos(rad);
                const y = 130 + labelR * Math.sin(rad);
                return (
                  <g key={pt.angle} transform={`rotate(${-activeDialDeg} ${x} ${y})`}>
                    <text
                      x={x}
                      y={pt.sub ? y - 3 : y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={
                        pt.isNorth
                          ? 'fill-[#C04A3A] text-[14px] font-bold dark:fill-[#F08A7B]'
                          : pt.major
                            ? 'fill-[#1C2420] text-[12px] font-bold dark:fill-[#F2F0E9]'
                            : 'fill-[#5E6A63] text-[9px] font-semibold dark:fill-[#9CA7A1]'
                      }
                    >
                      {pt.label}
                    </text>
                    {pt.sub && (
                      <text
                        x={x}
                        y={y + 8}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="fill-[#5E6A63] text-[8px] font-semibold dark:fill-[#9CA7A1]"
                      >
                        {pt.sub}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Prominent Qibla Arrow fixed to true Qibla bearing on the rotating rose */}
              <g transform={`rotate(${qiblaBearing} 130 130)`}>
                {/* Subtle opposite tail */}
                <line
                  x1="130"
                  y1="130"
                  x2="130"
                  y2="168"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className={
                    isAligned
                      ? 'stroke-[#1F6A52]/30 dark:stroke-[#7FD1B2]/30'
                      : 'stroke-[#B37D2E]/30 dark:stroke-[#E7BE74]/30'
                  }
                />
                {/* Main arrow shaft */}
                <line
                  x1="130"
                  y1="130"
                  x2="130"
                  y2="46"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  className={
                    isAligned
                      ? 'stroke-[#1F6A52] transition-colors duration-300 dark:stroke-[#7FD1B2]'
                      : 'stroke-[#B37D2E] transition-colors duration-300 dark:stroke-[#E7BE74]'
                  }
                />
                {/* Bold arrow head */}
                <polygon
                  points="130,30 119,53 130,47 141,53"
                  className={
                    isAligned
                      ? 'fill-[#1F6A52] transition-colors duration-300 dark:fill-[#7FD1B2]'
                      : 'fill-[#B37D2E] transition-colors duration-300 dark:fill-[#E7BE74]'
                  }
                />
                {/* Kaaba emblem at the tip */}
                <rect
                  x="122"
                  y="14"
                  width="16"
                  height="16"
                  rx="3"
                  className="fill-[#1C2420] stroke-[#E7BE74] stroke-[1.5] dark:fill-[#0E1311]"
                />
                <rect x="122" y="18.5" width="16" height="2.6" className="fill-[#E7BE74]" />
              </g>
            </svg>
          </div>

          {/* Center Pivot Medallion */}
          <div className="pointer-events-none relative flex h-11 w-11 items-center justify-center rounded-full border border-[#1C2420]/12 bg-[#FCFBF8] shadow-xs dark:border-white/12 dark:bg-[#111614]">
            <svg
              viewBox="0 0 24 24"
              className={`h-5 w-5 ${
                isAligned
                  ? 'fill-[#1F6A52] dark:fill-[#7FD1B2]'
                  : 'fill-[#B37D2E] dark:fill-[#E7BE74]'
              }`}
              style={{
                transform: `rotate(${qiblaBearing + activeDialDeg}deg)`,
                transition: hasSensorEvents ? 'transform 80ms linear' : 'transform 160ms ease-out',
              }}
              aria-hidden="true"
            >
              <polygon points="12,3 17.5,19 12,15.5 6.5,19" />
            </svg>
          </div>
        </div>

        {/* One-line Qibla arrow explanation */}
        <p className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
          <span
            aria-hidden="true"
            className={`inline-block h-2.5 w-2.5 rotate-45 rounded-[2px] ${
              isAligned
                ? 'bg-[#1F6A52] dark:bg-[#7FD1B2]'
                : 'bg-[#B37D2E] dark:bg-[#E7BE74]'
            }`}
          />
          <span>{tp.prayer.qiblaArrowLegend}</span>
        </p>

        {/* Alignment / Live Turn Cue */}
        <p
          className={`text-sm font-semibold tabular-nums ${
            isAligned
              ? 'text-[#1F6A52] dark:text-[#7FD1B2]'
              : 'text-[#9A651D] dark:text-[#E7BE74]'
          }`}
        >
          {isAligned
            ? tp.prayer.qiblaAligned
            : `${signedTurnDelta > 0 ? tp.prayer.qiblaTurnRight : tp.prayer.qiblaTurnLeft} ${Math.round(absTurnDelta)}°`}
        </p>

        {/* Controls */}
        <div className="w-full space-y-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => void handleEnableCompass()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#B37D2E]/35 bg-[#C4882E]/10 px-4 text-xs font-semibold text-[#9A651D] transition-colors hover:bg-[#C4882E]/18 dark:border-[#E7BE74]/35 dark:bg-[#E7BE74]/12 dark:text-[#E7BE74]"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {compassActive && hasSensorEvents
                  ? tp.prayer.qiblaLiveCompass
                  : tp.prayer.qiblaEnableCompass}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowCalibration((prev) => !prev)}
              aria-expanded={showCalibration}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2420]/15 px-3 text-xs font-medium text-[#4F5A54] transition-colors hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#AAB5AE] dark:hover:bg-white/5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tp.prayer.qiblaCalibrateLabel}</span>
            </button>
          </div>

          {!hasSensorEvents && (
            <div className="mx-auto max-w-xs space-y-1 pt-1">
              <label
                htmlFor="qibla-preview-heading"
                className="flex items-center justify-between text-[11px] text-[#5E6A63] dark:text-[#9CA7A1] tabular-nums"
              >
                <span>{tp.prayer.qiblaManualHeadingLabel}</span>
                <span>{Math.round(manualPreviewHeading)}° {facingCardinal}</span>
              </label>
              <input
                id="qibla-preview-heading"
                type="range"
                min={0}
                max={359}
                value={manualPreviewHeading}
                onChange={(e) => setManualPreviewHeading(Number(e.target.value))}
                className="w-full accent-[#B37D2E] dark:accent-[#E7BE74]"
              />
            </div>
          )}

          {showCalibration && (
            <div className="mx-auto max-w-xs space-y-1 rounded-xl border border-[#1C2420]/10 bg-white/70 p-3 dark:border-white/10 dark:bg-[#111614]/70">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#4F5A54] dark:text-[#AAB5AE] tabular-nums">
                <label htmlFor="qibla-mag-offset">{tp.prayer.qiblaCalibrateLabel}</label>
                <span>{magneticOffsetDeg > 0 ? `+${magneticOffsetDeg}` : magneticOffsetDeg}°</span>
              </div>
              <input
                id="qibla-mag-offset"
                type="range"
                min={-25}
                max={25}
                step={0.5}
                value={magneticOffsetDeg}
                onChange={(e) => setMagneticOffsetDeg(Number(e.target.value))}
                className="w-full accent-[#1F6A52] dark:accent-[#7FD1B2]"
              />
            </div>
          )}

          <p className="mx-auto max-w-xs text-[11px] leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
            {sensorIsRelative && hasSensorEvents
              ? tp.prayer.qiblaRelativeSensorNote
              : tp.prayer.qiblaStaticNote}
          </p>
        </div>
      </section>
    </div>
  );
};
