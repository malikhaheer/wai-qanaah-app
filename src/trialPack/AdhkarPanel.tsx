import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Sparkles, Sun, Sunset } from 'lucide-react';
import { getLocalDateKey } from '../storage/worshipRepository';
import { AppLanguage } from '../types/journal';
import { ADHKAR_LIBRARY } from './adhkarData';
import { TrialPackSettings } from './packConfig';
import { getTrialPackTranslations } from './trialPackTranslations';
import { AdhkarItem } from './trialPackTypes';

interface AdhkarPanelProps {
  language: AppLanguage;
  packSettings: TrialPackSettings;
  onUpdatePackSettings: (updater: (prev: TrialPackSettings) => TrialPackSettings) => void;
}

export const AdhkarPanel: React.FC<AdhkarPanelProps> = ({
  language,
  packSettings,
  onUpdatePackSettings,
}) => {
  const defaultGroup: AdhkarItem['group'] = new Date().getHours() < 15 ? 'morning' : 'evening';
  const [group, setGroup] = useState<AdhkarItem['group']>(defaultGroup);
  const tp = getTrialPackTranslations(language);
  const isUrdu = language === 'ur';
  const todayKey = getLocalDateKey();

  const effectiveCounts = useMemo(
    () => (packSettings.adhkarDateKey === todayKey ? packSettings.adhkarCounts : {}),
    [packSettings.adhkarDateKey, packSettings.adhkarCounts, todayKey]
  );

  const items = useMemo(
    () => ADHKAR_LIBRARY.filter((item) => item.group === group),
    [group]
  );

  const completedInGroup = items.filter((item) => (effectiveCounts[item.id] ?? 0) >= item.target).length;

  const handleTap = (item: AdhkarItem) => {
    const current = effectiveCounts[item.id] ?? 0;
    const next = current >= item.target ? item.target : current + 1;
    if (next === current) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(next === item.target ? [18, 40, 18] : 10);
    }
    onUpdatePackSettings((prev) => {
      const base = prev.adhkarDateKey === todayKey ? prev.adhkarCounts : {};
      return {
        ...prev,
        adhkarDateKey: todayKey,
        adhkarCounts: { ...base, [item.id]: next },
      };
    });
  };

  const handleResetItem = (id: string) => {
    onUpdatePackSettings((prev) => {
      const base = prev.adhkarDateKey === todayKey ? prev.adhkarCounts : {};
      return {
        ...prev,
        adhkarDateKey: todayKey,
        adhkarCounts: { ...base, [id]: 0 },
      };
    });
  };

  const handleResetGroup = () => {
    onUpdatePackSettings((prev) => {
      const base = prev.adhkarDateKey === todayKey ? { ...prev.adhkarCounts } : {};
      for (const item of items) {
        base[item.id] = 0;
      }
      return {
        ...prev,
        adhkarDateKey: todayKey,
        adhkarCounts: base,
      };
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 sm:p-5 dark:border-white/10 dark:bg-[#171D1A]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'morning', label: tp.adhkar.morning, Icon: Sun },
              { id: 'evening', label: tp.adhkar.evening, Icon: Sunset },
              { id: 'duas', label: tp.adhkar.duas, Icon: Sparkles },
            ] as Array<{ id: AdhkarItem['group']; label: string; Icon: React.ElementType }>
          ).map(({ id, label, Icon }) => {
            const active = group === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setGroup(id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#1F6A52] text-white dark:bg-[#7FD1B2] dark:text-[#111614]'
                    : 'bg-[#1C2420]/[0.05] text-[#4F5A54] hover:bg-[#1C2420]/[0.09] dark:bg-white/[0.06] dark:text-[#AAB5AE]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
          <span className="font-semibold tabular-nums">
            {completedInGroup}/{items.length} {tp.adhkar.doneCount}
          </span>
          <button
            type="button"
            onClick={handleResetGroup}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#1C2420]/12 px-2.5 text-[11px] font-medium hover:bg-[#1C2420]/5 dark:border-white/12"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{tp.adhkar.resetGroup}</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const count = effectiveCounts[item.id] ?? 0;
          const isDone = count >= item.target;
          const pct = Math.min(100, Math.round((count / item.target) * 100));

          return (
            <article
              key={item.id}
              className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                isDone
                  ? 'border-[#1F6A52]/35 bg-[#1F6A52]/[0.06] dark:border-[#7FD1B2]/35 dark:bg-[#7FD1B2]/[0.08]'
                  : 'border-[#1C2420]/10 bg-[#FCFBF8] dark:border-white/10 dark:bg-[#171D1A]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {isUrdu ? item.titleUr : item.titleEn}
                  </h4>
                  <p className="text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
                    {isUrdu ? item.sourceUr : item.sourceEn}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {count > 0 && (
                    <button
                      type="button"
                      onClick={() => handleResetItem(item.id)}
                      aria-label={tp.adhkar.resetItem}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleTap(item)}
                    className={`inline-flex min-h-[42px] min-w-[78px] items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold tabular-nums transition-transform active:scale-95 ${
                      isDone
                        ? 'bg-[#1F6A52] text-white dark:bg-[#7FD1B2] dark:text-[#111614]'
                        : 'bg-[#2E4A3E] text-[#F7F6F2] hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19]'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tp.adhkar.completed}</span>
                      </>
                    ) : (
                      <span>
                        {count} / {item.target}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleTap(item)}
                className="mt-3 block w-full text-start focus:outline-none"
              >
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl leading-[1.9] text-[#1C2420] dark:text-[#F4F2EC]"
                >
                  {item.arabic}
                </p>
                {!isUrdu && (
                  <p className="mt-1.5 text-xs italic text-[#5E6A63] dark:text-[#9CA7A1]">
                    {item.transliteration}
                  </p>
                )}
                <p
                  dir={isUrdu ? 'rtl' : 'ltr'}
                  className={`mt-1.5 text-sm leading-relaxed text-[#35403A] dark:text-[#CBD3CE] ${
                    isUrdu ? 'font-urdu text-base leading-[2]' : ''
                  }`}
                >
                  {isUrdu ? item.meaningUr : item.meaningEn}
                </p>
              </button>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1C2420]/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#1F6A52] transition-all duration-200 dark:bg-[#7FD1B2]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
