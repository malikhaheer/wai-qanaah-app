import React, { useState } from 'react';
import { Lock, MoonStar, Sparkles, X } from 'lucide-react';
import { AppLanguage, JournalEntry } from '../types/journal';
import { getTrialPackTranslations } from './trialPackTranslations';

interface NightlyMuhasabahModalProps {
  language: AppLanguage;
  isOpen: boolean;
  onClose: () => void;
  onSaveCheckIn: (
    data: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>
  ) => void;
}

export const NightlyMuhasabahModal: React.FC<NightlyMuhasabahModalProps> = ({
  language,
  isOpen,
  onClose,
  onSaveCheckIn,
}) => {
  const [blessing, setBlessing] = useState('');
  const [slip, setSlip] = useState('');
  const [intention, setIntention] = useState('');
  const [keepPrivate, setKeepPrivate] = useState(true);
  const [error, setError] = useState('');

  if (!isOpen) return null;
  const tp = getTrialPackTranslations(language);
  const isUrdu = language === 'ur';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blessing.trim() && !slip.trim() && !intention.trim()) {
      setError(
        isUrdu
          ? 'کم از کم ایک سوال کا مختصر جواب لکھیں۔'
          : 'Please write a brief note for at least one reflection prompt.'
      );
      return;
    }

    const parts: string[] = [];
    if (blessing.trim()) {
      parts.push(
        isUrdu
          ? `آج کی نعمت:\n${blessing.trim()}`
          : `Blessing from today:\n${blessing.trim()}`
      );
    }
    if (slip.trim()) {
      parts.push(
        isUrdu
          ? `استغفار اور اصلاح:\n${slip.trim()}`
          : `Slip to seek forgiveness for:\n${slip.trim()}`
      );
    }
    if (intention.trim()) {
      parts.push(
        isUrdu
          ? `کل کی نیت:\n${intention.trim()}`
          : `Intention for tomorrow:\n${intention.trim()}`
      );
    }

    const dateLabel = new Date().toLocaleDateString(isUrdu ? 'ur-PK' : undefined, {
      month: 'short',
      day: 'numeric',
    });

    onSaveCheckIn({
      category: 'regret_deed',
      title: `${tp.muhasabah.entryTitlePrefix} · ${dateLabel}`,
      body: parts.join('\n\n'),
      lessonLearned: intention.trim() || undefined,
      duaText: slip.trim()
        ? isUrdu
          ? 'اَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَّ اَتُوْبُ اِلَيْهِ'
          : 'Astaghfirullaha Rabbi min kulli dhanbin wa atubu ilayh.'
        : undefined,
      includeInWidget: false,
      isPrivate: keepPrivate,
      heartState: slip.trim() ? 'regretful' : 'grateful',
      tags: ['muhasabah', 'gratitude'],
    });

    setBlessing('');
    setSlip('');
    setIntention('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="muhasabah-title"
      className="fixed inset-0 z-[65] flex items-end justify-center bg-[#111614]/60 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#1C2420]/10 bg-[#FCFBF8] shadow-2xl sm:rounded-3xl dark:border-white/10 dark:bg-[#161C19]">
        <div className="flex items-start justify-between gap-3 border-b border-[#1C2420]/10 px-5 py-4 dark:border-white/10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#5A4E82]/14 text-[#5A4E82] dark:bg-[#BEB0E8]/15 dark:text-[#BEB0E8]">
                <MoonStar className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2
                id="muhasabah-title"
                className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]"
              >
                {tp.muhasabah.modalTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              {tp.muhasabah.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tp.closeHub}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <label
              htmlFor="muhasabah-blessing"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#1F6A52] dark:text-[#7FD1B2]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tp.muhasabah.stepBlessing}</span>
            </label>
            <textarea
              id="muhasabah-blessing"
              rows={2}
              value={blessing}
              onChange={(e) => setBlessing(e.target.value)}
              placeholder={tp.muhasabah.stepBlessingPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#1F6A52] focus:outline-none dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
            />
          </div>

          <div>
            <label
              htmlFor="muhasabah-slip"
              className="block text-xs font-semibold text-[#9A4B3C] dark:text-[#EB9E8F]"
            >
              {tp.muhasabah.stepSlip}
            </label>
            <textarea
              id="muhasabah-slip"
              rows={2}
              value={slip}
              onChange={(e) => setSlip(e.target.value)}
              placeholder={tp.muhasabah.stepSlipPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#9A4B3C] focus:outline-none dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
            />
          </div>

          <div>
            <label
              htmlFor="muhasabah-intention"
              className="block text-xs font-semibold text-[#5A4E82] dark:text-[#BEB0E8]"
            >
              {tp.muhasabah.stepIntention}
            </label>
            <textarea
              id="muhasabah-intention"
              rows={2}
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder={tp.muhasabah.stepIntentionPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#5A4E82] focus:outline-none dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#35403A] dark:text-[#CBD3CE]">
            <input
              type="checkbox"
              checked={keepPrivate}
              onChange={(e) => setKeepPrivate(e.target.checked)}
              className="h-4 w-4 accent-[#5A4E82] dark:accent-[#BEB0E8]"
            />
            <Lock className="h-3.5 w-3.5 text-[#5A4E82] dark:text-[#BEB0E8]" aria-hidden="true" />
            <span>{tp.muhasabah.savePrivateLabel}</span>
          </label>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#8C3B32] dark:text-[#E89B93]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl px-4 text-xs font-medium text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1]"
            >
              {tp.closeHub}
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#5A4E82] px-5 text-xs font-semibold text-white hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19]"
            >
              {tp.muhasabah.saveCheckInBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
