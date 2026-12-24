import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Heart, Lock, Pencil, Share2, Trash2, X } from 'lucide-react';
import { CATEGORY_REGISTRY } from '../config/categories';
import { getLetterPageById } from '../config/letterPages';
import { getTranslations } from '../i18n/translations';
import { PhotoAttachmentsSection } from '../trialPack/PhotoAttachmentsSection';
import { getTrialPackTranslations } from '../trialPack/trialPackTranslations';
import { HEART_STATE_OPTIONS } from '../trialPack/trialPackTypes';
import { AppLanguage, JournalEntry } from '../types/journal';
import { formatEntryDateTime } from '../utils/formatDate';
import { LetterStationerySheet } from './LetterStationerySheet';
import { VoiceNotePlayer } from './VoiceNotePlayer';

interface EntryDetailModalProps {
  language: AppLanguage;
  entry: JournalEntry | null;
  showPrivateOnWidget?: boolean;
  onClose: () => void;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleWidgetInclusion: (id: string) => void;
  onTogglePrivacy: (id: string) => void;
  // Trial Pack optional props
  trialPackEnabled?: boolean;
  showPhotos?: boolean;
  showQuoteCard?: boolean;
  showVoiceUpgrades?: boolean;
  voiceNotesLocked?: boolean;
  onOpenQuoteCard?: (entry: JournalEntry) => void;
  onRenameVoiceNote?: (entryId: string, noteId: string, newLabel: string) => void;
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  language,
  entry,
  showPrivateOnWidget = true,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
  onToggleWidgetInclusion,
  onTogglePrivacy,
  trialPackEnabled = false,
  showPhotos = false,
  showQuoteCard = false,
  showVoiceUpgrades = false,
  voiceNotesLocked = false,
  onOpenQuoteCard,
  onRenameVoiceNote,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (!entry) return null;

  const t = getTranslations(language);
  const tp = getTrialPackTranslations(language);
  const category = CATEGORY_REGISTRY[entry.category];
  const catTr = t.categories[entry.category];
  const heartMeta = entry.heartState
    ? HEART_STATE_OPTIONS.find((s) => s.id === entry.heartState)
    : undefined;

  if (entry.category === 'letter_to_allah') {
    const page = getLetterPageById(entry.letterPageId);
    const isUrdu = language === 'ur';
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={catTr.label}
        className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-[#F1ECE3] dark:bg-[#101513]"
      >
        {/* Minimal Full-Page Header */}
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#1C2420]/10 bg-[#FCFBF8]/95 px-2.5 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-md sm:px-5 dark:border-white/10 dark:bg-[#151B18]/95">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(false);
                onClose();
              }}
              aria-label={t.actions.close}
              className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#4E5A53] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:text-[#A8B3AC] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9]"
            >
              <ArrowLeft className={`h-5 w-5 ${isUrdu ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#5A4E82] dark:text-[#BEB0E8]" aria-hidden="true" />
                <span className={`truncate font-display text-lg font-semibold ${category.accentTextClass}`}>
                  {catTr.label}
                </span>
                <span
                  dir="rtl"
                  lang="ar"
                  className={`hidden sm:inline shrink-0 font-arabic text-base ${category.accentTextClass}`}
                >
                  {category.arabicLabel}
                </span>
              </div>
              <p className="truncate text-[11px] text-[#6B7670] dark:text-[#9AA69F]">
                {formatEntryDateTime(entry.createdAt, language)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!confirmingDelete ? (
              <>
                <button
                  type="button"
                  onClick={() => onToggleWidgetInclusion(entry.id)}
                  aria-pressed={entry.includeInWidget}
                  title={
                    entry.includeInWidget
                      ? isUrdu
                        ? 'وِجٹ پر دکھایا جا رہا ہے'
                        : 'Shown on widget'
                      : isUrdu
                        ? 'وِجٹ سے پوشیدہ'
                        : 'Hidden from widget'
                  }
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    entry.includeInWidget
                      ? 'border-[#1F6A52]/35 bg-[#1F6A52]/12 text-[#1F6A52] hover:bg-[#1F6A52]/18 dark:border-[#7FD1B2]/35 dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]'
                      : 'border-[#1C2420]/12 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#A5B1AA] dark:hover:bg-white/5'
                  }`}
                >
                  {entry.includeInWidget ? (
                    <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {entry.includeInWidget
                      ? isUrdu
                        ? 'وِجٹ پر'
                        : 'On widget'
                      : isUrdu
                        ? 'وِجٹ سے چھپا'
                        : 'Widget off'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingDelete(false);
                    onEdit(entry);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#EBEAE4] dark:hover:bg-white/5 whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.actions.edit}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  aria-label={t.actions.delete}
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#8C3B32] transition-colors hover:bg-[#8C3B32]/10 dark:text-[#E59C94] dark:hover:bg-[#E59C94]/10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="min-h-[36px] rounded-xl px-2.5 py-1 text-xs font-medium text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1]"
                >
                  {t.actions.keep}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(entry.id);
                    setConfirmingDelete(false);
                    onClose();
                  }}
                  className="min-h-[36px] rounded-xl bg-[#8C3B32] px-3 py-1 text-xs font-medium text-white hover:bg-[#752F28]"
                >
                  {t.actions.confirmDelete}
                </button>
              </>
            )}
          </div>
        </header>

        {entry.includeInWidget && !showPrivateOnWidget && (
          <p className="shrink-0 border-b border-[#5A4E82]/15 bg-[#5A4E82]/[0.08] px-4 py-2 text-center text-xs text-[#4F456F] dark:border-[#BEB0E8]/20 dark:bg-[#BEB0E8]/[0.1] dark:text-[#D5CBEF]">
            {t.privacy.masterHiddenFromWidgetHint}
          </p>
        )}

        {/* Full-Page Stationery Letter */}
        <div className="flex-1 overflow-y-auto px-0 pb-[max(2rem,env(safe-area-inset-bottom))] pt-0 sm:px-6 sm:py-6">
          <LetterStationerySheet
            page={page}
            value={entry.body}
            editable={false}
            fullPage
            ariaLabel={catTr.label}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-entry-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#111614]/55 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#1C2420]/10 bg-[#FCFBF8] shadow-2xl sm:rounded-3xl dark:border-white/10 dark:bg-[#161C19]">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#1C2420]/15 sm:hidden dark:bg-white/15" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#1C2420]/10 px-5 py-4 sm:px-6 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px]">
            <span className={`font-semibold ${category.accentTextClass}`}>
              {catTr.label}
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
            {entry.isPrivate && (
              <>
                <span aria-hidden="true" className="text-[#8A948E]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#5A4E82] dark:text-[#BEB0E8]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.privacy.label}</span>
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setConfirmingDelete(false);
              onClose();
            }}
            aria-label={t.actions.close}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:text-[#9CA7A1] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-6">
          <div>
            {(entry.surahReference || entry.memoryContext) && (
              <p className="mb-1.5 text-xs text-[#647069] dark:text-[#9CA7A1]">
                {entry.surahReference ?? entry.memoryContext}
              </p>
            )}
            <h2
              id="detail-entry-title"
              className="font-display wq-read-hero-title font-semibold leading-snug text-[#1C2420] dark:text-[#F2F0E9] [text-wrap:balance]"
            >
              {entry.title}
            </h2>
            <p className="mt-1.5 text-xs text-[#6B7670] dark:text-[#9AA69F]">
              {t.detail.writtenPrefix} {formatEntryDateTime(entry.createdAt, language)}
              {entry.isStarter ? ` · ${t.widget.sampleReflection}` : ''}
            </p>
          </div>

          {entry.body && (
            <p className="whitespace-pre-line wq-read-body leading-[1.8] text-[#2F3A34] dark:text-[#D2DAD5]">
              {entry.body}
            </p>
          )}

          {trialPackEnabled && (heartMeta || (entry.tags && entry.tags.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {heartMeta && (
                <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${heartMeta.chipActiveClass}`}>
                  <span dir="rtl" lang="ar" className="font-arabic text-sm leading-none">
                    {heartMeta.arabic}
                  </span>
                  <span>{language === 'ur' ? heartMeta.labelUr : heartMeta.labelEn}</span>
                </span>
              )}
              {(entry.tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#1F6A52]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#1F6A52] dark:bg-[#7FD1B2]/14 dark:text-[#7FD1B2]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {entry.voiceNotes && entry.voiceNotes.length > 0 && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <p className="mb-2 text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.voice.voiceNotesHeading}
              </p>
              <VoiceNotePlayer
                language={language}
                voiceNotes={entry.voiceNotes}
                enableTrialUpgrades={trialPackEnabled && showVoiceUpgrades}
                isLocked={voiceNotesLocked}
                onRenameNote={
                  onRenameVoiceNote
                    ? (noteId, newLabel) => onRenameVoiceNote(entry.id, noteId, newLabel)
                    : undefined
                }
              />
            </div>
          )}

          {trialPackEnabled && showPhotos && entry.photos && entry.photos.length > 0 && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <PhotoAttachmentsSection language={language} photos={entry.photos} />
            </div>
          )}

          {entry.problemFaced && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.detail.problemHeading}
              </p>
              <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                {entry.problemFaced}
              </p>
            </div>
          )}

          {entry.lessonLearned && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.detail.lessonHeading}
              </p>
              <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                {entry.lessonLearned}
              </p>
            </div>
          )}

          {entry.strengthGained && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.detail.strengthHeading}
              </p>
              <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                {entry.strengthGained}
              </p>
            </div>
          )}

          {entry.duaText && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.detail.duaHeading}
              </p>
              <p className="mt-1.5 whitespace-pre-line font-display wq-read-dua italic leading-relaxed text-[#2E4A3E] dark:text-[#D5BE9C]">
                {entry.duaText}
              </p>
            </div>
          )}

          {entry.pureIntentionNote && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <p className="text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.detail.intentionHeading}
              </p>
              <p className="mt-1.5 wq-read-sub leading-relaxed text-[#1C2420] dark:text-[#EBEAE4]">
                {entry.pureIntentionNote}
              </p>
            </div>
          )}

          <div className="space-y-2.5 border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium text-[#35403A] dark:text-[#CBD3CE]">
                <input
                  type="checkbox"
                  checked={Boolean(entry.isPrivate)}
                  onChange={() => onTogglePrivacy(entry.id)}
                  className="h-4 w-4 rounded border-[#1C2420]/25 accent-[#5A4E82] dark:accent-[#BEB0E8]"
                />
                <Lock className="h-3.5 w-3.5 text-[#5A4E82] dark:text-[#BEB0E8]" aria-hidden="true" />
                <span>{t.privacy.markPrivate}</span>
              </label>

              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[#35403A] dark:text-[#CBD3CE]">
                <input
                  type="checkbox"
                  checked={entry.includeInWidget}
                  onChange={() => onToggleWidgetInclusion(entry.id)}
                  className="h-4 w-4 rounded border-[#1C2420]/25 accent-[#2E4A3E] dark:accent-[#C6B08E]"
                />
                <span>{t.detail.showInWidget}</span>
              </label>
            </div>

            {entry.isPrivate && (
              <p className="rounded-xl bg-[#5A4E82]/[0.07] px-3.5 py-2 text-xs leading-relaxed text-[#4F456F] dark:bg-[#BEB0E8]/[0.1] dark:text-[#D5CBEF]">
                {entry.includeInWidget
                  ? showPrivateOnWidget
                    ? t.privacy.markPrivateHintOnWidget
                    : t.privacy.masterHiddenFromWidgetHint
                  : t.privacy.markPrivateHintHidden}
              </p>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1C2420]/10 bg-[#FCFBF8] px-5 py-4 sm:px-6 dark:border-white/10 dark:bg-[#161C19]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(entry.id)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                entry.isFavorite
                  ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#2E4A3E] dark:border-[#C6B08E] dark:bg-[#C6B08E]/15 dark:text-[#E5D4B8]'
                  : 'border-[#1C2420]/12 text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#CBD3CE] dark:hover:bg-white/5'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${entry.isFavorite ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{entry.isFavorite ? t.actions.favorited : t.actions.favorite}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(false);
                onEdit(entry);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-3.5 py-2 text-xs font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#EBEAE4] dark:hover:bg-white/5 whitespace-nowrap"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.actions.edit}</span>
            </button>

            {trialPackEnabled && showQuoteCard && onOpenQuoteCard && (
              <button
                type="button"
                onClick={() => onOpenQuoteCard(entry)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#B37D2E]/30 bg-[#C4882E]/[0.08] px-3.5 py-2 text-xs font-semibold text-[#9A651D] transition-colors hover:bg-[#C4882E]/16 dark:border-[#E7BE74]/30 dark:bg-[#E7BE74]/12 dark:text-[#E7BE74] whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tp.media.shareCardBtn}</span>
              </button>
            )}
          </div>

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#8C3B32] transition-colors hover:bg-[#8C3B32]/10 dark:text-[#E59C94] dark:hover:bg-[#E59C94]/10 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.actions.delete}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-medium text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1]"
              >
                {t.actions.keep}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(entry.id);
                  setConfirmingDelete(false);
                  onClose();
                }}
                className="min-h-[40px] rounded-xl bg-[#8C3B32] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#752F28]"
              >
                {t.actions.confirmDelete}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
