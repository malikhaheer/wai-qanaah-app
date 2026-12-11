import React, { useMemo, useState } from 'react';
import { Heart, PenLine, Search } from 'lucide-react';
import { CATEGORY_LIST, CATEGORY_REGISTRY } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import { AppLanguage, EntryCategory, JournalEntry } from '../types/journal';
import { formatEntryDate } from '../utils/formatDate';

interface JournalViewProps {
  language: AppLanguage;
  entries: JournalEntry[];
  activeFilter?: EntryCategory | 'all' | 'favorites';
  onChangeFilter?: (filter: EntryCategory | 'all' | 'favorites') => void;
  onOpenEntry: (entry: JournalEntry) => void;
  onOpenComposerWithCategory: (category: EntryCategory) => void;
  onClearStarters: () => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  language,
  entries,
  activeFilter,
  onChangeFilter,
  onOpenEntry,
  onOpenComposerWithCategory,
  onClearStarters,
}) => {
  const [internalFilter, setInternalFilter] = useState<
    EntryCategory | 'all' | 'favorites'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filter = activeFilter ?? internalFilter;
  const setFilter = (next: EntryCategory | 'all' | 'favorites') => {
    setInternalFilter(next);
    onChangeFilter?.(next);
  };

  const t = getTranslations(language);
  const hasStarterEntries = useMemo(() => entries.some((e) => e.isStarter), [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter === 'favorites' && !entry.isFavorite) return false;
      if (filter !== 'all' && filter !== 'favorites' && entry.category !== filter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        entry.title,
        entry.body,
        entry.surahReference,
        entry.lessonLearned,
        entry.strengthGained,
        entry.problemFaced,
        entry.duaText,
        entry.pureIntentionNote,
        entry.memoryContext,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [entries, filter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C2420] dark:text-[#F2F0E9]">
            {t.journal.heading}
          </h1>
          <p className="mt-1 text-sm text-[#5E6A63] dark:text-[#9CA7A1]">
            <span className="tabular-nums">{entries.length}</span> {t.journal.subheading}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F7B74]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.journal.searchPlaceholder}
            aria-label={t.journal.searchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-[#1C2420]/12 bg-[#FCFBF8] ps-10 pe-4 text-sm text-[#1C2420] placeholder:text-[#8A948E] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/15 dark:border-white/12 dark:bg-[#171D1A] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            filter === 'all'
              ? 'bg-[#2E4A3E] text-[#F7F6F2] dark:bg-[#C6B08E] dark:text-[#161C19]'
              : 'bg-[#1C2420]/[0.04] text-[#4F5A54] hover:bg-[#1C2420]/[0.08] dark:bg-white/[0.05] dark:text-[#A5B1AA] dark:hover:bg-white/[0.09]'
          }`}
        >
          {t.journal.all} ({entries.length})
        </button>

        <button
          type="button"
          onClick={() => setFilter('favorites')}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            filter === 'favorites'
              ? 'bg-[#2E4A3E] text-[#F7F6F2] dark:bg-[#C6B08E] dark:text-[#161C19]'
              : 'bg-[#1C2420]/[0.04] text-[#4F5A54] hover:bg-[#1C2420]/[0.08] dark:bg-white/[0.05] dark:text-[#A5B1AA] dark:hover:bg-white/[0.09]'
          }`}
        >
          <Heart className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.journal.favorites}</span>
        </button>

        {CATEGORY_LIST.map((cat) => {
          const count = entries.filter((e) => e.category === cat.id).length;
          const isSelected = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isSelected
                  ? 'bg-[#2E4A3E] text-[#F7F6F2] dark:bg-[#C6B08E] dark:text-[#161C19]'
                  : 'bg-[#1C2420]/[0.04] text-[#4F5A54] hover:bg-[#1C2420]/[0.08] dark:bg-white/[0.05] dark:text-[#A5B1AA] dark:hover:bg-white/[0.09]'
              }`}
            >
              {t.categories[cat.id].shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {hasStarterEntries && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] px-4 py-3 text-xs text-[#5E6A63] dark:border-white/10 dark:bg-[#171D1A] dark:text-[#9CA7A1]">
          <span>{t.journal.sampleBanner}</span>
          <button
            type="button"
            onClick={onClearStarters}
            className="font-semibold text-[#2E4A3E] underline-offset-4 hover:underline dark:text-[#D5BE9C] whitespace-nowrap"
          >
            {t.actions.removeSampleEntries}
          </button>
        </div>
      )}

      {filteredEntries.length === 0 ? (
        <div className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-8 text-center dark:border-white/10 dark:bg-[#171D1A]">
          <p className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {t.journal.emptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5E6A63] dark:text-[#9CA7A1]">
            {t.journal.emptyDesc}
          </p>
          <button
            type="button"
            onClick={() =>
              onOpenComposerWithCategory(
                filter !== 'all' && filter !== 'favorites' ? filter : 'tadabbur'
              )
            }
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2E4A3E] px-4 py-2 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19]"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            <span>{t.actions.writeReflection}</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#1C2420]/10 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] dark:divide-white/10 dark:border-white/10 dark:bg-[#171D1A]">
          {filteredEntries.map((entry) => {
            const cat = CATEGORY_REGISTRY[entry.category];
            const catTr = t.categories[entry.category];
            const highlight =
              entry.lessonLearned ||
              entry.strengthGained ||
              entry.duaText ||
              entry.pureIntentionNote;

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onOpenEntry(entry)}
                className="block w-full px-5 py-5 text-start transition-colors hover:bg-[#1C2420]/[0.02] sm:px-6 dark:hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2E4A3E]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647069] dark:text-[#9AA69F]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`font-semibold ${cat.accentTextClass}`}>{catTr.label}</span>
                    <span aria-hidden="true">·</span>
                    <span dir="rtl" lang="ar" className={`font-arabic text-sm leading-none ${cat.accentTextClass}`}>
                      {cat.arabicLabel}
                    </span>
                    {entry.surahReference && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{entry.surahReference}</span>
                      </>
                    )}
                    {entry.isStarter && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t.journal.sampleTag}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {entry.isFavorite && (
                      <Heart
                        className="h-3.5 w-3.5 fill-current text-[#2E4A3E] dark:text-[#D5BE9C]"
                        aria-label={t.actions.favorited}
                      />
                    )}
                    <span>{formatEntryDate(entry.createdAt, language)}</span>
                  </div>
                </div>

                <h3 className="mt-2 font-display text-xl sm:text-2xl font-semibold leading-snug text-[#1C2420] dark:text-[#F2F0E9]">
                  {entry.title}
                </h3>

                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#47534C] dark:text-[#B3BEB7]">
                  {entry.body}
                </p>

                {highlight && (
                  <p className="mt-2.5 line-clamp-1 text-xs italic text-[#2E4A3E] dark:text-[#D5BE9C]">
                    {highlight}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
