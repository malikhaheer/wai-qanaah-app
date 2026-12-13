import React, { useState } from 'react';
import { Heart, Pencil, Trash2, X } from 'lucide-react';
import { CATEGORY_REGISTRY } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import { AppLanguage, JournalEntry } from '../types/journal';
import { formatEntryDateTime } from '../utils/formatDate';
import { VoiceNotePlayer } from './VoiceNotePlayer';

interface EntryDetailModalProps {
  language: AppLanguage;
  entry: JournalEntry | null;
  onClose: () => void;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleWidgetInclusion: (id: string) => void;
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  language,
  entry,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
  onToggleWidgetInclusion,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (!entry) return null;

  const t = getTranslations(language);
  const category = CATEGORY_REGISTRY[entry.category];
  const catTr = t.categories[entry.category];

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

          {entry.voiceNotes && entry.voiceNotes.length > 0 && (
            <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <p className="mb-2 text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.voice.voiceNotesHeading}
              </p>
              <VoiceNotePlayer language={language} voiceNotes={entry.voiceNotes} />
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

          <div className="border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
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
