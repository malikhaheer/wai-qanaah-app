import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Lock,
  Pin,
  PinOff,
  Power,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CATEGORY_REGISTRY } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import { AppLanguage, JournalEntry } from '../types/journal';
import { formatEntryDate } from '../utils/formatDate';
import { TimeWindowInfo } from '../utils/widgetScheduler';
import { VoiceNotePlayer } from './VoiceNotePlayer';

interface ReflectionWidgetProps {
  language: AppLanguage;
  widgetEnabled: boolean;
  entry: JournalEntry | null;
  windowInfo: TimeWindowInfo;
  countdownFormatted: string;
  progressPercent: number;
  rotationHours: number;
  isPinned: boolean;
  manualOffset: number;
  eligibleCount: number;
  onToggleWidgetEnabled: () => void;
  onStepPrevious: () => void;
  onStepNext: () => void;
  onResetToCurrentWindow: () => void;
  onTogglePin: (entryId: string) => void;
  onOpenEntry: (entry: JournalEntry) => void;
  onWriteFirstEntry: () => void;
}

const fadeVariants = {
  enter: {
    opacity: 0,
  },
  center: {
    opacity: 1,
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.28,
      ease: [0.4, 0, 1, 1] as const,
    },
  },
};

export const ReflectionWidget: React.FC<ReflectionWidgetProps> = ({
  language,
  widgetEnabled,
  entry,
  windowInfo,
  countdownFormatted,
  progressPercent,
  rotationHours,
  isPinned,
  manualOffset,
  eligibleCount,
  onToggleWidgetEnabled,
  onStepPrevious,
  onStepNext,
  onResetToCurrentWindow,
  onTogglePin,
  onOpenEntry,
  onWriteFirstEntry,
}) => {
  const [copied, setCopied] = useState(false);
  const t = getTranslations(language);
  const isUrdu = language === 'ur';
  const localizedWindow = t.windows[windowInfo.label] ?? windowInfo.label;

  const headerTransitionKey = `${entry?.id ?? 'empty'}-${windowInfo.globalSlotIndex}-${manualOffset}-${language}`;
  const contentTransitionKey = isPinned && entry
    ? `pinned-${entry.id}-${language}`
    : headerTransitionKey;

  const handleCopy = async () => {
    if (!entry) return;
    const cat = CATEGORY_REGISTRY[entry.category];
    const catTr = t.categories[entry.category];
    const lines = [
      `${t.appName} · وَعْيٌ وَقَنَاعَةٌ`,
      `${catTr.label} (${cat.arabicLabel})`,
      '',
      entry.title || '',
      entry.surahReference ? entry.surahReference : '',
      entry.body,
      entry.lessonLearned ? `${t.widget.whatTaughtMe}: ${entry.lessonLearned}` : '',
      entry.strengthGained ? `${t.widget.howStronger}: ${entry.strengthGained}` : '',
      entry.duaText ? `${t.widget.duaShared}: ${entry.duaText}` : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (!widgetEnabled) {
    return (
      <section
        aria-label="Daily rotating reflection widget"
        className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 sm:p-8 dark:border-white/10 dark:bg-[#171D1A]"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9] [text-wrap:balance]">
              {t.widget.pausedTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
              {t.widget.pausedDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleWidgetEnabled}
            className="inline-flex min-h-[44px] shrink-0 self-start items-center gap-2 rounded-xl bg-[#2E4A3E] px-5 py-2.5 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#233930] sm:self-auto dark:bg-[#C6B08E] dark:text-[#161C19] dark:hover:bg-[#D5C2A3] whitespace-nowrap"
          >
            <Power className="h-4 w-4" aria-hidden="true" />
            <span>{t.actions.turnWidgetOn}</span>
          </button>
        </div>
      </section>
    );
  }

  if (!entry) {
    return (
      <section
        aria-label="Daily rotating reflection widget"
        className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 sm:p-8 dark:border-white/10 dark:bg-[#171D1A]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E6A63] dark:text-[#9AA69F]">
          <span>
            {localizedWindow} ·{' '}
            <span dir="ltr">{windowInfo.rangeLabel}</span>
          </span>
          <span className="tabular-nums">
            {t.widget.rotatesEvery} {rotationHours}h · {t.widget.nextIn}{' '}
            <span dir="ltr">{countdownFormatted}</span>
          </span>
        </div>

        <div className="mt-6 max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9] [text-wrap:balance]">
            {t.widget.emptyTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
            {t.widget.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onWriteFirstEntry}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#2E4A3E] px-5 py-2.5 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19] dark:hover:bg-[#D5C2A3]"
          >
            {t.actions.writeFirstReflection}
          </button>
        </div>
      </section>
    );
  }

  const category = CATEGORY_REGISTRY[entry.category];
  const categoryText = t.categories[entry.category];

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Daily rotating reflection widget"
        className="relative overflow-hidden rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] shadow-[0_12px_40px_-24px_rgba(28,36,32,0.18)] dark:border-white/10 dark:bg-[#171D1A] dark:shadow-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-br from-[#1F6A52]/16 via-[#C4882E]/10 to-[#2D5D88]/8 dark:from-[#7FD1B2]/12 dark:via-[#E7BE74]/8 dark:to-[#8DC0EC]/6"
        />

        <div className="relative p-6 sm:p-8 lg:p-10">
          {/* Top Metadata Line */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={headerTransitionKey}
                variants={fadeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] will-change-[opacity]"
              >
                <span className={`font-semibold ${category.accentTextClass}`}>
                  {categoryText.label}
                </span>
                <span aria-hidden="true" className="text-[#8A948E]">
                  ·
                </span>
                <span
                  dir="rtl"
                  lang="ar"
                  className={`font-arabic text-base leading-none ${category.accentTextClass}`}
                >
                  {category.arabicLabel}
                </span>
                <span aria-hidden="true" className="text-[#8A948E]">
                  ·
                </span>
                <span className="text-[#5E6A63] dark:text-[#9CA7A1]">
                  {localizedWindow}{' '}
                  <span dir="ltr">({windowInfo.rangeLabel})</span>
                </span>
                {entry.isPrivate && (
                  <>
                    <span aria-hidden="true" className="text-[#8A948E]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#5A4E82] dark:text-[#BEB0E8]">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>{t.privacy.label}</span>
                    </span>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-3 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              <span>
                {isPinned
                  ? t.widget.pinnedForNow
                  : manualOffset !== 0
                    ? t.widget.browsingArchive
                    : (
                      <>
                        {t.widget.nextChangeIn}{' '}
                        <span dir="ltr" className="tabular-nums">
                          {countdownFormatted}
                        </span>
                      </>
                    )}
              </span>
            </div>
          </div>

          {/* Quiet progress hairline */}
          <div
            aria-hidden="true"
            className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-[#1C2420]/8 dark:bg-white/10"
          >
            <div
              className="h-full bg-gradient-to-r from-[#1F6A52] via-[#1E6E68] to-[#B37D2E] transition-transform duration-300 dark:from-[#7FD1B2] dark:via-[#7AD4CC] dark:to-[#E7BE74]"
              style={{ width: `${Math.max(4, progressPercent)}%` }}
            />
          </div>

          {/* Animated Active Reflection Content */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={contentTransitionKey}
              variants={fadeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="will-change-[opacity]"
            >
              <div className="mt-7 max-w-3xl">
                {(entry.surahReference || entry.memoryContext || entry.isStarter) && (
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#6B7670] dark:text-[#9AA69F]">
                    {entry.surahReference && <span>{entry.surahReference}</span>}
                    {entry.memoryContext && <span>{entry.memoryContext}</span>}
                    {entry.isStarter && (
                      <>
                        {(entry.surahReference || entry.memoryContext) && (
                          <span aria-hidden="true">·</span>
                        )}
                        <span>{t.widget.sampleReflection}</span>
                      </>
                    )}
                  </div>
                )}

                {entry.title && (
                  <h2 className="font-display wq-read-hero-title font-semibold leading-[1.2] tracking-tight text-[#1C2420] dark:text-[#F4F2EC] [text-wrap:balance]">
                    {entry.title}
                  </h2>
                )}

                {entry.body && (
                  <p className="mt-4 wq-read-body leading-[1.75] text-[#35403A] dark:text-[#CBD3CE]">
                    {entry.body}
                  </p>
                )}

                {entry.voiceNotes && entry.voiceNotes.length > 0 && (
                  <div className="mt-4 max-w-xl">
                    <VoiceNotePlayer
                      language={language}
                      voiceNotes={entry.voiceNotes}
                      compact
                    />
                  </div>
                )}
              </div>

              {(entry.lessonLearned ||
                entry.strengthGained ||
                entry.problemFaced ||
                entry.duaText ||
                entry.pureIntentionNote) && (
                <div className="mt-7 grid gap-5 border-t border-[#1C2420]/10 pt-6 sm:grid-cols-2 dark:border-white/10">
                  {entry.lessonLearned && (
                    <div>
                      <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9AA69F]">
                        {t.widget.whatTaughtMe}
                      </p>
                      <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                        {entry.lessonLearned}
                      </p>
                    </div>
                  )}

                  {entry.strengthGained && (
                    <div>
                      <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9AA69F]">
                        {t.widget.howStronger}
                      </p>
                      <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                        {entry.strengthGained}
                      </p>
                    </div>
                  )}

                  {entry.problemFaced && (
                    <div>
                      <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9AA69F]">
                        {t.widget.weightCarried}
                      </p>
                      <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                        {entry.problemFaced}
                      </p>
                    </div>
                  )}

                  {entry.duaText && (
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9AA69F]">
                        {t.widget.duaShared}
                      </p>
                      <p className="mt-1.5 font-display wq-read-dua italic leading-relaxed text-[#2E4A3E] dark:text-[#D5BE9C]">
                        {entry.duaText}
                      </p>
                    </div>
                  )}

                  {entry.pureIntentionNote && (
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9AA69F]">
                        {t.widget.purelyForAllah}
                      </p>
                      <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                        {entry.pureIntentionNote}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Quiet Control Footer */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#1C2420]/10 pt-5 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-xs text-[#647069] dark:text-[#9AA69F]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={contentTransitionKey}
                  variants={fadeVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="will-change-[opacity]"
                >
                  {t.widget.savedPrefix} {formatEntryDate(entry.createdAt, language)}
                </motion.span>
              </AnimatePresence>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {eligibleCount} {t.widget.inRotation}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {manualOffset !== 0 && (
                <button
                  type="button"
                  onClick={onResetToCurrentWindow}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#EBEAE4] dark:hover:bg-white/5 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.actions.currentSlot}</span>
                </button>
              )}

              <div className="inline-flex items-center rounded-xl border border-[#1C2420]/12 dark:border-white/12">
                <button
                  type="button"
                  onClick={onStepPrevious}
                  aria-label="Previous reflection"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-s-xl text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:text-[#EBEAE4] dark:hover:bg-white/5"
                >
                  <ChevronLeft className={`h-4 w-4 ${isUrdu ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <span
                  aria-hidden="true"
                  className="h-5 w-px bg-[#1C2420]/10 dark:bg-white/10"
                />
                <button
                  type="button"
                  onClick={onStepNext}
                  aria-label="Next reflection"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-e-xl text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:text-[#EBEAE4] dark:hover:bg-white/5"
                >
                  <ChevronRight className={`h-4 w-4 ${isUrdu ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onTogglePin(entry.id)}
                aria-label={isPinned ? t.actions.unpin : t.actions.pin}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  isPinned
                    ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#2E4A3E] dark:border-[#C6B08E] dark:bg-[#C6B08E]/15 dark:text-[#E5D4B8]'
                    : 'border-[#1C2420]/12 text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#CBD3CE] dark:hover:bg-white/5'
                }`}
              >
                {isPinned ? (
                  <>
                    <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.actions.unpin}</span>
                  </>
                ) : (
                  <>
                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.actions.pin}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#35403A] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#CBD3CE] dark:hover:bg-white/5 whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.actions.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.actions.copy}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenEntry(entry)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#EBEAE4] dark:hover:bg-white/5 whitespace-nowrap"
              >
                <span>{t.actions.open}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onToggleWidgetEnabled}
                aria-label={t.actions.turnWidgetOff}
                title={t.actions.turnWidgetOff}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#647069] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:border-white/12 dark:text-[#9AA69F] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9] whitespace-nowrap"
              >
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.actions.turnWidgetOff}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
};
