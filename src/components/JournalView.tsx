import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  FileDown,
  Heart,
  Image as ImageIcon,
  Lock,
  LockOpen,
  Mic,
  PenLine,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_LIST, CATEGORY_REGISTRY } from '../config/categories';
import { getLetterPageById } from '../config/letterPages';
import { getTranslations } from '../i18n/translations';
import { JournalInsightsStrip } from '../trialPack/JournalInsightsStrip';
import { getTrialPackTranslations } from '../trialPack/trialPackTranslations';
import { HEART_STATE_OPTIONS, HeartStateId } from '../trialPack/trialPackTypes';
import { AppLanguage, EntryCategory, JournalEntry } from '../types/journal';
import { formatEntryDate } from '../utils/formatDate';
import { exportJournalToPdf } from '../utils/journalPdfExporter';

type DateRangeFilter = 'all' | 'today' | 'week' | 'month';
type SortOrder = 'newest' | 'oldest';

export type JournalFilter = EntryCategory | 'all' | 'favorites' | 'private';

interface JournalViewProps {
  language: AppLanguage;
  entries: JournalEntry[];
  isPrivacyUnlocked: boolean;
  hasPrivacyPin: boolean;
  activeFilter?: JournalFilter;
  onChangeFilter?: (filter: JournalFilter) => void;
  onRequestUnlock: () => void;
  onLockPrivate: () => void;
  onOpenEntry: (entry: JournalEntry) => void;
  onOpenComposerWithCategory: (category: EntryCategory, isPrivate?: boolean) => void;
  onClearStarters: () => void;
  // Trial Pack optional props
  trialPackEnabled?: boolean;
  showVoiceUpgrades?: boolean;
  showTagsAndHeart?: boolean;
}

export const JournalView: React.FC<JournalViewProps> = ({
  language,
  entries,
  isPrivacyUnlocked,
  hasPrivacyPin,
  activeFilter,
  onChangeFilter,
  onRequestUnlock,
  onLockPrivate,
  onOpenEntry,
  onOpenComposerWithCategory,
  onClearStarters,
  trialPackEnabled = false,
  showVoiceUpgrades = false,
  showTagsAndHeart = false,
}) => {
  const [internalFilter, setInternalFilter] = useState<JournalFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [widgetOnly, setWidgetOnly] = useState(false);
  const [voiceOnly, setVoiceOnly] = useState(false);
  const [selectedHeartState, setSelectedHeartState] = useState<HeartStateId | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfMessage, setPdfMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filter = activeFilter ?? internalFilter;
  const setFilter = (next: JournalFilter) => {
    setInternalFilter(next);
    onChangeFilter?.(next);
  };

  const t = getTranslations(language);
  const tp = getTrialPackTranslations(language);
  const privateEntries = useMemo(() => entries.filter((e) => e.isPrivate), [entries]);
  const visibleEntries = useMemo(
    () => (isPrivacyUnlocked ? entries : entries.filter((e) => !e.isPrivate)),
    [entries, isPrivacyUnlocked]
  );
  const hasStarterEntries = useMemo(
    () => visibleEntries.some((e) => e.isStarter),
    [visibleEntries]
  );

  const hasActiveFilters =
    filter !== 'all' ||
    searchQuery.trim().length > 0 ||
    dateRange !== 'all' ||
    widgetOnly ||
    voiceOnly ||
    selectedHeartState !== 'all' ||
    selectedTag.length > 0 ||
    sortOrder !== 'newest';

  const handleClearFilters = () => {
    setFilter('all');
    setSearchQuery('');
    setDateRange('all');
    setWidgetOnly(false);
    setVoiceOnly(false);
    setSelectedHeartState('all');
    setSelectedTag('');
    setSortOrder('newest');
  };

  const filteredEntries = useMemo(() => {
    if ((filter === 'private' || filter === 'letter_to_allah') && !isPrivacyUnlocked) {
      return [];
    }

    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const weekAgoMs = startOfToday - 6 * 86_400_000;
    const monthAgoMs = startOfToday - 29 * 86_400_000;

    const matched = visibleEntries.filter((entry) => {
      if (filter === 'favorites' && !entry.isFavorite) return false;
      if (filter === 'private' && !entry.isPrivate) return false;
      if (
        filter !== 'all' &&
        filter !== 'favorites' &&
        filter !== 'private' &&
        entry.category !== filter
      ) {
        return false;
      }
      if (widgetOnly && !entry.includeInWidget) {
        return false;
      }
      if (trialPackEnabled && showVoiceUpgrades && voiceOnly) {
        if (!entry.voiceNotes || entry.voiceNotes.length === 0) return false;
      }
      if (trialPackEnabled && showTagsAndHeart && selectedHeartState !== 'all') {
        if (entry.heartState !== selectedHeartState) return false;
      }
      if (trialPackEnabled && showTagsAndHeart && selectedTag) {
        if (!entry.tags?.includes(selectedTag)) return false;
      }

      if (dateRange !== 'all') {
        const createdMs = new Date(entry.createdAt).getTime();
        if (dateRange === 'today' && createdMs < startOfToday) return false;
        if (dateRange === 'week' && createdMs < weekAgoMs) return false;
        if (dateRange === 'month' && createdMs < monthAgoMs) return false;
      }

      if (!q) return true;
      const catTr = t.categories[entry.category];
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
        catTr?.label,
        catTr?.shortLabel,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...matched].sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
  }, [
    visibleEntries,
    filter,
    isPrivacyUnlocked,
    searchQuery,
    dateRange,
    widgetOnly,
    voiceOnly,
    selectedHeartState,
    selectedTag,
    trialPackEnabled,
    showVoiceUpgrades,
    showTagsAndHeart,
    sortOrder,
    t.categories,
  ]);

  const handleExportPdf = async () => {
    setPdfMessage(null);
    if (filteredEntries.length === 0) {
      setPdfMessage({ type: 'error', text: t.journal.pdfEmptyError });
      return;
    }

    setExportingPdf(true);
    try {
      const res = await exportJournalToPdf(filteredEntries, language);
      setPdfMessage({
        type: res === 'saved' ? 'success' : 'error',
        text:
          res === 'saved' ? t.journal.pdfSavedSuccess : t.journal.pdfCancelled,
      });
    } catch (err) {
      setPdfMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.journal.pdfExportError,
      });
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C2420] dark:text-[#F2F0E9]">
            {t.journal.heading}
          </h1>
          <p className="mt-1 text-sm text-[#5E6A63] dark:text-[#9CA7A1]">
            <span className="tabular-nums">{visibleEntries.length}</span> {t.journal.subheading}
            {!isPrivacyUnlocked && privateEntries.length > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <button
                  type="button"
                  onClick={onRequestUnlock}
                  className="inline-flex items-center gap-1 font-medium text-[#5A4E82] hover:underline underline-offset-4 dark:text-[#BEB0E8]"
                >
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span className="tabular-nums">
                    {privateEntries.length} {t.privacy.hiddenCountNote}
                  </span>
                </button>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F7B74]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.journal.searchPlaceholder}
              aria-label={t.journal.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-[#1C2420]/12 bg-[#FCFBF8] ps-10 pe-10 wq-write-field text-[#1C2420] placeholder:text-[#8A948E] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/15 dark:border-white/12 dark:bg-[#171D1A] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.journal.clearFilters}
                className="absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={exportingPdf || filteredEntries.length === 0}
            onClick={() => void handleExportPdf()}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1F6A52] px-4 py-2 text-xs sm:text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#185642] disabled:opacity-50 dark:bg-[#C6B08E] dark:text-[#161C19] dark:hover:bg-[#D5C2A3] whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>
              {exportingPdf ? t.journal.exportingPdf : t.journal.exportPdf}
            </span>
          </button>
        </div>
      </div>

      {pdfMessage && (
        <p
          role="status"
          className={`text-xs font-medium ${
            pdfMessage.type === 'success'
              ? 'text-[#1F6A52] dark:text-[#7FD1B2]'
              : 'text-[#8C3B32] dark:text-[#E89B93]'
          }`}
        >
          {pdfMessage.text}
        </p>
      )}

      {/* Primary Category Filter Strip */}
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
          {t.journal.all} ({visibleEntries.length})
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

        <button
          type="button"
          onClick={() => setFilter('private')}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            filter === 'private'
              ? 'bg-[#5A4E82] text-white dark:bg-[#BEB0E8] dark:text-[#161C19]'
              : 'bg-[#5A4E82]/[0.08] text-[#5A4E82] hover:bg-[#5A4E82]/[0.14] dark:bg-[#BEB0E8]/[0.12] dark:text-[#BEB0E8] dark:hover:bg-[#BEB0E8]/[0.18]'
          }`}
        >
          {isPrivacyUnlocked ? (
            <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {t.privacy.filterPrivate}
            {isPrivacyUnlocked || !hasPrivacyPin ? ` (${privateEntries.length})` : ''}
          </span>
        </button>

        {CATEGORY_LIST.map((cat) => {
          const isLetterCat = cat.id === 'letter_to_allah';
          const count = isLetterCat
            ? entries.filter((e) => e.category === 'letter_to_allah').length
            : visibleEntries.filter((e) => e.category === cat.id).length;
          const isSelected = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isSelected
                  ? isLetterCat
                    ? 'bg-[#5A4E82] text-white dark:bg-[#BEB0E8] dark:text-[#161C19]'
                    : 'bg-[#2E4A3E] text-[#F7F6F2] dark:bg-[#C6B08E] dark:text-[#161C19]'
                  : isLetterCat
                    ? 'bg-[#5A4E82]/[0.08] text-[#5A4E82] hover:bg-[#5A4E82]/[0.14] dark:bg-[#BEB0E8]/[0.12] dark:text-[#BEB0E8] dark:hover:bg-[#BEB0E8]/[0.18]'
                    : 'bg-[#1C2420]/[0.04] text-[#4F5A54] hover:bg-[#1C2420]/[0.08] dark:bg-white/[0.05] dark:text-[#A5B1AA] dark:hover:bg-white/[0.09]'
              }`}
            >
              {isLetterCat &&
                (isPrivacyUnlocked ? (
                  <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                ))}
              <span>
                {t.categories[cat.id].shortLabel}
                {!isLetterCat || isPrivacyUnlocked || !hasPrivacyPin ? ` (${count})` : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Date Range, Widget Inclusion & Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-y border-[#1C2420]/10 py-3 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: t.journal.dateAll },
              { id: 'today', label: t.journal.dateToday },
              { id: 'week', label: t.journal.dateWeek },
              { id: 'month', label: t.journal.dateMonth },
            ] as Array<{ id: DateRangeFilter; label: string }>
          ).map((item) => {
            const active = dateRange === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDateRange(item.id)}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#1F6A52] bg-[#1F6A52]/12 text-[#1F6A52] dark:border-[#7FD1B2] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]'
                    : 'border-[#1C2420]/10 text-[#5E6A63] hover:bg-[#1C2420]/[0.04] dark:border-white/10 dark:text-[#9CA7A1] dark:hover:bg-white/[0.04]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setWidgetOnly((v) => !v)}
            aria-pressed={widgetOnly}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              widgetOnly
                ? 'border-[#B37D2E] bg-[#B37D2E]/12 text-[#9A651D] dark:border-[#E7BE74] dark:bg-[#E7BE74]/15 dark:text-[#E7BE74]'
                : 'border-[#1C2420]/10 text-[#5E6A63] hover:bg-[#1C2420]/[0.04] dark:border-white/10 dark:text-[#9CA7A1] dark:hover:bg-white/[0.04]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.journal.widgetOnly}</span>
          </button>

          {trialPackEnabled && showVoiceUpgrades && (
            <button
              type="button"
              onClick={() => setVoiceOnly((v) => !v)}
              aria-pressed={voiceOnly}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                voiceOnly
                  ? 'border-[#1F6A52] bg-[#1F6A52]/12 text-[#1F6A52] dark:border-[#7FD1B2] dark:bg-[#7FD1B2]/16 dark:text-[#7FD1B2]'
                  : 'border-[#1C2420]/10 text-[#5E6A63] hover:bg-[#1C2420]/[0.04] dark:border-white/10 dark:text-[#9CA7A1] dark:hover:bg-white/[0.04]'
              }`}
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tp.voice.voiceNotesOnly}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
            }
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#1C2420]/10 px-3 py-1.5 text-xs font-medium text-[#35403A] transition-colors hover:bg-[#1C2420]/5 dark:border-white/10 dark:text-[#CBD3CE] whitespace-nowrap"
          >
            <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {sortOrder === 'newest' ? t.journal.sortNewest : t.journal.sortOldest}
            </span>
          </button>

          {isPrivacyUnlocked ? (
            <button
              type="button"
              onClick={onLockPrivate}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5A4E82]/30 bg-[#5A4E82]/[0.08] px-3 py-1.5 text-xs font-semibold text-[#5A4E82] transition-colors hover:bg-[#5A4E82]/14 dark:border-[#BEB0E8]/30 dark:bg-[#BEB0E8]/[0.12] dark:text-[#BEB0E8] whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.privacy.lockBtn}</span>
            </button>
          ) : (
            privateEntries.length > 0 && (
              <button
                type="button"
                onClick={onRequestUnlock}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5A4E82]/25 px-3 py-1.5 text-xs font-medium text-[#5A4E82] transition-colors hover:bg-[#5A4E82]/[0.08] dark:border-[#BEB0E8]/25 dark:text-[#BEB0E8] whitespace-nowrap"
              >
                <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.privacy.unlockBtn}</span>
              </button>
            )
          )}

          {hasActiveFilters && (
            <div className="flex items-center gap-2">
              <span className="tabular-nums">
                {t.journal.showingLabel} {filteredEntries.length} {t.journal.ofLabel}{' '}
                {visibleEntries.length}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-semibold text-[#1F6A52] underline-offset-4 hover:underline dark:text-[#7FD1B2] whitespace-nowrap"
              >
                {t.journal.clearFilters}
              </button>
            </div>
          )}
        </div>
      </div>

      {trialPackEnabled && showTagsAndHeart && (
        <JournalInsightsStrip
          language={language}
          entries={visibleEntries}
          selectedState={selectedHeartState}
          selectedTag={selectedTag}
          onSelectState={setSelectedHeartState}
          onSelectTag={setSelectedTag}
        />
      )}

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

      {(filter === 'private' || filter === 'letter_to_allah') && !isPrivacyUnlocked ? (
        <div className="rounded-3xl border border-[#5A4E82]/25 bg-[#5A4E82]/[0.05] p-8 text-center dark:border-[#BEB0E8]/25 dark:bg-[#BEB0E8]/[0.06]">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5A4E82]/12 text-[#5A4E82] dark:bg-[#BEB0E8]/15 dark:text-[#BEB0E8]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {t.privacy.lockedCardTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5E6A63] dark:text-[#9CA7A1]">
            {hasPrivacyPin
              ? t.privacy.lockedCardDescPin
              : t.privacy.lockedCardDescNoPin}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRequestUnlock}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5A4E82] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19]"
            >
              <LockOpen className="h-4 w-4" aria-hidden="true" />
              <span>{t.privacy.unlockBtn}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenComposerWithCategory(
                  filter === 'letter_to_allah' ? 'letter_to_allah' : 'tadabbur',
                  true
                )
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5A4E82]/30 px-4 py-2 text-sm font-medium text-[#5A4E82] transition-colors hover:bg-[#5A4E82]/10 dark:border-[#BEB0E8]/30 dark:text-[#BEB0E8]"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              <span>
                {filter === 'letter_to_allah'
                  ? t.actions.letterToAllah
                  : t.actions.writeReflection}
              </span>
            </button>
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-8 text-center dark:border-white/10 dark:bg-[#171D1A]">
          <p className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {filter === 'private' ? t.privacy.emptyPrivateTitle : t.journal.emptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5E6A63] dark:text-[#9CA7A1]">
            {filter === 'private' ? t.privacy.emptyPrivateDesc : t.journal.emptyDesc}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters && filter !== 'private' && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1C2420]/15 px-4 py-2 text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#EBEAE4]"
              >
                <span>{t.journal.clearFilters}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onOpenComposerWithCategory(
                  filter !== 'all' && filter !== 'favorites' && filter !== 'private'
                    ? filter
                    : 'tadabbur',
                  filter === 'private'
                )
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2E4A3E] px-4 py-2 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19]"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              <span>{t.actions.writeReflection}</span>
            </button>
          </div>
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
                    {entry.isPrivate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#5A4E82] dark:text-[#BEB0E8]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>{t.privacy.label}</span>
                        </span>
                      </>
                    )}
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
                    {entry.voiceNotes && entry.voiceNotes.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#1F6A52]/10 px-2 py-0.5 text-[11px] font-medium text-[#1F6A52] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]">
                        <Mic className="h-3 w-3" aria-hidden="true" />
                        <span className="tabular-nums">{entry.voiceNotes.length}</span>
                      </span>
                    )}
                    {trialPackEnabled && entry.photos && entry.photos.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#B37D2E]/12 px-2 py-0.5 text-[11px] font-medium text-[#9A651D] dark:bg-[#E7BE74]/14 dark:text-[#E7BE74]">
                        <ImageIcon className="h-3 w-3" aria-hidden="true" />
                        <span className="tabular-nums">{entry.photos.length}</span>
                      </span>
                    )}
                    {entry.isFavorite && (
                      <Heart
                        className="h-3.5 w-3.5 fill-current text-[#2E4A3E] dark:text-[#D5BE9C]"
                        aria-label={t.actions.favorited}
                      />
                    )}
                    <span>{formatEntryDate(entry.createdAt, language)}</span>
                  </div>
                </div>

                {entry.category === 'letter_to_allah' ? (
                  <div className="mt-2.5 flex items-start gap-3">
                    <div className="h-14 w-10 shrink-0 overflow-hidden rounded-md shadow-xs ring-1 ring-black/10 dark:ring-white/10">
                      <img
                        src={getLetterPageById(entry.letterPageId).imageSrc}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p
                      dir="auto"
                      className="line-clamp-3 flex-1 font-display wq-read-sub leading-relaxed text-[#2F3A34] dark:text-[#D2DAD5]"
                    >
                      {entry.body}
                    </p>
                  </div>
                ) : (
                  <>
                    {entry.title && (
                      <h3 className="mt-2 font-display wq-read-title font-semibold leading-snug text-[#1C2420] dark:text-[#F2F0E9]">
                        {entry.title}
                      </h3>
                    )}

                    {entry.body && (
                      <p className="mt-1.5 line-clamp-2 wq-read-sub leading-relaxed text-[#47534C] dark:text-[#B3BEB7]">
                        {entry.body}
                      </p>
                    )}
                  </>
                )}

                {highlight && (
                  <p className="mt-2.5 line-clamp-1 text-xs italic text-[#2E4A3E] dark:text-[#D5BE9C]">
                    {highlight}
                  </p>
                )}

                {trialPackEnabled && showTagsAndHeart && (entry.heartState || (entry.tags && entry.tags.length > 0)) && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {entry.heartState && (() => {
                      const meta = HEART_STATE_OPTIONS.find((s) => s.id === entry.heartState);
                      return meta ? (
                        <span className={`text-[10px] font-semibold ${meta.accentClass}`}>
                          {language === 'ur' ? meta.labelUr : meta.labelEn}
                        </span>
                      ) : null;
                    })()}
                    {(entry.tags ?? []).slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#1C2420]/[0.05] px-1.5 py-0.5 text-[10px] text-[#5E6A63] dark:bg-white/[0.06] dark:text-[#9CA7A1]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

