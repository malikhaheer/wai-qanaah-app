import React, { useRef, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  FileAudio,
  Languages,
  Moon,
  Power,
  Smartphone,
  Sun,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BUILTIN_AMBIENT_OPTIONS } from '../audio/ambientAudioEngine';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getTranslations } from '../i18n/translations';
import {
  AmbientSoundType,
  AppLanguage,
  AppSettings,
  JournalEntry,
  ThemeMode,
  WidgetSettings,
} from '../types/journal';
import {
  importNativeAndroidBackup,
  isNativeAndroidApp,
  requestPinAndroidHomeWidget,
} from '../utils/nativeWidgetBridge';

interface SettingsViewProps {
  entries: JournalEntry[];
  settings: AppSettings;
  ambient: {
    isPlaying: boolean;
    sound: AmbientSoundType;
    volume: number;
    customTrackName?: string;
    onTogglePlay: () => void;
    onSelectSound: (sound: AmbientSoundType) => void;
    onSelectCustomFile: (file: File) => Promise<boolean>;
    onChangeVolume: (volume: number) => void;
  };
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeLanguage: (language: AppLanguage) => void;
  onUpdateWidgetSettings: (widget: WidgetSettings) => void;
  onExportBackup: () => Promise<'saved' | 'cancelled'>;
  onImportBackup: (jsonText: string) => {
    importedCount: number;
    restoredWorship?: boolean;
  };
  getBackupJson: () => string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  entries,
  settings,
  ambient,
  onChangeTheme,
  onChangeLanguage,
  onUpdateWidgetSettings,
  onExportBackup,
  onImportBackup,
  getBackupJson,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [widgetNotice, setWidgetNotice] = useState('');
  const [audioError, setAudioError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedBackupText, setPastedBackupText] = useState('');
  const [backupMessage, setBackupMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const t = getTranslations(settings.language);
  const isUrdu = settings.language === 'ur';
  const nativeAndroid = isNativeAndroidApp();

  const handleToggleWidget = () => {
    const nextEnabled = !settings.widget.enabled;
    onUpdateWidgetSettings({
      ...settings.widget,
      enabled: nextEnabled,
    });
    setWidgetNotice('');
  };

  const handlePinToHomeScreen = async () => {
    const res = await requestPinAndroidHomeWidget();
    if (res.requested) {
      setWidgetNotice(t.settings.widgetPinSuccess);
    } else {
      setWidgetNotice(t.settings.widgetPinUnsupported);
    }
  };

  const handleAudioPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAudioError('');
    const ok = await ambient.onSelectCustomFile(file);
    if (!ok) {
      setAudioError(t.ambient.errorInvalidAudio);
    }
  };

  const applyImportedBackupText = (text: string) => {
    try {
      const { importedCount, restoredWorship } = onImportBackup(text);
      const unit =
        importedCount === 1
          ? t.settings.restoredSingular
          : t.settings.restoredPlural;
      const baseText = `${t.settings.restoredPrefix} ${importedCount} ${unit} ${t.settings.restoredSuffix}`;
      setBackupMessage({
        type: 'success',
        text: restoredWorship
          ? `${baseText} ${t.settings.restoredWorshipSuffix}`
          : baseText,
      });
      setPastedBackupText('');
      setShowPasteBox(false);
    } catch (err) {
      setBackupMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.settings.backupReadError,
      });
    }
  };

  const handleExportClick = async () => {
    setBackupMessage(null);
    setExporting(true);
    try {
      const status = await onExportBackup();
      if (status === 'saved') {
        setBackupMessage({
          type: 'success',
          text: t.settings.backupSavedSuccess,
        });
      } else {
        setBackupMessage({
          type: 'error',
          text: t.settings.backupCancelled,
        });
      }
    } catch (err) {
      setBackupMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.settings.backupReadError,
      });
    } finally {
      setExporting(false);
    }
  };

  const handleImportClick = async () => {
    setBackupMessage(null);
    if (nativeAndroid) {
      try {
        const res = await importNativeAndroidBackup();
        if (res.handled) {
          if (res.cancelled || !res.content) {
            return;
          }
          applyImportedBackupText(res.content);
          return;
        }
      } catch (err) {
        setBackupMessage({
          type: 'error',
          text: err instanceof Error ? err.message : t.settings.backupReadError,
        });
        return;
      }
    }
    backupInputRef.current?.click();
  };

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      applyImportedBackupText(text);
    } catch (err) {
      setBackupMessage({
        type: 'error',
        text:
          err instanceof Error ? err.message : t.settings.backupReadError,
      });
    }
  };

  const handleCopyBackupText = async () => {
    try {
      await navigator.clipboard.writeText(getBackupJson());
      setBackupMessage({
        type: 'success',
        text: t.settings.backupCopySuccess,
      });
    } catch {
      setShowPasteBox(true);
      setPastedBackupText(getBackupJson());
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C2420] dark:text-[#F2F0E9]">
          {t.settings.heading}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
          {t.settings.subheading}
        </p>
      </div>

      {/* Language + Theme Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Language Selector */}
        <section className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 dark:border-white/10 dark:bg-[#171D1A]">
          <div className="flex items-center gap-2.5">
            <Languages className="h-5 w-5 text-[#2E4A3E] dark:text-[#D5BE9C]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.settings.languageHeading}
            </h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
            {t.settings.languageDesc}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`flex min-h-[48px] items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                settings.language === 'en'
                  ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#1C2420] dark:border-[#C6B08E] dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
                  : 'border-[#1C2420]/12 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#9CA7A1]'
              }`}
            >
              {t.settings.englishLabel}
            </button>

            <button
              type="button"
              onClick={() => onChangeLanguage('ur')}
              dir="rtl"
              lang="ur"
              className={`flex min-h-[48px] items-center justify-center rounded-xl border px-4 py-2.5 font-urdu text-base font-medium transition-colors ${
                settings.language === 'ur'
                  ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#1C2420] dark:border-[#C6B08E] dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
                  : 'border-[#1C2420]/12 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#9CA7A1]'
              }`}
            >
              {t.settings.urduLabel}
            </button>
          </div>
        </section>

        {/* Reading Atmosphere */}
        <section className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 dark:border-white/10 dark:bg-[#171D1A]">
          <h2 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {t.settings.themeHeading}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
            {t.settings.themeDesc}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                settings.theme === 'light'
                  ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#1C2420] dark:border-[#C6B08E] dark:text-[#F2F0E9]'
                  : 'border-[#1C2420]/12 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#9CA7A1]'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>{t.actions.daylight}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                settings.theme === 'dark'
                  ? 'border-[#C6B08E] bg-[#C6B08E]/15 text-[#F2F0E9]'
                  : 'border-[#1C2420]/12 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#9CA7A1]'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span>{t.actions.nightQuiet}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Home Screen & App Widget Controls */}
      <section className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 sm:p-8 dark:border-white/10 dark:bg-[#171D1A]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.settings.widgetHeading}
            </h2>
            <p className="text-sm leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
              {t.settings.widgetDesc}
            </p>

            <p className="text-xs font-semibold text-[#2E4A3E] dark:text-[#D5BE9C]">
              {settings.widget.enabled
                ? t.settings.widgetStatusOn
                : t.settings.widgetStatusOff}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleToggleWidget}
                aria-pressed={settings.widget.enabled}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  settings.widget.enabled
                    ? 'bg-[#2E4A3E] text-[#F7F6F2] hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19]'
                    : 'border border-[#1C2420]/15 text-[#1C2420] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#EBEAE4]'
                }`}
              >
                <Power className="h-4 w-4" aria-hidden="true" />
                <span>
                  {settings.widget.enabled
                    ? t.actions.turnWidgetOff
                    : t.actions.turnWidgetOn}
                </span>
              </button>

              {nativeAndroid && settings.widget.enabled && (
                <button
                  type="button"
                  onClick={() => void handlePinToHomeScreen()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2E4A3E]/35 px-4 py-2 text-sm font-medium text-[#2E4A3E] transition-colors hover:bg-[#2E4A3E]/5 dark:border-[#C6B08E]/35 dark:text-[#D5BE9C] dark:hover:bg-white/5"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>{t.actions.addToHomeScreen}</span>
                </button>
              )}
            </div>

            {widgetNotice ? (
              <p className="text-xs leading-relaxed text-[#2E4A3E] dark:text-[#D5BE9C]">
                {widgetNotice}
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[#647069] dark:text-[#9AA69F]">
                {nativeAndroid
                  ? t.settings.widgetPinUnsupported
                  : t.settings.widgetBrowserNote}
              </p>
            )}
          </div>

          {/* Calm Home Screen Widget Preview */}
          <div className="w-full max-w-xs shrink-0 rounded-2xl border border-[#1C2420]/12 bg-[#FCFBF8] p-4 shadow-sm dark:border-white/12 dark:bg-[#111614]">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#2E4A3E] dark:text-[#D5BE9C]">
              <span>
                {entries[0]
                  ? t.categories[entries[0].category].label
                  : t.appName}
              </span>
              <span className="text-[10px] text-[#5E6A63] dark:text-[#9AA69F]">
                {settings.widget.enabled
                  ? isUrdu
                    ? 'آن'
                    : 'Active'
                  : isUrdu
                    ? 'بند'
                    : 'Off'}
              </span>
            </div>
            <p className="mt-2 font-display text-base font-semibold leading-snug text-[#1C2420] dark:text-[#F2F0E9]">
              {!settings.widget.enabled
                ? t.widget.pausedTitle
                : entries[0]
                  ? entries[0].title
                  : t.widget.emptyTitle}
            </p>
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
              {!settings.widget.enabled
                ? t.widget.pausedDesc
                : entries[0]
                  ? entries[0].body
                  : t.widget.emptyDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Relaxing Sounds & Phone Storage Audio */}
      <section className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 sm:p-8 dark:border-white/10 dark:bg-[#171D1A]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.settings.soundHeading}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
              {t.settings.soundDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={ambient.onTogglePlay}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
              ambient.isPlaying
                ? 'bg-[#2E4A3E] text-[#F7F6F2] dark:bg-[#C6B08E] dark:text-[#161C19]'
                : 'border border-[#1C2420]/15 text-[#1C2420] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#EBEAE4]'
            }`}
          >
            {ambient.isPlaying ? (
              <>
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.ambient.pause}</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                <span>{t.ambient.play}</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BUILTIN_AMBIENT_OPTIONS.map((opt) => {
            const active = ambient.sound === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => ambient.onSelectSound(opt.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-start transition-colors ${
                  active
                    ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#1C2420] dark:border-[#C6B08E] dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
                    : 'border-[#1C2420]/10 hover:bg-[#1C2420]/[0.03] dark:border-white/10 dark:hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">
                    {isUrdu ? opt.labelUr : opt.labelEn}
                  </span>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-sm text-[#2E4A3E] dark:text-[#D5BE9C]"
                  >
                    {opt.arabicLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                  {isUrdu ? opt.descUr : opt.descEn}
                </p>
              </button>
            );
          })}
        </div>

        {/* Local Phone Audio File Selector + Volume */}
        <div className="mt-5 flex flex-col gap-4 border-t border-[#1C2420]/10 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium transition-colors ${
                  ambient.sound === 'custom'
                    ? 'border-[#2E4A3E] bg-[#2E4A3E]/10 text-[#1C2420] dark:border-[#C6B08E] dark:bg-[#C6B08E]/15 dark:text-[#F2F0E9]'
                    : 'border-[#1C2420]/15 text-[#1C2420] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#EBEAE4]'
                }`}
              >
                <FileAudio className="h-4 w-4" aria-hidden="true" />
                <span>
                  {ambient.customTrackName
                    ? t.ambient.replaceFile
                    : t.ambient.chooseFromPhone}
                </span>
              </button>

              {ambient.customTrackName && (
                <button
                  type="button"
                  onClick={() => ambient.onSelectSound('custom')}
                  className="text-xs font-medium text-[#2E4A3E] underline-offset-4 hover:underline dark:text-[#D5BE9C]"
                >
                  {t.ambient.customActivePrefix} {ambient.customTrackName}
                </button>
              )}
            </div>

            {!ambient.customTrackName && (
              <p className="text-xs text-[#647069] dark:text-[#9AA69F]">
                {t.ambient.customEmptyDesc}
              </p>
            )}

            {audioError && (
              <p role="alert" className="text-xs text-[#9A342B] dark:text-[#E89B93]">
                {audioError}
              </p>
            )}

            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac"
              onChange={handleAudioPick}
              className="hidden"
            />
          </div>

          <div className="w-full sm:w-56">
            <div className="flex items-center justify-between text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              <label htmlFor="settings-ambient-volume">{t.ambient.softness}</label>
              <span className="tabular-nums">
                {Math.round(ambient.volume * 100)}%
              </span>
            </div>
            <input
              id="settings-ambient-volume"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={ambient.volume}
              onChange={(e) => ambient.onChangeVolume(parseFloat(e.target.value))}
              className="mt-1.5 w-full cursor-pointer accent-[#2E4A3E] dark:accent-[#C6B08E]"
            />
          </div>
        </div>
      </section>

      {/* Personal Backup & Clean App Install */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 dark:border-white/10 dark:bg-[#171D1A]">
          <h2 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {t.settings.backupHeading}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
            {t.settings.backupDescPrefix}{' '}
            <span className="tabular-nums font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {entries.length}
            </span>{' '}
            {t.settings.backupDescSuffix}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExportClick()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1F6A52] px-4 py-2 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#185642] disabled:opacity-60 dark:bg-[#C6B08E] dark:text-[#161C19] dark:hover:bg-[#D5C2A3]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.actions.exportBackup}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleImportClick()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1C2420]/15 px-4 py-2 text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#EBEAE4] dark:hover:bg-white/5"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{t.actions.importBackup}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyBackupText()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#4F5A54] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#AAB5AE] dark:hover:bg-white/5"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.settings.backupCopyButton}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPasteBox((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#4F5A54] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#AAB5AE] dark:hover:bg-white/5"
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.settings.backupPasteToggle}</span>
            </button>

            <input
              ref={backupInputRef}
              type="file"
              accept=".json,application/json,text/plain,*/*"
              onChange={handleBackupImport}
              className="hidden"
            />
          </div>

          {showPasteBox && (
            <div className="mt-4 space-y-2.5 rounded-2xl border border-[#1C2420]/12 bg-white/70 p-3.5 dark:border-white/12 dark:bg-[#111614]/80">
              <textarea
                value={pastedBackupText}
                onChange={(e) => setPastedBackupText(e.target.value)}
                rows={4}
                placeholder={t.settings.backupPastePlaceholder}
                className="w-full rounded-xl border border-[#1C2420]/12 bg-white px-3 py-2 text-xs text-[#1C2420] placeholder:text-[#7A857F] focus:border-[#1F6A52] focus:outline-none dark:border-white/12 dark:bg-[#171D1A] dark:text-[#F2F0E9]"
              />
              <button
                type="button"
                disabled={!pastedBackupText.trim()}
                onClick={() => applyImportedBackupText(pastedBackupText)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1F6A52] px-3.5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#185642] disabled:opacity-50 dark:bg-[#C6B08E] dark:text-[#161C19]"
              >
                <span>{t.settings.backupRestoreTextBtn}</span>
              </button>
            </div>
          )}

          {backupMessage && (
            <p
              role="status"
              className={`mt-3 text-xs font-medium ${
                backupMessage.type === 'success'
                  ? 'text-[#1F6A52] dark:text-[#7FD1B2]'
                  : 'text-[#8C3B32] dark:text-[#E89B93]'
              }`}
            >
              {backupMessage.text}
            </p>
          )}
        </section>

        {/* Clean Phone App Card (zero GitHub / developer steps) */}
        <section className="flex flex-col justify-between rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 dark:border-white/10 dark:bg-[#171D1A]">
          <div className="flex items-center gap-4">
            <img
              src="/pwa-192x192.png"
              alt="Wa'i & Qana'ah"
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-2xl object-cover shadow-xs"
            />
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                Wa&rsquo;i &amp; Qana&rsquo;ah
              </h2>
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-lg text-[#2E4A3E] dark:text-[#D5BE9C]"
              >
                وَعْيٌ وَقَنَاعَةٌ
              </p>
            </div>
          </div>

          <div className="mt-4">
            {isInstalled || nativeAndroid ? (
              <div className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#2E4A3E]/25 bg-[#2E4A3E]/10 px-4 py-2 text-xs font-medium text-[#2E4A3E] dark:border-[#C6B08E]/30 dark:bg-[#C6B08E]/15 dark:text-[#E5D4B8]">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{t.settings.installedLabel}</span>
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={() => void install()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2E4A3E] px-4 py-2 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#233930] dark:bg-[#C6B08E] dark:text-[#161C19]"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>{t.settings.installAppButton}</span>
              </button>
            ) : (
              <p className="text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                {isIOS ? t.settings.iosInstallHint : t.settings.installAppDesc}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
