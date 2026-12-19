import React, { useMemo } from 'react';
import { AppLanguage, JournalEntry } from '../types/journal';
import { getTrialPackTranslations } from './trialPackTranslations';
import { HEART_STATE_OPTIONS, HeartStateId } from './trialPackTypes';

interface JournalInsightsStripProps {
  language: AppLanguage;
  entries: JournalEntry[];
  selectedState: HeartStateId | 'all';
  selectedTag: string;
  onSelectState: (state: HeartStateId | 'all') => void;
  onSelectTag: (tag: string) => void;
}

export const JournalInsightsStrip: React.FC<JournalInsightsStripProps> = ({
  language,
  entries,
  selectedState,
  selectedTag,
  onSelectState,
  onSelectTag,
}) => {
  const tp = getTrialPackTranslations(language);
  const isUrdu = language === 'ur';

  const { topStates, topTags } = useMemo(() => {
    const stateCounts = new Map<HeartStateId, number>();
    const tagCounts = new Map<string, number>();

    for (const entry of entries) {
      if (entry.heartState) {
        stateCounts.set(entry.heartState, (stateCounts.get(entry.heartState) ?? 0) + 1);
      }
      for (const tag of entry.tags ?? []) {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
      }
    }

    const sortedStates = Array.from(stateCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const sortedTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return { topStates: sortedStates, topTags: sortedTags };
  }, [entries]);

  if (topStates.length === 0 && topTags.length === 0) return null;

  return (
    <div className="space-y-2.5 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-3.5 dark:border-white/10 dark:bg-[#171D1A]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {tp.tags.insightsHeading}
          </span>
        </div>
        {(selectedState !== 'all' || selectedTag) && (
          <button
            type="button"
            onClick={() => {
              onSelectState('all');
              onSelectTag('');
            }}
            className="text-[11px] font-semibold text-[#1F6A52] hover:underline dark:text-[#7FD1B2]"
          >
            {tp.tags.clearTagFilters}
          </button>
        )}
      </div>

      {topStates.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {topStates.map(([stateId, count]) => {
            const meta = HEART_STATE_OPTIONS.find((s) => s.id === stateId);
            if (!meta) return null;
            const active = selectedState === stateId;
            return (
              <button
                key={stateId}
                type="button"
                onClick={() => onSelectState(active ? 'all' : stateId)}
                className={`inline-flex min-h-[30px] items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                  active
                    ? meta.chipActiveClass
                    : 'border-[#1C2420]/10 text-[#4F5A54] hover:bg-[#1C2420]/5 dark:border-white/10 dark:text-[#AAB5AE]'
                }`}
              >
                <span>{isUrdu ? meta.labelUr : meta.labelEn}</span>
                <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {topTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {topTags.map(([tag, count]) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(active ? '' : tag)}
                className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#1F6A52] bg-[#1F6A52]/14 text-[#1F6A52] dark:border-[#7FD1B2] dark:bg-[#7FD1B2]/16 dark:text-[#7FD1B2]'
                    : 'border-[#1C2420]/10 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/10 dark:text-[#9CA7A1]'
                }`}
              >
                <span>#{tag}</span>
                <span className="tabular-nums opacity-65">{count}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
