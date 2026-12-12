import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_LIST, CATEGORY_REGISTRY } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import {
  AmbientSoundType,
  AppLanguage,
  EntryCategory,
  JournalEntry,
} from '../types/journal';
import { AmbientSoundControl } from './AmbientSoundControl';

interface ComposerAmbientControl {
  isPlaying: boolean;
  sound: AmbientSoundType;
  volume: number;
  customTrackName?: string;
  onTogglePlay: () => void;
  onSelectSound: (sound: AmbientSoundType) => void;
  onSelectCustomFile: (file: File) => Promise<boolean>;
  onChangeVolume: (volume: number) => void;
}

interface EntryComposerModalProps {
  language: AppLanguage;
  isOpen: boolean;
  initialCategory?: EntryCategory;
  editingEntry?: JournalEntry | null;
  ambientControl?: ComposerAmbientControl;
  onClose: () => void;
  onSave: (
    entryData: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => void;
}

export const EntryComposerModal: React.FC<EntryComposerModalProps> = ({
  language,
  isOpen,
  initialCategory = 'tadabbur',
  editingEntry = null,
  ambientControl,
  onClose,
  onSave,
}) => {
  const [category, setCategory] = useState<EntryCategory>(initialCategory);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [surahReference, setSurahReference] = useState('');
  const [lessonLearned, setLessonLearned] = useState('');
  const [strengthGained, setStrengthGained] = useState('');
  const [problemFaced, setProblemFaced] = useState('');
  const [duaText, setDuaText] = useState('');
  const [pureIntentionNote, setPureIntentionNote] = useState('');
  const [memoryContext, setMemoryContext] = useState('');
  const [includeInWidget, setIncludeInWidget] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const t = getTranslations(language);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingEntry) {
      setCategory(editingEntry.category);
      setTitle(editingEntry.title);
      setBody(editingEntry.body);
      setSurahReference(editingEntry.surahReference ?? '');
      setLessonLearned(editingEntry.lessonLearned ?? '');
      setStrengthGained(editingEntry.strengthGained ?? '');
      setProblemFaced(editingEntry.problemFaced ?? '');
      setDuaText(editingEntry.duaText ?? '');
      setPureIntentionNote(editingEntry.pureIntentionNote ?? '');
      setMemoryContext(editingEntry.memoryContext ?? '');
      setIncludeInWidget(editingEntry.includeInWidget);
      setIsFavorite(Boolean(editingEntry.isFavorite));
    } else {
      setCategory(initialCategory);
      setTitle('');
      setBody('');
      setSurahReference('');
      setLessonLearned('');
      setStrengthGained('');
      setProblemFaced('');
      setDuaText('');
      setPureIntentionNote('');
      setMemoryContext('');
      setIncludeInWidget(true);
      setIsFavorite(false);
    }
  }, [isOpen, editingEntry, initialCategory]);

  if (!isOpen) return null;

  const activeCategoryTr = t.categories[category];

  const handleFieldFocusCapture = (e: React.FocusEvent<HTMLFormElement>) => {
    const target = e.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) {
      window.setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 180);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    if (!trimmedTitle) {
      setErrorMsg(t.composer.errorNoTitle);
      return;
    }
    if (!trimmedBody && !lessonLearned.trim() && !duaText.trim()) {
      setErrorMsg(t.composer.errorNoBody);
      return;
    }

    onSave(
      {
        category,
        title: trimmedTitle,
        body: trimmedBody || lessonLearned.trim() || duaText.trim(),
        surahReference: category === 'tadabbur' ? surahReference.trim() || undefined : undefined,
        lessonLearned:
          category === 'tadabbur' ||
          category === 'world_lesson' ||
          category === 'hardship' ||
          category === 'regret_deed' ||
          category === 'past_experience'
            ? lessonLearned.trim() || undefined
            : undefined,
        strengthGained: category === 'hardship' ? strengthGained.trim() || undefined : undefined,
        problemFaced: category === 'heart_to_allah' ? problemFaced.trim() || undefined : undefined,
        duaText:
          category === 'heart_to_allah' || category === 'regret_deed'
            ? duaText.trim() || undefined
            : undefined,
        pureIntentionNote:
          category === 'good_deed' ? pureIntentionNote.trim() || undefined : undefined,
        memoryContext:
          category === 'past_experience' ? memoryContext.trim() || undefined : undefined,
        includeInWidget,
        isFavorite,
        isStarter: false,
      },
      editingEntry?.id
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#111614]/55 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#1C2420]/10 bg-[#FCFBF8] shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl dark:border-white/10 dark:bg-[#161C19]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#1C2420]/15 sm:hidden dark:bg-white/15" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#1C2420]/10 px-5 py-3.5 sm:items-center sm:px-6 sm:py-4 dark:border-white/10">
          <div className="min-w-0">
            <h2
              id="composer-title"
              className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]"
            >
              {editingEntry ? t.composer.editTitle : t.composer.newTitle}
            </h2>
            <p className="text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              {activeCategoryTr.description}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {ambientControl && (
              <AmbientSoundControl
                language={language}
                compact
                align="right"
                isPlaying={ambientControl.isPlaying}
                sound={ambientControl.sound}
                volume={ambientControl.volume}
                customTrackName={ambientControl.customTrackName}
                onTogglePlay={ambientControl.onTogglePlay}
                onSelectSound={ambientControl.onSelectSound}
                onSelectCustomFile={ambientControl.onSelectCustomFile}
                onChangeVolume={ambientControl.onChangeVolume}
              />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.actions.close}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:text-[#9CA7A1] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          onFocusCapture={handleFieldFocusCapture}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 pb-8 sm:px-6">
            <div>
              <span className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.composer.pillarLabel}
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORY_LIST.map((cat) => {
                  const selected = category === cat.id;
                  const catTr = t.categories[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex min-h-[44px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-start transition-colors ${
                        selected
                          ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#1C2420] dark:border-[#C6B08E] dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
                          : 'border-[#1C2420]/10 bg-transparent text-[#4F5A54] hover:bg-[#1C2420]/[0.03] dark:border-white/10 dark:text-[#A5B1AA] dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-tight whitespace-nowrap truncate max-w-full">
                        {catTr.shortLabel}
                      </span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xs leading-tight text-[#5E6A63] dark:text-[#A8B4AD]"
                      >
                        {CATEGORY_REGISTRY[cat.id].arabicLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {category === 'tadabbur' && (
              <div>
                <label
                  htmlFor="field-surah"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {t.composer.surahLabel}
                </label>
                <input
                  id="field-surah"
                  type="text"
                  value={surahReference}
                  onChange={(e) => setSurahReference(e.target.value)}
                  placeholder={t.composer.surahPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {category === 'past_experience' && (
              <div>
                <label
                  htmlFor="field-memory-context"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {t.composer.memoryLabel}
                </label>
                <input
                  id="field-memory-context"
                  type="text"
                  value={memoryContext}
                  onChange={(e) => setMemoryContext(e.target.value)}
                  placeholder={t.composer.memoryPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="field-title"
                className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
              >
                {t.composer.titleLabel}
              </label>
              <input
                id="field-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={activeCategoryTr.titlePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
              />
            </div>

            {category === 'heart_to_allah' && (
              <div>
                <label
                  htmlFor="field-problem"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {t.composer.problemLabel}
                </label>
                <textarea
                  id="field-problem"
                  rows={2}
                  value={problemFaced}
                  onChange={(e) => setProblemFaced(e.target.value)}
                  placeholder={t.composer.problemPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="field-body"
                className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
              >
                {activeCategoryTr.bodyLabel}
              </label>
              <textarea
                id="field-body"
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={activeCategoryTr.bodyPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
              />
            </div>

            {(category === 'tadabbur' ||
              category === 'world_lesson' ||
              category === 'hardship' ||
              category === 'regret_deed' ||
              category === 'past_experience') && (
              <div>
                <label
                  htmlFor="field-lesson"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {category === 'hardship'
                    ? t.composer.lessonHardshipLabel
                    : category === 'tadabbur'
                      ? t.composer.lessonTadabburLabel
                      : category === 'regret_deed'
                        ? t.composer.lessonRegretLabel
                        : t.composer.lessonDefaultLabel}
                </label>
                <textarea
                  id="field-lesson"
                  rows={2}
                  value={lessonLearned}
                  onChange={(e) => setLessonLearned(e.target.value)}
                  placeholder={t.composer.lessonPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {category === 'hardship' && (
              <div>
                <label
                  htmlFor="field-strength"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {t.composer.strengthLabel}
                </label>
                <textarea
                  id="field-strength"
                  rows={2}
                  value={strengthGained}
                  onChange={(e) => setStrengthGained(e.target.value)}
                  placeholder={t.composer.strengthPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {(category === 'heart_to_allah' || category === 'regret_deed') && (
              <div>
                <label
                  htmlFor="field-dua"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {category === 'regret_deed'
                    ? t.composer.istighfarDuaLabel
                    : t.composer.duaLabel}
                </label>
                <textarea
                  id="field-dua"
                  rows={3}
                  value={duaText}
                  onChange={(e) => setDuaText(e.target.value)}
                  placeholder={
                    category === 'regret_deed'
                      ? t.composer.istighfarPlaceholder
                      : t.composer.duaPlaceholder
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {category === 'good_deed' && (
              <div>
                <label
                  htmlFor="field-intention"
                  className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                >
                  {t.composer.intentionLabel}
                </label>
                <input
                  id="field-intention"
                  type="text"
                  value={pureIntentionNote}
                  onChange={(e) => setPureIntentionNote(e.target.value)}
                  placeholder={t.composer.intentionPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-6 border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[#35403A] dark:text-[#CBD3CE]">
                <input
                  type="checkbox"
                  checked={includeInWidget}
                  onChange={(e) => setIncludeInWidget(e.target.checked)}
                  className="h-4 w-4 rounded border-[#1C2420]/25 accent-[#2E4A3E] dark:accent-[#C6B08E]"
                />
                <span>{t.composer.includeInWidget}</span>
              </label>

              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[#35403A] dark:text-[#CBD3CE]">
                <input
                  type="checkbox"
                  checked={isFavorite}
                  onChange={(e) => setIsFavorite(e.target.checked)}
                  className="h-4 w-4 rounded border-[#1C2420]/25 accent-[#2E4A3E] dark:accent-[#C6B08E]"
                />
                <span>{t.composer.saveToFavorites}</span>
              </label>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-[#9A342B] dark:text-[#E89B93]">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#1C2420]/10 bg-[#FCFBF8] px-5 py-4 sm:px-6 dark:border-white/10 dark:bg-[#161C19]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#2E4A3E] px-5 py-2 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19] dark:hover:bg-[#D5C2A3]"
            >
              {editingEntry ? t.actions.saveChanges : t.actions.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
