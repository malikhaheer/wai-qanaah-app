import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  EyeOff,
  FileAudio,
  FileDown,
  Fingerprint,
  Languages,
  Lock,
  Moon,
  Power,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
  Type,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BUILTIN_AMBIENT_OPTIONS } from '../audio/ambientAudioEngine';
import { CATEGORY_LIST } from '../config/categories';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getTranslations } from '../i18n/translations';
import {
  AmbientSoundType,
  AppLanguage,
  AppSettings,
  EntryCategory,
  JournalEntry,
  PrivacySettings,
  ThemeMode,
  WidgetSettings,
} from '../types/journal';
import {
  importNativeAndroidBackup,
  isNativeAndroidApp,
  requestPinAndroidHomeWidget,
} from '../utils/nativeWidgetBridge';
import { exportJournalToPdf } from '../utils/journalPdfExporter';
import { AutoBackupPanel } from '../trialPack/AutoBackupPanel';
import {
  isBiometricAvailable,
  registerBiometricCredential,
  verifyBiometricCredential,
} from '../trialPack/biometricLock';
import { TrialPackSettings } from '../trialPack/packConfig';
import { getTrialPackTranslations } from '../trialPack/trialPackTranslations';

interface SettingsViewProps {
  entries: JournalEntry[];
  settings: AppSettings;
  isPrivacyUnlocked: boolean;
  privacyNotice?: string;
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
  onChangeFontScale: (fontScale: number) => void;
  onUpdateWidgetSettings: (widget: WidgetSettings) => void;
  onUpdatePrivacySettings: (privacy: PrivacySettings) => void;
  onOpenPrivacyPinModal: (mode: 'setup' | 'change' | 'remove') => void;
  onExportBackup: () => Promise<'saved' | 'cancelled'>;
  onImportBackup: (jsonText: string) => {
    importedCount: number;
    restoredWorship?: boolean;
  };
  getBackupJson: () => string;
  companionSettings?: TrialPackSettings;
  onUpdateCompanionSettings?: (
    updater: (prev: TrialPackSettings) => TrialPackSettings
  ) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  entries,
  settings,
  isPrivacyUnlocked,
  privacyNotice,
  ambient,
  onChangeTheme,
  onChangeLanguage,
  onChangeFontScale,
  onUpdateWidgetSettings,
  onUpdatePrivacySettings,
  onOpenPrivacyPinModal,
  onExportBackup,
  onImportBackup,
  getBackupJson,
  companionSettings,
  onUpdateCompanionSettings,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [widgetNotice, setWidgetNotice] = useState('');
  const [audioError, setAudioError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedBackupText, setPastedBackupText] = useState('');
  const [bioAvailable, setBioAvailable] = useState<boolean | null>(null);
  const [bioNotice, setBioNotice] = useState('');
  const [backupMessage, setBackupMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const t = getTranslations(settings.language);
  const tp = getTrialPackTranslations(settings.language);
  const isUrdu = settings.language === 'ur';
  const nativeAndroid = isNativeAndroidApp();

  useEffect(() => {
    let active = true;
    void isBiometricAvailable().then((ok) => {
      if (active) setBioAvailable(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleEnableBiometric = async () => {
    if (!onUpdateCompanionSettings) return;
    setBioNotice('');
    const credId = await registerBiometricCredential();
    if (credId) {
      onUpdateCompanionSettings((prev) => ({
        ...prev,
        biometricCredentialId: credId,
        biometricEnabled: true,
      }));
      setBioNotice(tp.biometric.registeredOk);
    } else {
      setBioNotice(tp.biometric.verifyFailed);
    }
  };

  const handleTestBiometric = async () => {
    if (!companionSettings?.biometricCredentialId) return;
    setBioNotice('');
    const ok = await verifyBiometricCredential(companionSettings.biometricCredentialId);
    setBioNotice(ok ? tp.biometric.enabledStatus : tp.biometric.verifyFailed);
  };

  const handleDisableBiometric = () => {
    if (!onUpdateCompanionSettings) return;
    onUpdateCompanionSettings((prev) => ({
      ...prev,
      biometricCredentialId: null,
      biometricEnabled: false,
    }));
    setBioNotice('');
  };

  const toggleShieldCategory = (catId: EntryCategory) => {
    if (!onUpdateCompanionSettings) return;
    onUpdateCompanionSettings((prev) => {
      const exists = prev.hiddenWidgetCategories.includes(catId);
      return {
        ...prev,
        hiddenWidgetCategories: exists
          ? prev.hiddenWidgetCategories.filter((c) => c !== catId)
          : [...prev.hiddenWidgetCategories, catId],
      };
    });
  };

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

  const handleExportPdfClick = async () => {
    setBackupMessage(null);
    const pdfEntries = isPrivacyUnlocked
      ? entries
      : entries.filter((entry) => !entry.isPrivate);
    if (pdfEntries.length === 0) {
      setBackupMessage({
        type: 'error',
        text: t.journal.pdfEmptyError,
      });
      return;
    }

    setExportingPdf(true);
    try {
      const status = await exportJournalToPdf(pdfEntries, settings.language);
      setBackupMessage({
        type: status === 'saved' ? 'success' : 'error',
        text:
          status === 'saved'
            ? t.journal.pdfSavedSuccess
            : t.journal.pdfCancelled,
      });
    } catch (err) {
      setBackupMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.journal.pdfExportError,
      });
    } finally {
      setExportingPdf(false);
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

      {/* Reading & Writing Text Size Slider */}
      <section className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 sm:p-8 dark:border-white/10 dark:bg-[#171D1A]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <Type className="h-5 w-5 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                {t.settings.fontSizeHeading}
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
              {t.settings.fontSizeDesc}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              dir="ltr"
              className="rounded-xl bg-[#1F6A52]/10 px-3 py-1.5 text-xs font-semibold tabular-nums text-[#1F6A52] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]"
            >
              {Math.round(settings.fontScale * 100)}%
            </span>
            {Math.abs(settings.fontScale - 1) > 0.01 && (
              <button
                type="button"
                onClick={() => onChangeFontScale(1)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-3 py-1.5 text-xs font-medium text-[#4F5A54] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#AAB5AE] dark:hover:bg-white/5"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.settings.fontSizeReset}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-6">
            <div className="flex items-center justify-between gap-3 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
              <label htmlFor="settings-font-scale-slider">{t.settings.fontSizeLabel}</label>
              <span className="font-medium text-[#1C2420] dark:text-[#F2F0E9]">
                {settings.fontScale <= 0.95
                  ? t.settings.fontSizeCompact
                  : settings.fontScale <= 1.08
                    ? t.settings.fontSizeStandard
                    : settings.fontScale <= 1.25
                      ? t.settings.fontSizeLarge
                      : t.settings.fontSizeExtraLarge}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]" aria-hidden="true">
                {isUrdu ? 'ا' : 'A'}
              </span>
              <input
                id="settings-font-scale-slider"
                type="range"
                min={0.9}
                max={1.45}
                step={0.05}
                value={settings.fontScale}
                onChange={(e) => onChangeFontScale(parseFloat(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#1F6A52] dark:accent-[#7FD1B2]"
              />
              <span className="text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]" aria-hidden="true">
                {isUrdu ? 'ا' : 'A'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[0.95, 1, 1.15, 1.3, 1.45].map((preset) => {
                const active = Math.abs(settings.fontScale - preset) < 0.02;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeFontScale(preset)}
                    className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? 'border-[#1F6A52] bg-[#1F6A52]/12 text-[#1F6A52] dark:border-[#7FD1B2] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]'
                        : 'border-[#1C2420]/10 text-[#5E6A63] hover:bg-[#1C2420]/5 dark:border-white/10 dark:text-[#9CA7A1] dark:hover:bg-white/5'
                    }`}
                  >
                    {Math.round(preset * 100)}%
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#1C2420]/10 bg-white/80 p-4 lg:col-span-6 dark:border-white/10 dark:bg-[#111614]/80">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E6A63] dark:text-[#9CA7A1]">
              {t.settings.fontSizePreviewLabel}
            </p>
            <p className="mt-2 font-display wq-read-title font-semibold leading-snug text-[#1C2420] dark:text-[#F2F0E9]">
              {t.settings.widgetPreviewSampleTitle}
            </p>
            <p className="mt-1.5 wq-read-body leading-relaxed text-[#35403A] dark:text-[#CBD3CE]">
              {t.settings.widgetPreviewSampleBody}
            </p>
            <div className="mt-3 rounded-xl border border-[#1C2420]/12 bg-[#FCFBF8] px-3 py-2 wq-write-field text-[#4F5A54] dark:border-white/12 dark:bg-[#171D1A] dark:text-[#AAB5AE]">
              {t.settings.fontSizeWriteSample}
            </div>
          </div>
        </div>
      </section>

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
          {(() => {
            const previewEntry = entries.find((entry) => {
              if (!entry.includeInWidget) return false;
              if (entry.isPrivate && !settings.privacy.showPrivateOnWidget) {
                return false;
              }
              return true;
            });
            return (
              <div className="w-full max-w-xs shrink-0 rounded-2xl border border-[#1C2420]/12 bg-[#FCFBF8] p-4 shadow-sm dark:border-white/12 dark:bg-[#111614]">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#2E4A3E] dark:text-[#D5BE9C]">
                  <span>
                    {previewEntry
                      ? t.categories[previewEntry.category].label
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
                    : previewEntry
                      ? previewEntry.title
                      : t.widget.emptyTitle}
                </p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
                  {!settings.widget.enabled
                    ? t.widget.pausedDesc
                    : previewEntry
                      ? previewEntry.body
                      : t.widget.emptyDesc}
                </p>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Privacy & Private Reflections */}
      <section className="rounded-3xl border border-[#5A4E82]/22 bg-[#5A4E82]/[0.04] p-6 sm:p-8 dark:border-[#BEB0E8]/22 dark:bg-[#BEB0E8]/[0.05]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2.5">
              <ShieldCheck
                className="h-5 w-5 text-[#5A4E82] dark:text-[#BEB0E8]"
                aria-hidden="true"
              />
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                {t.privacy.settingsHeading}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
              {t.privacy.settingsDesc}
            </p>
            <p className="text-xs font-semibold text-[#5A4E82] dark:text-[#BEB0E8]">
              {settings.privacy.pinHash
                ? t.privacy.pinStatusSet
                : t.privacy.pinStatusNotSet}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!settings.privacy.pinHash ? (
              <button
                type="button"
                onClick={() => onOpenPrivacyPinModal('setup')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5A4E82] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19]"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{t.privacy.setPinBtn}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenPrivacyPinModal('change')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#5A4E82] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>{t.privacy.changePinBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPrivacyPinModal('remove')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#8C3B32]/30 px-4 py-2 text-xs sm:text-sm font-medium text-[#8C3B32] transition-colors hover:bg-[#8C3B32]/10 dark:border-[#E59C94]/30 dark:text-[#E59C94]"
                >
                  <span>{t.privacy.removePinBtn}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {privacyNotice && (
          <p
            role="status"
            className="mt-3 text-xs font-medium text-[#1F6A52] dark:text-[#7FD1B2]"
          >
            {privacyNotice}
          </p>
        )}

        <div className="mt-5 grid gap-4 border-t border-[#1C2420]/10 pt-5 md:grid-cols-2 dark:border-white/10">
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 dark:border-white/10 dark:bg-[#171D1A]">
            <div className="space-y-1">
              <span className="block text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                {t.privacy.widgetSwitchLabel}
              </span>
              <span className="block text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.privacy.widgetSwitchDesc}
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.privacy.showPrivateOnWidget}
              onChange={(e) =>
                onUpdatePrivacySettings({
                  ...settings.privacy,
                  showPrivateOnWidget: e.target.checked,
                })
              }
              className="mt-1 h-4 w-4 shrink-0 rounded border-[#1C2420]/25 accent-[#5A4E82] dark:accent-[#BEB0E8]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 dark:border-white/10 dark:bg-[#171D1A]">
            <div className="space-y-1">
              <span className="block text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                {t.privacy.autoLockLabel}
              </span>
              <span className="block text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.privacy.autoLockDesc}
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.privacy.autoLockOnHide}
              onChange={(e) =>
                onUpdatePrivacySettings({
                  ...settings.privacy,
                  autoLockOnHide: e.target.checked,
                })
              }
              className="mt-1 h-4 w-4 shrink-0 rounded border-[#1C2420]/25 accent-[#5A4E82] dark:accent-[#BEB0E8]"
            />
          </label>
        </div>

        {/* Biometric Unlock, Voice Note Lock & Sensitive Widget Shield — merged right into Privacy */}
        {companionSettings && onUpdateCompanionSettings && (
          <div className="mt-4 space-y-4 rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 sm:p-5 dark:border-white/10 dark:bg-[#171D1A]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Fingerprint className="h-4 w-4 text-[#5A4E82] dark:text-[#BEB0E8]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                  {tp.biometric.heading}
                </h3>
              </div>
              {companionSettings.biometricEnabled && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F6A52] dark:text-[#7FD1B2]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tp.enabledLabel}</span>
                </span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
              {bioAvailable === false ? tp.biometric.unsupported : tp.biometric.desc}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {!companionSettings.biometricEnabled ? (
                <button
                  type="button"
                  disabled={bioAvailable === false}
                  onClick={() => void handleEnableBiometric()}
                  className="min-h-[38px] rounded-xl bg-[#5A4E82] px-4 text-xs font-semibold text-white hover:bg-[#493F6B] disabled:opacity-50 dark:bg-[#BEB0E8] dark:text-[#161C19]"
                >
                  {tp.biometric.enableBtn}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void handleTestBiometric()}
                    className="min-h-[38px] rounded-xl border border-[#5A4E82]/30 px-3.5 text-xs font-semibold text-[#5A4E82] dark:border-[#BEB0E8]/30 dark:text-[#BEB0E8]"
                  >
                    {tp.biometric.testBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleDisableBiometric}
                    className="min-h-[38px] rounded-xl border border-[#8C3B32]/30 px-3.5 text-xs font-semibold text-[#8C3B32] dark:border-[#E89B93]/30 dark:text-[#E89B93]"
                  >
                    {tp.biometric.disableBtn}
                  </button>
                </>
              )}
            </div>

            {bioNotice && (
              <p className="text-xs font-medium text-[#5A4E82] dark:text-[#BEB0E8]">
                {bioNotice}
              </p>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 border-t border-[#1C2420]/10 pt-3 text-xs dark:border-white/10">
              <input
                type="checkbox"
                checked={companionSettings.lockVoiceNotesWhenLocked}
                onChange={(e) =>
                  onUpdateCompanionSettings((prev) => ({
                    ...prev,
                    lockVoiceNotesWhenLocked: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[#5A4E82] dark:accent-[#BEB0E8]"
              />
              <span>
                <strong className="block text-[#1C2420] dark:text-[#F2F0E9]">
                  {tp.biometric.lockVoiceNotesLabel}
                </strong>
                <span className="text-[#5E6A63] dark:text-[#9CA7A1]">
                  {tp.biometric.lockVoiceNotesDesc}
                </span>
              </span>
            </label>

            <div className="space-y-2 border-t border-[#1C2420]/10 pt-3 dark:border-white/10">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                <EyeOff className="h-3.5 w-3.5 text-[#5A4E82] dark:text-[#BEB0E8]" aria-hidden="true" />
                <span>{tp.biometric.widgetShieldHeading}</span>
              </div>
              <p className="text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
                {tp.biometric.widgetShieldDesc}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORY_LIST.map((cat) => {
                  const shielded = companionSettings.hiddenWidgetCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleShieldCategory(cat.id)}
                      className={`min-h-[34px] rounded-xl border px-3 text-[11px] font-medium transition-colors ${
                        shielded
                          ? 'border-[#5A4E82] bg-[#5A4E82] text-white dark:border-[#BEB0E8] dark:bg-[#BEB0E8] dark:text-[#161C19]'
                          : 'border-[#1C2420]/12 text-[#4F5A54] dark:border-white/12 dark:text-[#AAB5AE]'
                      }`}
                    >
                      {t.categories[cat.id].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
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
            {!isPrivacyUnlocked && entries.some((e) => e.isPrivate) && (
              <span className="block mt-1 text-[#5A4E82] dark:text-[#BEB0E8]">
                {t.privacy.privateLockedPdfNote}
              </span>
            )}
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
              disabled={exportingPdf || entries.length === 0}
              onClick={() => void handleExportPdfClick()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1F6A52]/30 bg-[#1F6A52]/[0.08] px-4 py-2 text-sm font-medium text-[#1F6A52] transition-colors hover:bg-[#1F6A52]/15 disabled:opacity-50 dark:border-[#7FD1B2]/30 dark:bg-[#7FD1B2]/[0.1] dark:text-[#7FD1B2]"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>
                {exportingPdf ? t.journal.exportingPdf : t.journal.exportPdf}
              </span>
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

      {/* Scheduled Automatic Backup — merged directly beside Backup & Restore */}
      {companionSettings && onUpdateCompanionSettings && (
        <AutoBackupPanel
          language={settings.language}
          packSettings={companionSettings}
          onUpdatePackSettings={onUpdateCompanionSettings}
          onRunAutoBackupNow={onExportBackup}
        />
      )}
    </div>
  );
};
