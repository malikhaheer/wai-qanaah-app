import React from 'react';
import { CATEGORY_LIST, CATEGORY_REGISTRY } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import {
  AppLanguage,
  EntryCategory,
  JournalEntry,
  WidgetSettings,
} from '../types/journal';
import { ScheduledWidgetSlot } from '../utils/widgetScheduler';

interface ScheduleViewProps {
  language: AppLanguage;
  schedule: ScheduledWidgetSlot[];
  widgetSettings: WidgetSettings;
  countdownFormatted: string;
  onUpdateWidgetSettings: (next: WidgetSettings) => void;
  onOpenEntry: (entry: JournalEntry) => void;
}

const ROTATION_OPTIONS = [1, 3, 6, 12];

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  language,
  schedule,
  widgetSettings,
  countdownFormatted,
  onUpdateWidgetSettings,
  onOpenEntry,
}) => {
  const t = getTranslations(language);

  const toggleCategory = (catId: EntryCategory) => {
    const exists = widgetSettings.enabledCategories.includes(catId);
    if (exists && widgetSettings.enabledCategories.length === 1) {
      return;
    }
    const nextCategories = exists
      ? widgetSettings.enabledCategories.filter((c) => c !== catId)
      : [...widgetSettings.enabledCategories, catId];
    onUpdateWidgetSettings({
      ...widgetSettings,
      enabledCategories: nextCategories,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C2420] dark:text-[#F2F0E9]">
          {t.schedule.heading}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
          {t.schedule.descriptionPrefix}{' '}
          <span className="font-semibold text-[#1C2420] dark:text-[#F2F0E9] tabular-nums">
            {widgetSettings.rotationHours} {t.schedule.hoursLabel}
          </span>
          {language === 'ur' ? '، ' : ', '}
          {t.schedule.descriptionMiddle}{' '}
          <span
            dir="ltr"
            className="font-semibold text-[#2E4A3E] dark:text-[#D5BE9C] tabular-nums"
          >
            {countdownFormatted}
          </span>
          .
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <section className="lg:col-span-8">
          <div className="divide-y divide-[#1C2420]/10 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] dark:divide-white/10 dark:border-white/10 dark:bg-[#171D1A]">
            {schedule.map((slot) => {
              const cat = slot.entry ? CATEGORY_REGISTRY[slot.entry.category] : null;
              const catTr = slot.entry ? t.categories[slot.entry.category] : null;
              const localizedWin = t.windows[slot.window.label] ?? slot.window.label;
              return (
                <div
                  key={slot.window.slotIndexOfDay}
                  className={`px-5 py-4 sm:px-6 ${
                    slot.isCurrent
                      ? 'bg-[#2E4A3E]/[0.05] dark:bg-[#C6B08E]/[0.07]'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        dir="ltr"
                        className={`font-semibold tabular-nums ${
                          slot.isCurrent
                            ? 'text-[#2E4A3E] dark:text-[#D5BE9C]'
                            : 'text-[#1C2420] dark:text-[#EBEAE4]'
                        }`}
                      >
                        {slot.window.rangeLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#8A948E]">
                        ·
                      </span>
                      <span className="text-[#5E6A63] dark:text-[#9CA7A1]">
                        {localizedWin}
                      </span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-sm leading-none text-[#5E6A63] dark:text-[#9CA7A1]"
                      >
                        {slot.window.arabicWindow}
                      </span>
                    </div>

                    {slot.isCurrent && (
                      <span className="font-semibold text-[#2E4A3E] dark:text-[#D5BE9C]">
                        {t.schedule.activeNow}
                      </span>
                    )}
                  </div>

                  {slot.entry && cat && catTr ? (
                    <button
                      type="button"
                      onClick={() => onOpenEntry(slot.entry!)}
                      className="mt-2 block w-full text-start group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4A3E] rounded-lg"
                    >
                      <p className="text-xs text-[#647069] dark:text-[#9AA69F]">
                        <span className={`font-medium ${cat.accentTextClass}`}>{catTr.label}</span>
                        {slot.entry.surahReference ? ` · ${slot.entry.surahReference}` : ''}
                      </p>
                      <p className="mt-0.5 line-clamp-1 font-display wq-read-title font-semibold text-[#1C2420] group-hover:text-[#2E4A3E] dark:text-[#F2F0E9] dark:group-hover:text-[#D5BE9C] transition-colors">
                        {slot.entry.title || slot.entry.body}
                      </p>
                    </button>
                  ) : (
                    <p className="mt-2 text-sm text-[#7A857E] dark:text-[#8E9B94]">
                      {t.schedule.emptySlot}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-6 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 lg:col-span-4 dark:border-white/10 dark:bg-[#171D1A]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.schedule.rhythmHeading}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
              {t.schedule.rhythmDesc}
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {ROTATION_OPTIONS.map((hrs) => {
                const active = widgetSettings.rotationHours === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() =>
                      onUpdateWidgetSettings({
                        ...widgetSettings,
                        rotationHours: hrs,
                      })
                    }
                    className={`min-h-[42px] rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                      active
                        ? 'bg-[#2E4A3E] text-[#F7F6F2] dark:bg-[#C6B08E] dark:text-[#161C19]'
                        : 'border border-[#1C2420]/12 text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#CBD3CE] dark:hover:bg-white/5'
                    }`}
                  >
                    {hrs}h
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#1C2420]/10 pt-5 dark:border-white/10">
            <h3 className="text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.schedule.pillarsIncludedHeading}
            </h3>
            <p className="mt-1 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              {t.schedule.pillarsIncludedDesc}
            </p>

            <div className="mt-3 space-y-1">
              {CATEGORY_LIST.map((cat) => {
                const checked = widgetSettings.enabledCategories.includes(cat.id);
                return (
                  <label
                    key={cat.id}
                    className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#1C2420]/[0.03] dark:hover:bg-white/[0.03]"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-[#1C2420] dark:text-[#EBEAE4]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat.id)}
                        className="h-4 w-4 rounded border-[#1C2420]/25 accent-[#2E4A3E] dark:accent-[#C6B08E]"
                      />
                      <span>{t.categories[cat.id].label}</span>
                    </span>
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-sm text-[#647069] dark:text-[#9CA7A1]"
                    >
                      {cat.arabicLabel}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
