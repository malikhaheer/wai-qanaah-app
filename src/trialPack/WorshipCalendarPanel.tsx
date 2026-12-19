import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, MoonStar, Sparkles } from 'lucide-react';
import { countCompletedPrayers, getLocalDateKey } from '../storage/worshipRepository';
import { AppLanguage, WorshipState } from '../types/journal';
import { formatHijriDate, getHijriDate, getSunnahFastType } from './hijriDate';
import { TrialPackSettings } from './packConfig';
import { getTrialPackTranslations } from './trialPackTranslations';

interface WorshipCalendarPanelProps {
  language: AppLanguage;
  worship: WorshipState;
  packSettings: TrialPackSettings;
  onUpdatePackSettings: (updater: (prev: TrialPackSettings) => TrialPackSettings) => void;
}

export const WorshipCalendarPanel: React.FC<WorshipCalendarPanelProps> = ({
  language,
  worship,
  packSettings,
  onUpdatePackSettings,
}) => {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const tp = getTrialPackTranslations(language);
  const isUrdu = language === 'ur';

  const streak = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 90; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getLocalDateKey(d);
      const done = countCompletedPrayers(worship.namazHistory[key]);
      if (done === 5) count += 1;
      else if (i === 0) continue;
      else break;
    }
    return count;
  }, [worship.namazHistory]);

  const monthData = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{
      date: Date;
      key: string;
      day: number;
      hijriDay: number;
      namazCount: number;
      fastType: ReturnType<typeof getSunnahFastType>;
    } | null> = [];

    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const key = getLocalDateKey(date);
      const hijri = getHijriDate(date, packSettings.hijriAdjustmentDays);
      cells.push({
        date,
        key,
        day: d,
        hijriDay: hijri.day,
        namazCount: countCompletedPrayers(worship.namazHistory[key]),
        fastType: getSunnahFastType(date, packSettings.hijriAdjustmentDays),
      });
    }
    return cells;
  }, [viewYear, viewMonth, worship.namazHistory, packSettings.hijriAdjustmentDays]);

  const monthHeading = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    isUrdu ? 'ur-PK' : undefined,
    { month: 'long', year: 'numeric' }
  );

  const selectedDate = useMemo(() => {
    const [y, m, d] = selectedKey.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [selectedKey]);

  const selectedNamazCount = countCompletedPrayers(worship.namazHistory[selectedKey]);
  const selectedFast = getSunnahFastType(selectedDate, packSettings.hijriAdjustmentDays);
  const todayZikrTotal = worship.todayZikrDate === todayKey ? worship.todayZikrTotal : 0;

  const weekdayLabels = isUrdu
    ? ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const stepMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <section className="space-y-4">
      {/* Top Hijri & Streak Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#B37D2E]/25 bg-[#C4882E]/[0.08] p-4 dark:border-[#E7BE74]/25 dark:bg-[#E7BE74]/[0.1]">
          <p className="text-[11px] font-semibold text-[#9A651D] dark:text-[#E7BE74]">
            {tp.calendar.todayHijri}
          </p>
          <p className="mt-1 font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {formatHijriDate(today, language, packSettings.hijriAdjustmentDays)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#2D5D88]/22 bg-[#2D5D88]/[0.07] p-4 dark:border-[#8DC0EC]/25 dark:bg-[#8DC0EC]/[0.09]">
          <p className="text-[11px] font-semibold text-[#2D5D88] dark:text-[#8DC0EC]">
            {tp.calendar.namazStreakLabel}
          </p>
          <p className="mt-1 inline-flex items-baseline gap-1.5 font-display text-2xl font-semibold tabular-nums text-[#1C2420] dark:text-[#F2F0E9]">
            <MoonStar className="h-4 w-4 text-[#2D5D88] dark:text-[#8DC0EC]" aria-hidden="true" />
            <span>
              {streak} {tp.calendar.daysLabel}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#1F6A52]/22 bg-[#1F6A52]/[0.07] p-4 dark:border-[#7FD1B2]/25 dark:bg-[#7FD1B2]/[0.09]">
          <p className="text-[11px] font-semibold text-[#1F6A52] dark:text-[#7FD1B2]">
            {tp.calendar.zikrTodayLabel}
          </p>
          <p className="mt-1 inline-flex items-baseline gap-1.5 font-display text-2xl font-semibold tabular-nums text-[#1C2420] dark:text-[#F2F0E9]">
            <Sparkles className="h-4 w-4 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
            <span>{todayZikrTotal}</span>
          </p>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 sm:p-5 dark:border-white/10 dark:bg-[#171D1A]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {monthHeading}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1C2420]/12 hover:bg-[#1C2420]/5 dark:border-white/12"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1C2420]/12 hover:bg-[#1C2420]/5 dark:border-white/12"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[11px] font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
          {weekdayLabels.map((lbl) => (
            <div key={lbl}>{lbl}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {monthData.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} />;
            const isToday = cell.key === todayKey;
            const isSelected = cell.key === selectedKey;
            const bgClass =
              cell.namazCount === 5
                ? 'bg-[#1F6A52]/18 border-[#1F6A52]/35 dark:bg-[#7FD1B2]/20 dark:border-[#7FD1B2]/40'
                : cell.namazCount > 0
                  ? 'bg-[#2D5D88]/10 border-[#2D5D88]/25 dark:bg-[#8DC0EC]/12 dark:border-[#8DC0EC]/30'
                  : 'bg-white/70 border-[#1C2420]/8 dark:bg-[#111614]/60 dark:border-white/8';

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedKey(cell.key)}
                className={`relative flex min-h-[54px] flex-col items-center justify-between rounded-xl border p-1.5 text-center transition-all ${bgClass} ${
                  isSelected ? 'ring-2 ring-[#2E4A3E] dark:ring-[#E7BE74]' : ''
                }`}
              >
                <div className="flex w-full items-start justify-between">
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isToday
                        ? 'text-[#1F6A52] dark:text-[#7FD1B2]'
                        : 'text-[#1C2420] dark:text-[#F2F0E9]'
                    }`}
                  >
                    {cell.day}
                  </span>
                  <span className="text-[9px] tabular-nums text-[#7A857F] dark:text-[#8E9993]">
                    {cell.hijriDay}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {cell.fastType && (
                    <span
                      title={tp.calendar.sunnahFastLabel}
                      className={`h-1.5 w-1.5 rounded-full ${
                        cell.fastType === 'ayyam_beed'
                          ? 'bg-[#B37D2E] dark:bg-[#E7BE74]'
                          : 'bg-[#5A4E82] dark:bg-[#BEB0E8]'
                      }`}
                    />
                  )}
                  {cell.namazCount > 0 && (
                    <span className="text-[9px] font-semibold tabular-nums text-[#1F6A52] dark:text-[#7FD1B2]">
                      {cell.namazCount}/5
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend + Hijri adjustment */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1C2420]/10 pt-3 text-[11px] text-[#5E6A63] dark:border-white/10 dark:text-[#9CA7A1]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#1F6A52]/40 dark:bg-[#7FD1B2]/50" />
              {tp.calendar.legendPrayedAll}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#2D5D88]/30 dark:bg-[#8DC0EC]/40" />
              {tp.calendar.legendPartial}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#B37D2E] dark:bg-[#E7BE74]" />
              {tp.calendar.ayyamBeed}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#5A4E82] dark:bg-[#BEB0E8]" />
              {tp.calendar.mondayFast} / {tp.calendar.thursdayFast}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span>{tp.calendar.adjustHijriLabel}:</span>
            <select
              value={packSettings.hijriAdjustmentDays}
              onChange={(e) =>
                onUpdatePackSettings((prev) => ({
                  ...prev,
                  hijriAdjustmentDays: Number(e.target.value),
                }))
              }
              className="rounded-lg border border-[#1C2420]/15 bg-white px-2 py-0.5 text-[11px] text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
            >
              {[-2, -1, 0, 1, 2].map((v) => (
                <option key={v} value={v}>
                  {v > 0 ? `+${v}` : v}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Day Summary */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#1C2420]/[0.04] px-4 py-3 text-xs dark:bg-white/[0.05]">
          <div>
            <p className="font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {formatHijriDate(selectedDate, language, packSettings.hijriAdjustmentDays)}
            </p>
            <p className="text-[#5E6A63] dark:text-[#9CA7A1]">
              {selectedNamazCount > 0
                ? `${selectedNamazCount}/5 ${tp.calendar.prayersLogged}`
                : tp.calendar.noPrayersLogged}
            </p>
          </div>
          {selectedFast && (
            <span className="rounded-full bg-[#B37D2E]/15 px-3 py-1 text-[11px] font-semibold text-[#9A651D] dark:bg-[#E7BE74]/18 dark:text-[#E7BE74]">
              {tp.calendar.sunnahFastLabel}:{' '}
              {selectedFast === 'ayyam_beed'
                ? tp.calendar.ayyamBeed
                : selectedFast === 'monday'
                  ? tp.calendar.mondayFast
                  : tp.calendar.thursdayFast}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
