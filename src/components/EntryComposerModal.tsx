import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, AudioLines, Check, Lock, Mic, MicOff, Square, Trash2, X } from 'lucide-react';
import { CATEGORY_LIST, CATEGORY_REGISTRY } from '../config/categories';
import {
  LETTER_PAGES,
  getLetterPageById,
  getLetterPageLabel,
  getSavedPreferredLetterPageId,
  savePreferredLetterPageId,
} from '../config/letterPages';
import { DictationLocale, useVoiceTools } from '../hooks/useVoiceTools';
import { getTranslations } from '../i18n/translations';
import {
  deleteVoiceNoteBlob,
  deleteVoiceNoteBlobs,
  formatVoiceDuration,
} from '../storage/voiceNoteStorage';
import {
  AmbientSoundType,
  AppLanguage,
  EntryCategory,
  JournalEntry,
  VoiceNoteMeta,
} from '../types/journal';
import { AmbientSoundControl } from './AmbientSoundControl';
import { LetterStationerySheet } from './LetterStationerySheet';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { PhotoAttachmentsSection } from '../trialPack/PhotoAttachmentsSection';
import { deletePhotoBlob, deletePhotoBlobs } from '../trialPack/photoStorage';
import { TagsHeartStateSection } from '../trialPack/TagsHeartStateSection';
import { HeartStateId, PhotoAttachmentMeta } from '../trialPack/trialPackTypes';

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
  initialPrivate?: boolean;
  showPrivateOnWidget?: boolean;
  editingEntry?: JournalEntry | null;
  ambientControl?: ComposerAmbientControl;
  onClose: () => void;
  onSave: (
    entryData: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => void;
  // Trial Pack optional props
  trialPackEnabled?: boolean;
  showTagsAndHeart?: boolean;
  showPhotos?: boolean;
  showVoiceUpgrades?: boolean;
  prefillData?: {
    title?: string;
    body?: string;
    surahReference?: string;
    lessonLearned?: string;
  } | null;
}

type DictatableField =
  | 'title'
  | 'body'
  | 'surahReference'
  | 'memoryContext'
  | 'problemFaced'
  | 'lessonLearned'
  | 'strengthGained'
  | 'duaText'
  | 'pureIntentionNote';

function appendSpokenText(existing: string, spoken: string): string {
  const cleanSpoken = spoken.trim();
  if (!cleanSpoken) return existing;
  if (!existing.trim()) return cleanSpoken;
  const endsWithWhitespace = /\s$/.test(existing);
  return endsWithWhitespace ? `${existing}${cleanSpoken}` : `${existing} ${cleanSpoken}`;
}

export const EntryComposerModal: React.FC<EntryComposerModalProps> = ({
  language,
  isOpen,
  initialCategory = 'tadabbur',
  initialPrivate = false,
  showPrivateOnWidget = true,
  editingEntry = null,
  ambientControl,
  onClose,
  onSave,
  trialPackEnabled = false,
  showTagsAndHeart = false,
  showPhotos = false,
  showVoiceUpgrades = false,
  prefillData = null,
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
  const [letterPageId, setLetterPageId] = useState<string>(() => getSavedPreferredLetterPageId());
  const [voiceNotes, setVoiceNotes] = useState<VoiceNoteMeta[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [heartState, setHeartState] = useState<HeartStateId | undefined>(undefined);
  const [photos, setPhotos] = useState<PhotoAttachmentMeta[]>([]);
  const [includeInWidget, setIncludeInWidget] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeField, setActiveField] = useState<DictatableField>('body');

  const newlyRecordedIdsRef = useRef<string[]>([]);
  const removedExistingIdsRef = useRef<string[]>([]);
  const newlyAddedPhotoIdsRef = useRef<string[]>([]);
  const removedExistingPhotoIdsRef = useRef<string[]>([]);
  const activeFieldRef = useRef<DictatableField>('body');
  activeFieldRef.current = activeField;

  const t = getTranslations(language);

  const handleCommitDictation = useCallback((spoken: string) => {
    const field = activeFieldRef.current;
    switch (field) {
      case 'title':
        setTitle((prev) => appendSpokenText(prev, spoken));
        break;
      case 'surahReference':
        setSurahReference((prev) => appendSpokenText(prev, spoken));
        break;
      case 'memoryContext':
        setMemoryContext((prev) => appendSpokenText(prev, spoken));
        break;
      case 'problemFaced':
        setProblemFaced((prev) => appendSpokenText(prev, spoken));
        break;
      case 'lessonLearned':
        setLessonLearned((prev) => appendSpokenText(prev, spoken));
        break;
      case 'strengthGained':
        setStrengthGained((prev) => appendSpokenText(prev, spoken));
        break;
      case 'duaText':
        setDuaText((prev) => appendSpokenText(prev, spoken));
        break;
      case 'pureIntentionNote':
        setPureIntentionNote((prev) => appendSpokenText(prev, spoken));
        break;
      case 'body':
      default:
        setBody((prev) => appendSpokenText(prev, spoken));
        break;
    }
  }, []);

  const voice = useVoiceTools({
    appLanguage: language,
    onCommitDictation: handleCommitDictation,
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    newlyRecordedIdsRef.current = [];
    removedExistingIdsRef.current = [];
    newlyAddedPhotoIdsRef.current = [];
    removedExistingPhotoIdsRef.current = [];
    setActiveField('body');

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
      setLetterPageId(editingEntry.letterPageId ?? getSavedPreferredLetterPageId());
      setVoiceNotes(editingEntry.voiceNotes ?? []);
      setTags(editingEntry.tags ?? []);
      setHeartState(editingEntry.heartState);
      setPhotos(editingEntry.photos ?? []);
      setIncludeInWidget(editingEntry.includeInWidget);
      setIsPrivate(Boolean(editingEntry.isPrivate));
      setIsFavorite(Boolean(editingEntry.isFavorite));
    } else {
      setCategory(initialCategory);
      setTitle(prefillData?.title ?? '');
      setBody(prefillData?.body ?? '');
      setSurahReference(prefillData?.surahReference ?? '');
      setLessonLearned(prefillData?.lessonLearned ?? '');
      setStrengthGained('');
      setProblemFaced('');
      setDuaText('');
      setPureIntentionNote('');
      setMemoryContext('');
      setLetterPageId(getSavedPreferredLetterPageId());
      setVoiceNotes([]);
      setTags([]);
      setHeartState(undefined);
      setPhotos([]);
      setIsPrivate(initialPrivate);
      setIncludeInWidget(!initialPrivate);
      setIsFavorite(false);
    }
  }, [isOpen, editingEntry, initialCategory, initialPrivate, prefillData]);

  if (!isOpen) return null;

  const activeCategoryTr = t.categories[category];

  const getFieldLabel = (field: DictatableField): string => {
    switch (field) {
      case 'title':
        return t.composer.titleLabel;
      case 'surahReference':
        return t.composer.surahLabel;
      case 'memoryContext':
        return t.composer.memoryLabel;
      case 'problemFaced':
        return t.composer.problemLabel;
      case 'lessonLearned':
        return category === 'hardship'
          ? t.composer.lessonHardshipLabel
          : category === 'tadabbur'
            ? t.composer.lessonTadabburLabel
            : category === 'regret_deed'
              ? t.composer.lessonRegretLabel
              : t.composer.lessonDefaultLabel;
      case 'strengthGained':
        return t.composer.strengthLabel;
      case 'duaText':
        return category === 'regret_deed'
          ? t.composer.istighfarDuaLabel
          : t.composer.duaLabel;
      case 'pureIntentionNote':
        return t.composer.intentionLabel;
      case 'body':
      default:
        return activeCategoryTr.bodyLabel;
    }
  };

  const handleCloseSafely = () => {
    void voice.stopDictation();
    voice.cancelRecording();
    if (newlyRecordedIdsRef.current.length > 0) {
      void deleteVoiceNoteBlobs(newlyRecordedIdsRef.current);
      newlyRecordedIdsRef.current = [];
    }
    if (newlyAddedPhotoIdsRef.current.length > 0) {
      void deletePhotoBlobs(newlyAddedPhotoIdsRef.current);
      newlyAddedPhotoIdsRef.current = [];
    }
    onClose();
  };

  const handleStopAndAttachRecording = async () => {
    const saved = await voice.stopAndSaveRecording();
    if (saved) {
      newlyRecordedIdsRef.current.push(saved.id);
      setVoiceNotes((prev) => [
        ...prev,
        {
          ...saved,
          label: `${t.voice.voiceNoteLabel} ${prev.length + 1}`,
        },
      ]);
    }
  };

  const handleDeleteAttachedNote = (noteId: string) => {
    setVoiceNotes((prev) => prev.filter((item) => item.id !== noteId));
    if (newlyRecordedIdsRef.current.includes(noteId)) {
      newlyRecordedIdsRef.current = newlyRecordedIdsRef.current.filter(
        (id) => id !== noteId
      );
      void deleteVoiceNoteBlob(noteId);
    } else {
      removedExistingIdsRef.current.push(noteId);
    }
  };

  const handleRenameAttachedNote = (noteId: string, newLabel: string) => {
    setVoiceNotes((prev) =>
      prev.map((item) => (item.id === noteId ? { ...item, label: newLabel || item.label } : item))
    );
  };

  const handleAddPhoto = (meta: PhotoAttachmentMeta) => {
    newlyAddedPhotoIdsRef.current.push(meta.id);
    setPhotos((prev) => [...prev, meta]);
  };

  const handleRemovePhoto = (photoId: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    if (newlyAddedPhotoIdsRef.current.includes(photoId)) {
      newlyAddedPhotoIdsRef.current = newlyAddedPhotoIdsRef.current.filter((id) => id !== photoId);
      void deletePhotoBlob(photoId);
    } else {
      removedExistingPhotoIdsRef.current.push(photoId);
    }
  };

  const handleUpdatePhotoCaption = (photoId: string, caption: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, caption } : p))
    );
  };

  const handleDictateForField = (field: DictatableField) => {
    setActiveField(field);
    if (voice.isDictating && activeField === field) {
      void voice.stopDictation();
    } else if (!voice.isDictating) {
      void voice.startDictation();
    }
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await voice.stopDictation();

    let finalVoiceNotes = voiceNotes;
    if (voice.isRecording) {
      const saved = await voice.stopAndSaveRecording();
      if (saved) {
        newlyRecordedIdsRef.current.push(saved.id);
        finalVoiceNotes = [
          ...voiceNotes,
          {
            ...saved,
            label: `${t.voice.voiceNoteLabel} ${voiceNotes.length + 1}`,
          },
        ];
      }
    }

    const trimmedBody = body.trim();
    if (category === 'letter_to_allah') {
      if (!trimmedBody) {
        setErrorMsg(t.composer.errorNoBody);
        return;
      }
      savePreferredLetterPageId(letterPageId);
      onSave(
        {
          category: 'letter_to_allah',
          title: '',
          body: trimmedBody,
          letterPageId,
          includeInWidget: editingEntry?.includeInWidget ?? false,
          isPrivate: editingEntry?.isPrivate ?? false,
          isFavorite: editingEntry?.isFavorite ?? false,
          isStarter: false,
        },
        editingEntry?.id
      );
      onClose();
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg(t.composer.errorNoTitle);
      return;
    }
    if (
      !trimmedBody &&
      !lessonLearned.trim() &&
      !duaText.trim() &&
      finalVoiceNotes.length === 0
    ) {
      setErrorMsg(t.composer.errorNoBody);
      return;
    }

    if (removedExistingIdsRef.current.length > 0) {
      void deleteVoiceNoteBlobs(removedExistingIdsRef.current);
      removedExistingIdsRef.current = [];
    }
    if (removedExistingPhotoIdsRef.current.length > 0) {
      void deletePhotoBlobs(removedExistingPhotoIdsRef.current);
      removedExistingPhotoIdsRef.current = [];
    }
    newlyRecordedIdsRef.current = [];
    newlyAddedPhotoIdsRef.current = [];

    onSave(
      {
        category,
        title: trimmedTitle,
        body: trimmedBody || lessonLearned.trim() || duaText.trim() || '',
        surahReference:
          category === 'tadabbur' ? surahReference.trim() || undefined : undefined,
        lessonLearned:
          category === 'tadabbur' ||
          category === 'world_lesson' ||
          category === 'hardship' ||
          category === 'regret_deed' ||
          category === 'past_experience'
            ? lessonLearned.trim() || undefined
            : undefined,
        strengthGained:
          category === 'hardship' ? strengthGained.trim() || undefined : undefined,
        problemFaced:
          category === 'heart_to_allah'
            ? problemFaced.trim() || undefined
            : undefined,
        duaText:
          category === 'heart_to_allah' || category === 'regret_deed'
            ? duaText.trim() || undefined
            : undefined,
        pureIntentionNote:
          category === 'good_deed'
            ? pureIntentionNote.trim() || undefined
            : undefined,
        memoryContext:
          category === 'past_experience'
            ? memoryContext.trim() || undefined
            : undefined,
        voiceNotes: finalVoiceNotes.length > 0 ? finalVoiceNotes : undefined,
        tags: tags.length > 0 ? tags : undefined,
        heartState,
        photos: photos.length > 0 ? photos : undefined,
        includeInWidget,
        isPrivate,
        isFavorite,
        isStarter: false,
      },
      editingEntry?.id
    );
    onClose();
  };

  const renderFieldHeader = (
    htmlFor: string,
    label: string,
    field: DictatableField
  ) => {
    const targetingThis = voice.isDictating && activeField === field;
    return (
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="block text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
        >
          {label}
        </label>
        <button
          type="button"
          onClick={() => handleDictateForField(field)}
          aria-pressed={targetingThis}
          className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
            targetingThis
              ? 'bg-[#8C3B32]/12 text-[#8C3B32] dark:bg-[#E59C94]/15 dark:text-[#E59C94]'
              : 'text-[#1F6A52] hover:bg-[#1F6A52]/10 dark:text-[#7FD1B2] dark:hover:bg-[#7FD1B2]/10'
          }`}
        >
          {targetingThis ? (
            <>
              <MicOff className="h-3 w-3" aria-hidden="true" />
              <span>{t.voice.stopShort}</span>
            </>
          ) : (
            <>
              <Mic className="h-3 w-3" aria-hidden="true" />
              <span>{t.voice.speakShort}</span>
            </>
          )}
        </button>
      </div>
    );
  };

  if (category === 'letter_to_allah') {
    const selectedPage = getLetterPageById(letterPageId);
    const isUrdu = language === 'ur';
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="letter-composer-title"
        className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-[#F1ECE3] dark:bg-[#101513]"
      >
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex h-full w-full flex-col overflow-hidden"
        >
          {/* Minimal Sticky Top Bar */}
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#1C2420]/10 bg-[#FCFBF8]/95 px-2.5 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-md sm:px-5 dark:border-white/10 dark:bg-[#151B18]/95">
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleCloseSafely}
                aria-label={t.actions.close}
                className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#4E5A53] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:text-[#A8B3AC] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9]"
              >
                <ArrowLeft className={`h-5 w-5 ${isUrdu ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              <div className="flex min-w-0 items-baseline gap-2">
                <h2
                  id="letter-composer-title"
                  className="truncate font-display text-lg sm:text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]"
                >
                  {activeCategoryTr.label}
                </h2>
                <span
                  dir="rtl"
                  lang="ar"
                  className="hidden sm:inline shrink-0 font-arabic text-base text-[#7A5C38] dark:text-[#DFC298]"
                >
                  {CATEGORY_REGISTRY.letter_to_allah.arabicLabel}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[38px] shrink-0 items-center rounded-xl bg-[#7A5C38] px-4 py-1.5 text-sm font-medium text-[#FCFBF8] transition-colors hover:bg-[#644B2D] active:scale-[0.99] dark:bg-[#DFC298] dark:text-[#161C19] dark:hover:bg-[#E8D0AC]"
            >
              {editingEntry ? t.actions.saveChanges : t.actions.save}
            </button>
          </header>

          {/* Compact Horizontal Stationery Page Picker */}
          <div
            role="radiogroup"
            aria-label={isUrdu ? 'کاغذ منتخب کریں' : 'Choose a page'}
            className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-[#1C2420]/8 bg-[#F8F5EF] px-3 py-2 sm:justify-center sm:px-5 dark:border-white/8 dark:bg-[#131916] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {LETTER_PAGES.map((page) => {
              const selected = page.id === selectedPage.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setLetterPageId(page.id);
                    savePreferredLetterPageId(page.id);
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-2 py-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A5C38] ${
                    selected
                      ? 'bg-[#7A5C38]/14 ring-2 ring-[#7A5C38] dark:bg-[#DFC298]/18 dark:ring-[#DFC298]'
                      : 'bg-white/60 hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.09]'
                  }`}
                >
                  <div className="h-9 w-7 shrink-0 overflow-hidden rounded-md shadow-xs ring-1 ring-black/10 dark:ring-white/10">
                    <img
                      src={page.imageSrc}
                      alt={getLetterPageLabel(page, language)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span
                    className={`whitespace-nowrap text-[11px] font-medium ${
                      selected
                        ? 'text-[#7A5C38] dark:text-[#DFC298]'
                        : 'text-[#5E6A63] dark:text-[#9CA7A1]'
                    }`}
                  >
                    {getLetterPageLabel(page, language)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Full-Page Scrollable Stationery Canvas */}
          <div className="flex-1 overflow-y-auto px-0 pb-[max(2rem,env(safe-area-inset-bottom))] pt-0 sm:px-6 sm:py-6">
            {errorMsg && (
              <p
                role="alert"
                className="mx-4 my-2 rounded-xl bg-[#9A342B]/10 px-3 py-2 text-center text-xs font-medium text-[#9A342B] sm:mx-auto sm:mb-4 sm:max-w-[760px] dark:bg-[#E89B93]/15 dark:text-[#E89B93]"
              >
                {errorMsg}
              </p>
            )}

            <LetterStationerySheet
              page={selectedPage}
              value={body}
              editable
              fullPage
              placeholder={activeCategoryTr.bodyPlaceholder}
              ariaLabel={activeCategoryTr.label}
              onChange={(next) => {
                setBody(next);
                if (errorMsg) setErrorMsg('');
              }}
            />
          </div>
        </form>
      </div>
    );
  }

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
              onClick={handleCloseSafely}
              aria-label={t.actions.close}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:text-[#9CA7A1] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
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

            {/* Live Voice Writing Bar (Speech-to-Text while speaking) */}
            <div
              className={`rounded-2xl border p-3.5 transition-colors ${
                voice.isDictating
                  ? 'border-[#1F6A52]/40 bg-[#1F6A52]/[0.08] dark:border-[#7FD1B2]/40 dark:bg-[#7FD1B2]/[0.1]'
                  : 'border-[#1C2420]/10 bg-[#F4F7F3]/70 dark:border-white/10 dark:bg-[#111614]/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => void voice.toggleDictation()}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      voice.isDictating
                        ? 'bg-[#8C3B32] text-white hover:bg-[#752F28] dark:bg-[#E59C94] dark:text-[#161C19]'
                        : 'bg-[#1F6A52] text-[#F7F6F2] hover:bg-[#185642] dark:bg-[#7FD1B2] dark:text-[#111614]'
                    }`}
                  >
                    {voice.isDictating ? (
                      <>
                        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.voice.stopLiveWriting}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.voice.startLiveWriting}</span>
                      </>
                    )}
                  </button>

                  <span className="text-xs text-[#4F5A54] dark:text-[#AAB5AE] truncate">
                    {voice.isDictating
                      ? `${t.voice.writingIntoPrefix} ${getFieldLabel(activeField)}`
                      : t.voice.liveWritingHint}
                  </span>
                </div>

                {/* Speech language quick picker */}
                <div className="flex items-center gap-1" role="group" aria-label={t.voice.speechLangLabel}>
                  {(
                    [
                      { code: 'en-US', label: 'EN' },
                      { code: 'ur-PK', label: 'اُردُو' },
                      { code: 'ar-SA', label: 'عربي' },
                    ] as Array<{ code: DictationLocale; label: string }>
                  ).map((item) => {
                    const selected = voice.dictationLang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => void voice.changeDictationLang(item.code)}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          selected
                            ? 'border-[#1F6A52] bg-[#1F6A52]/15 text-[#1F6A52] dark:border-[#7FD1B2] dark:bg-[#7FD1B2]/20 dark:text-[#7FD1B2]'
                            : 'border-[#1C2420]/10 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/10 dark:text-[#9CA7A1]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {voice.isDictating && (
                <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs text-[#1C2420] dark:bg-[#171D1A]/90 dark:text-[#EBEAE4]">
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#1F6A52] dark:bg-[#7FD1B2]" />
                  <span className="min-w-0 flex-1 leading-relaxed">
                    {voice.interimText ? (
                      <span>{voice.interimText}</span>
                    ) : (
                      <span className="italic text-[#5E6A63] dark:text-[#9CA7A1]">
                        {t.voice.listeningSpeakNow}
                      </span>
                    )}
                  </span>
                </div>
              )}

              {voice.dictationError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#8C3B32] dark:text-[#E89B93]">
                  {voice.dictationError}
                </p>
              )}

              {!voice.dictationSupported && !voice.dictationError && (
                <p className="mt-2 text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
                  {t.voice.dictationBrowserNote}
                </p>
              )}
            </div>

            {category === 'tadabbur' && (
              <div>
                {renderFieldHeader('field-surah', t.composer.surahLabel, 'surahReference')}
                <input
                  id="field-surah"
                  type="text"
                  value={surahReference}
                  onFocus={() => setActiveField('surahReference')}
                  onChange={(e) => setSurahReference(e.target.value)}
                  placeholder={t.composer.surahPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {category === 'past_experience' && (
              <div>
                {renderFieldHeader('field-memory-context', t.composer.memoryLabel, 'memoryContext')}
                <input
                  id="field-memory-context"
                  type="text"
                  value={memoryContext}
                  onFocus={() => setActiveField('memoryContext')}
                  onChange={(e) => setMemoryContext(e.target.value)}
                  placeholder={t.composer.memoryPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            <div>
              {renderFieldHeader('field-title', t.composer.titleLabel, 'title')}
              <input
                id="field-title"
                type="text"
                value={title}
                onFocus={() => setActiveField('title')}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={activeCategoryTr.titlePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
              />
            </div>

            {category === 'heart_to_allah' && (
              <div>
                {renderFieldHeader('field-problem', t.composer.problemLabel, 'problemFaced')}
                <textarea
                  id="field-problem"
                  rows={2}
                  value={problemFaced}
                  onFocus={() => setActiveField('problemFaced')}
                  onChange={(e) => setProblemFaced(e.target.value)}
                  placeholder={t.composer.problemPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            <div>
              {renderFieldHeader('field-body', activeCategoryTr.bodyLabel, 'body')}
              <textarea
                id="field-body"
                rows={4}
                value={body}
                onFocus={() => setActiveField('body')}
                onChange={(e) => setBody(e.target.value)}
                placeholder={activeCategoryTr.bodyPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
              />
            </div>

            {(category === 'tadabbur' ||
              category === 'world_lesson' ||
              category === 'hardship' ||
              category === 'regret_deed' ||
              category === 'past_experience') && (
              <div>
                {renderFieldHeader(
                  'field-lesson',
                  category === 'hardship'
                    ? t.composer.lessonHardshipLabel
                    : category === 'tadabbur'
                      ? t.composer.lessonTadabburLabel
                      : category === 'regret_deed'
                        ? t.composer.lessonRegretLabel
                        : t.composer.lessonDefaultLabel,
                  'lessonLearned'
                )}
                <textarea
                  id="field-lesson"
                  rows={2}
                  value={lessonLearned}
                  onFocus={() => setActiveField('lessonLearned')}
                  onChange={(e) => setLessonLearned(e.target.value)}
                  placeholder={t.composer.lessonPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {category === 'hardship' && (
              <div>
                {renderFieldHeader('field-strength', t.composer.strengthLabel, 'strengthGained')}
                <textarea
                  id="field-strength"
                  rows={2}
                  value={strengthGained}
                  onFocus={() => setActiveField('strengthGained')}
                  onChange={(e) => setStrengthGained(e.target.value)}
                  placeholder={t.composer.strengthPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {(category === 'heart_to_allah' || category === 'regret_deed') && (
              <div>
                {renderFieldHeader(
                  'field-dua',
                  category === 'regret_deed'
                    ? t.composer.istighfarDuaLabel
                    : t.composer.duaLabel,
                  'duaText'
                )}
                <textarea
                  id="field-dua"
                  rows={3}
                  value={duaText}
                  onFocus={() => setActiveField('duaText')}
                  onChange={(e) => setDuaText(e.target.value)}
                  placeholder={
                    category === 'regret_deed'
                      ? t.composer.istighfarPlaceholder
                      : t.composer.duaPlaceholder
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field leading-relaxed text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {category === 'good_deed' && (
              <div>
                {renderFieldHeader('field-intention', t.composer.intentionLabel, 'pureIntentionNote')}
                <input
                  id="field-intention"
                  type="text"
                  value={pureIntentionNote}
                  onFocus={() => setActiveField('pureIntentionNote')}
                  onChange={(e) => setPureIntentionNote(e.target.value)}
                  placeholder={t.composer.intentionPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2.5 wq-write-field text-[#1C2420] placeholder:text-[#8E9993] focus:border-[#2E4A3E] focus:outline-none focus:ring-2 focus:ring-[#2E4A3E]/20 dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9] dark:focus:border-[#C6B08E]"
                />
              </div>
            )}

            {/* Voice Note Recorder — Available for All 7 Categories */}
            <div className="space-y-3 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 dark:border-white/10 dark:bg-[#111614]/60">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    <AudioLines className="h-4 w-4 text-[#B37D2E] dark:text-[#E7BE74]" aria-hidden="true" />
                    <span>{t.voice.recorderHeading}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
                    {t.voice.recorderDesc}
                  </p>
                </div>

                {!voice.isRecording ? (
                  <button
                    type="button"
                    onClick={() => void voice.startRecording()}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#B37D2E]/35 bg-[#B37D2E]/10 px-3.5 py-2 text-xs font-semibold text-[#9A651D] transition-colors hover:bg-[#B37D2E]/18 dark:border-[#E7BE74]/35 dark:bg-[#E7BE74]/12 dark:text-[#E7BE74] whitespace-nowrap"
                  >
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.voice.recordVoiceNote}</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#8C3B32]/12 px-3 py-1.5 text-xs font-semibold tabular-nums text-[#8C3B32] dark:bg-[#E59C94]/15 dark:text-[#E59C94]"
                    >
                      <span className="h-2 w-2 animate-pulse rounded-full bg-current" />
                      {formatVoiceDuration(voice.recordingSeconds)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleStopAndAttachRecording()}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1F6A52] px-3 py-1.5 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#185642] dark:bg-[#7FD1B2] dark:text-[#111614]"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.voice.stopAndSaveNote}</span>
                    </button>
                    <button
                      type="button"
                      onClick={voice.cancelRecording}
                      aria-label={t.actions.cancel}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1C2420]/12 px-2.5 py-1.5 text-xs font-medium text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#9CA7A1]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <Square className="h-3 w-3 hidden" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {voice.recordingError && (
                <p role="alert" className="text-xs font-medium text-[#8C3B32] dark:text-[#E89B93]">
                  {voice.recordingError}
                </p>
              )}

              {voiceNotes.length > 0 && (
                <VoiceNotePlayer
                  language={language}
                  voiceNotes={voiceNotes}
                  enableTrialUpgrades={trialPackEnabled && showVoiceUpgrades}
                  onRenameNote={handleRenameAttachedNote}
                  onDeleteNote={handleDeleteAttachedNote}
                />
              )}
            </div>

            {trialPackEnabled && showTagsAndHeart && (
              <TagsHeartStateSection
                language={language}
                heartState={heartState}
                tags={tags}
                onChangeHeartState={setHeartState}
                onChangeTags={setTags}
              />
            )}

            {trialPackEnabled && showPhotos && (
              <div className="rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 dark:border-white/10 dark:bg-[#111614]/60">
                <PhotoAttachmentsSection
                  language={language}
                  photos={photos}
                  editable
                  onAddPhoto={handleAddPhoto}
                  onRemovePhoto={handleRemovePhoto}
                  onUpdateCaption={handleUpdatePhotoCaption}
                />
              </div>
            )}

            <div className="space-y-3 border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium text-[#35403A] dark:text-[#CBD3CE]">
                  <input
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(e) => {
                      const nextPrivate = e.target.checked;
                      setIsPrivate(nextPrivate);
                      if (nextPrivate) {
                        setIncludeInWidget(false);
                      }
                    }}
                    className="h-4 w-4 rounded border-[#1C2420]/25 accent-[#5A4E82] dark:accent-[#BEB0E8]"
                  />
                  <Lock className="h-3.5 w-3.5 text-[#5A4E82] dark:text-[#BEB0E8]" aria-hidden="true" />
                  <span>{t.privacy.markPrivate}</span>
                </label>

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

              {isPrivate && (
                <p className="rounded-xl bg-[#5A4E82]/[0.07] px-3.5 py-2.5 text-xs leading-relaxed text-[#4F456F] dark:bg-[#BEB0E8]/[0.1] dark:text-[#D5CBEF]">
                  {includeInWidget
                    ? showPrivateOnWidget
                      ? t.privacy.markPrivateHintOnWidget
                      : t.privacy.masterHiddenFromWidgetHint
                    : t.privacy.markPrivateHintHidden}
                </p>
              )}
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
              onClick={handleCloseSafely}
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
