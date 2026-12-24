import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  CalendarDays,
  Check,
  Compass,
  Languages,
  Lock,
  Moon,
  MoonStar,
  Plus,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { AmbientSoundControl } from './components/AmbientSoundControl';
import { BottomNav } from './components/BottomNav';
import { EntryComposerModal } from './components/EntryComposerModal';
import { EntryDetailModal } from './components/EntryDetailModal';
import { JournalFilter, JournalView } from './components/JournalView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrivacyPinModal, PrivacyPinModalMode } from './components/PrivacyPinModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { ReflectionWidget } from './components/ReflectionWidget';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { SideMenuDrawer } from './components/SideMenuDrawer';
import { AppTab, TopBar } from './components/TopBar';
import { WorshipSection, WorshipView } from './components/WorshipView';
import { CATEGORY_LIST, CATEGORY_REGISTRY } from './config/categories';
import { useAmbientSound } from './hooks/useAmbientSound';
import { getTranslations } from './i18n/translations';
import { journalRepository } from './storage/journalRepository';
import {
  deleteVoiceNoteBlobs,
  exportVoiceNoteBlobs,
  importVoiceNoteBlobs,
} from './storage/voiceNoteStorage';
import {
  countCompletedPrayers,
  getFridayKeyForDate,
  getLocalDateKey,
  isSurahKahfWindow,
  worshipRepository,
} from './storage/worshipRepository';
import {
  AmbientSettings,
  AppLanguage,
  AppSettings,
  EntryCategory,
  JournalEntry,
  PrivacySettings,
  ThemeMode,
  WidgetSettings,
  WorshipState,
} from './types/journal';
import { formatEntryDate, formatTodayHeading } from './utils/formatDate';
import {
  exportNativeAndroidBackup,
  syncNativeAndroidWidget,
  syncNativeNotifications,
} from './utils/nativeWidgetBridge';
import {
  buildTodaySchedule,
  getCountdownToNextWindow,
  getEligibleWidgetEntries,
  getWindowInfoForDate,
  selectEntryForSlot,
} from './utils/widgetScheduler';
import {
  isAutoBackupDue,
  writeBackupToLinkedFolder,
} from './trialPack/autoBackup';
import { verifyBiometricCredential } from './trialPack/biometricLock';
import { formatHijriDate } from './trialPack/hijriDate';
import { NightlyMuhasabahModal } from './trialPack/NightlyMuhasabahModal';
import {
  loadTrialPackSettings,
  saveTrialPackSettings,
  TrialPackSettings,
} from './trialPack/packConfig';
import {
  deletePhotoBlobs,
  exportPhotoBlobs,
  importPhotoBlobs,
} from './trialPack/photoStorage';
import {
  calculatePrayerTimes,
  formatPrayerClock,
  getNextPrayerInfo,
} from './trialPack/prayerCalculator';
import { QuoteCardModal } from './trialPack/QuoteCardModal';
import { getTrialPackTranslations } from './trialPack/trialPackTranslations';
import { KahfAyah } from './trialPack/trialPackTypes';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function App() {
  const [entries, setEntries] = useState<JournalEntry[]>(() =>
    journalRepository.loadEntries()
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    journalRepository.loadSettings()
  );
  const [worship, setWorship] = useState<WorshipState>(() =>
    worshipRepository.load()
  );
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [worshipSection, setWorshipSection] = useState<WorshipSection>('zikr');
  const [menuOpen, setMenuOpen] = useState(false);
  const [journalFilter, setJournalFilter] = useState<JournalFilter>('all');
  const [isPrivacyUnlocked, setIsPrivacyUnlocked] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<PrivacyPinModalMode | null>(null);
  const [privacyNotice, setPrivacyNotice] = useState('');
  const [now, setNow] = useState<Date>(() => new Date());
  const [manualOffset, setManualOffset] = useState(0);
  const [zikrBannerDue, setZikrBannerDue] = useState(false);
  const [kahfBannerDismissed, setKahfBannerDismissed] = useState(false);
  const [dailyReportDismissedDate, setDailyReportDismissedDate] = useState<string>('');
  const [dismissedPrayerKeys, setDismissedPrayerKeys] = useState<string[]>([]);
  const lastNotifiedZikrSlotRef = useRef<number>(0);
  const lastWebReportDateRef = useRef<string>('');
  const lastWebKahfFridayRef = useRef<string>('');
  const lastNotifiedPrayerRef = useRef<string>('');

  // Composer & Detail modal state
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerCategory, setComposerCategory] = useState<EntryCategory>('tadabbur');
  const [composerInitialPrivate, setComposerInitialPrivate] = useState(false);
  const [composerPrefill, setComposerPrefill] = useState<{
    title?: string;
    body?: string;
    surahReference?: string;
    lessonLearned?: string;
  } | null>(null);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  // Native companion settings (biometric lock, prayer location, adhkar, backup schedule, hijri offset)
  const [trialPack, setTrialPack] = useState<TrialPackSettings>(() =>
    loadTrialPackSettings()
  );
  const [muhasabahOpen, setMuhasabahOpen] = useState(false);
  const [quoteCardEntry, setQuoteCardEntry] = useState<JournalEntry | null>(null);
  const [autoBackupBannerDismissed, setAutoBackupBannerDismissed] = useState(false);

  const handleUpdateAmbient = useCallback((nextAmbient: AmbientSettings) => {
    setSettings((prev) => ({ ...prev, ambient: nextAmbient }));
  }, []);

  const ambient = useAmbientSound(settings.ambient, handleUpdateAmbient);

  const t = useMemo(() => getTranslations(settings.language), [settings.language]);
  const tp = useMemo(() => getTrialPackTranslations(settings.language), [settings.language]);
  const shieldedCategories = useMemo(
    () => trialPack.hiddenWidgetCategories,
    [trialPack.hiddenWidgetCategories]
  );

  // Sync dark mode class, document lang/dir (for Urdu Nastaleeq & RTL), and persist settings
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.language;
    root.dir = settings.language === 'ur' ? 'rtl' : 'ltr';
    root.style.setProperty('--wq-font-scale', String(settings.fontScale ?? 1));
    journalRepository.saveSettings(settings);
  }, [settings]);

  // Persist worship state (Zikr, Namaz, Surah Al-Kahf)
  useEffect(() => {
    worshipRepository.save(worship);
  }, [worship]);

  // Persist Trial Pack settings
  useEffect(() => {
    saveTrialPackSettings(trialPack);
  }, [trialPack]);

  // Auto-lock private reflections when app moves to background or screen locks
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && settings.privacy.autoLockOnHide) {
        setIsPrivacyUnlocked(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [settings.privacy.autoLockOnHide]);

  // Persist entries and sync native Android home screen widget & system bar theme whenever updated
  useEffect(() => {
    journalRepository.saveEntries(entries);
    void syncNativeAndroidWidget(
      entries,
      settings.widget,
      settings.language,
      settings.theme,
      settings.privacy.showPrivateOnWidget,
      shieldedCategories
    );
  }, [
    entries,
    settings.widget,
    settings.language,
    settings.theme,
    settings.privacy.showPrivateOnWidget,
    shieldedCategories,
  ]);

  // Live 1-second tick for the 3-hour countdown and automatic slot transition
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Check Zikr interval reminder calmly every tick
  useEffect(() => {
    if (!worship.zikrReminder.enabled) {
      setZikrBannerDue(false);
      return;
    }
    const intervalMs = worship.zikrReminder.intervalHours * 3600_000;
    const elapsed = now.getTime() - worship.zikrReminder.lastRemindedAt;
    if (elapsed >= intervalMs) {
      setZikrBannerDue(true);
      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        lastNotifiedZikrSlotRef.current !== worship.zikrReminder.lastRemindedAt
      ) {
        lastNotifiedZikrSlotRef.current = worship.zikrReminder.lastRemindedAt;
        try {
          new Notification(t.worship.zikrReminderActiveBannerTitle, {
            body: t.worship.zikrReminderActiveBannerBody,
            icon: '/pwa-192x192.png',
          });
        } catch {
          // Ignore Notification constructor errors in embedded webviews
        }
      }
    } else {
      setZikrBannerDue(false);
    }
  }, [
    now,
    worship.zikrReminder.enabled,
    worship.zikrReminder.intervalHours,
    worship.zikrReminder.lastRemindedAt,
    t.worship.zikrReminderActiveBannerTitle,
    t.worship.zikrReminderActiveBannerBody,
  ]);

  const windowInfo = useMemo(
    () => getWindowInfoForDate(now, settings.widget.rotationHours),
    [now, settings.widget.rotationHours]
  );

  // Reset manual stepping automatically when a new 3-hour window arrives
  useEffect(() => {
    setManualOffset(0);
  }, [windowInfo.globalSlotIndex]);

  const countdown = useMemo(
    () => getCountdownToNextWindow(now, settings.widget.rotationHours),
    [now, settings.widget.rotationHours]
  );

  const eligibleEntries = useMemo(
    () =>
      getEligibleWidgetEntries(
        entries,
        settings.widget,
        settings.privacy.showPrivateOnWidget,
        shieldedCategories
      ),
    [entries, settings.widget, settings.privacy.showPrivateOnWidget, shieldedCategories]
  );

  const activeWidgetEntry = useMemo(
    () =>
      selectEntryForSlot(
        entries,
        settings.widget,
        windowInfo.globalSlotIndex,
        manualOffset,
        settings.privacy.showPrivateOnWidget,
        shieldedCategories
      ),
    [
      entries,
      settings.widget,
      windowInfo.globalSlotIndex,
      manualOffset,
      settings.privacy.showPrivateOnWidget,
      shieldedCategories,
    ]
  );

  const todaySchedule = useMemo(
    () =>
      buildTodaySchedule(
        entries,
        settings.widget,
        now,
        settings.privacy.showPrivateOnWidget,
        shieldedCategories
      ),
    [entries, settings.widget, now, settings.privacy.showPrivateOnWidget, shieldedCategories]
  );

  const selectedEntry = useMemo(() => {
    const found = entries.find((e) => e.id === selectedEntryId) ?? null;
    if (!found) return null;
    if (
      found.isPrivate &&
      !isPrivacyUnlocked &&
      !settings.privacy.showPrivateOnWidget
    ) {
      return null;
    }
    return found;
  }, [entries, selectedEntryId, isPrivacyUnlocked, settings.privacy.showPrivateOnWidget]);

  const visibleEntries = useMemo(
    () => (isPrivacyUnlocked ? entries : entries.filter((e) => !e.isPrivate)),
    [entries, isPrivacyUnlocked]
  );

  const recentEntries = useMemo(() => visibleEntries.slice(0, 4), [visibleEntries]);

  const todayDateKey = getLocalDateKey(now);
  const todayZikrTotal =
    worship.todayZikrDate === todayDateKey ? worship.todayZikrTotal : 0;
  const todayNamazDone = countCompletedPrayers(worship.namazHistory[todayDateKey]);
  const fridayKey = getFridayKeyForDate(now);
  const inKahfWindow = isSurahKahfWindow(now);
  const isFridayKahfDone = worship.kahf.completedFridays.includes(fridayKey);
  const showKahfBanner =
    worship.kahf.enabled &&
    inKahfWindow &&
    !isFridayKahfDone &&
    !kahfBannerDismissed;

  const isDailyReportTimeReached =
    now.getHours() > worship.dailyReport.hour ||
    (now.getHours() === worship.dailyReport.hour &&
      now.getMinutes() >= worship.dailyReport.minute);
  const showDailyReportBanner =
    worship.dailyReport.enabled &&
    isDailyReportTimeReached &&
    dailyReportDismissedDate !== todayDateKey;

  // Compute today's Hijri date & next prayer for Today cards and side menu
  const todayHijriLabel = useMemo(
    () => formatHijriDate(now, settings.language, trialPack.hijriAdjustmentDays),
    [now, settings.language, trialPack.hijriAdjustmentDays]
  );

  const todayPrayerTimes = useMemo(
    () =>
      calculatePrayerTimes(
        now,
        trialPack.latitude,
        trialPack.longitude,
        trialPack.calculationMethod,
        trialPack.asrSchool
      ),
    [
      now,
      trialPack.latitude,
      trialPack.longitude,
      trialPack.calculationMethod,
      trialPack.asrSchool,
    ]
  );

  const nextPrayerInfo = useMemo(
    () => getNextPrayerInfo(todayPrayerTimes, now),
    [todayPrayerTimes, now]
  );

  // Detect when a scheduled daily prayer time has just arrived (within 15 min)
  const activePrayerReminder = useMemo(() => {
    if (!trialPack.prayerNotificationsEnabled) {
      return null;
    }
    const sequence: Array<{
      key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
      time: Date;
    }> = [
      { key: 'fajr', time: todayPrayerTimes.fajr },
      { key: 'dhuhr', time: todayPrayerTimes.dhuhr },
      { key: 'asr', time: todayPrayerTimes.asr },
      { key: 'maghrib', time: todayPrayerTimes.maghrib },
      { key: 'isha', time: todayPrayerTimes.isha },
    ];
    for (let i = sequence.length - 1; i >= 0; i--) {
      const item = sequence[i];
      const elapsed = now.getTime() - item.time.getTime();
      if (elapsed >= 0 && elapsed < 15 * 60_000) {
        return {
          key: item.key,
          time: item.time,
          reminderId: `${todayDateKey}:${item.key}`,
        };
      }
    }
    return null;
  }, [trialPack.prayerNotificationsEnabled, todayPrayerTimes, now, todayDateKey]);

  // Fire a calm browser notification once per prayer per day when time arrives
  useEffect(() => {
    if (!activePrayerReminder) return;
    if (lastNotifiedPrayerRef.current === activePrayerReminder.reminderId) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    lastNotifiedPrayerRef.current = activePrayerReminder.reminderId;
    const prayerLabel = tp.prayer[activePrayerReminder.key];
    const clockStr = formatPrayerClock(activePrayerReminder.time);
    try {
      new Notification(
        settings.language === 'ur'
          ? `${prayerLabel} کا وقت ہو گیا ہے`
          : `Time for ${prayerLabel}`,
        {
          body:
            settings.language === 'ur'
              ? `${trialPack.cityName} · ${clockStr} — پرسکون لمحہ نکالیں اور نماز ادا کریں۔`
              : `${trialPack.cityName} · ${clockStr} — Pause for a serene moment and offer your prayer.`,
          icon: '/pwa-192x192.png',
        }
      );
    } catch {
      // Ignore Notification constructor errors in embedded webviews
    }
  }, [activePrayerReminder, settings.language, tp.prayer, trialPack.cityName]);

  const showPrayerReminderBanner = Boolean(
    activePrayerReminder && !dismissedPrayerKeys.includes(activePrayerReminder.reminderId)
  );

  // Sync Android AlarmManager notifications whenever worship data or language changes
  useEffect(() => {
    void syncNativeNotifications({
      worship,
      language: settings.language,
      todayDateKey,
      todayNamazDone,
      todayZikrTotal,
      isFridayKahfDone,
      fridayKey,
    });
  }, [
    worship,
    settings.language,
    todayDateKey,
    todayNamazDone,
    todayZikrTotal,
    isFridayKahfDone,
    fridayKey,
  ]);

  // Browser fallback notifications for 10 PM Daily Report & Friday Surah Al-Kahf
  useEffect(() => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
      return;
    }

    if (
      worship.dailyReport.enabled &&
      isDailyReportTimeReached &&
      lastWebReportDateRef.current !== todayDateKey
    ) {
      lastWebReportDateRef.current = todayDateKey;
      try {
        const body =
          settings.language === 'ur'
            ? `آج آپ نے ${todayNamazDone}/5 نمازیں ادا کیں اور ${todayZikrTotal} اذکار گنے۔`
            : `You offered ${todayNamazDone}/5 prayers and counted ${todayZikrTotal} azkar today.`;
        new Notification(t.worship.dailyReportBannerTitle, {
          body,
          icon: '/pwa-192x192.png',
        });
      } catch {
        // Ignore browser notification errors
      }
    }

    if (
      worship.kahf.enabled &&
      inKahfWindow &&
      !isFridayKahfDone &&
      lastWebKahfFridayRef.current !== fridayKey
    ) {
      lastWebKahfFridayRef.current = fridayKey;
      try {
        new Notification(t.worship.kahfHeading, {
          body: t.worship.kahfVirtueQuote,
          icon: '/pwa-192x192.png',
        });
      } catch {
        // Ignore browser notification errors
      }
    }
  }, [
    worship.dailyReport.enabled,
    worship.kahf.enabled,
    isDailyReportTimeReached,
    todayDateKey,
    todayNamazDone,
    todayZikrTotal,
    inKahfWindow,
    isFridayKahfDone,
    fridayKey,
    settings.language,
    t.worship.dailyReportBannerTitle,
    t.worship.kahfHeading,
    t.worship.kahfVirtueQuote,
  ]);

  const handleOpenWorshipSection = (section: WorshipSection) => {
    setWorshipSection(section);
    setActiveTab('worship');
  };

  const handleDismissZikrReminder = () => {
    setZikrBannerDue(false);
    setWorship((prev) => ({
      ...prev,
      zikrReminder: {
        ...prev.zikrReminder,
        lastRemindedAt: Date.now(),
      },
    }));
  };

  const handleStartZikrFromReminder = () => {
    handleDismissZikrReminder();
    handleOpenWorshipSection('zikr');
  };

  const handleMarkKahfDoneFromBanner = () => {
    setWorship((prev) => {
      if (prev.kahf.completedFridays.includes(fridayKey)) return prev;
      return {
        ...prev,
        kahf: {
          ...prev.kahf,
          completedFridays: [fridayKey, ...prev.kahf.completedFridays],
        },
      };
    });
  };

  const handleRequestUnlock = () => {
    if (settings.privacy.pinHash && settings.privacy.pinSalt) {
      setPinModalMode('unlock');
    } else {
      setIsPrivacyUnlocked(true);
    }
  };

  const handleLockPrivate = () => {
    setIsPrivacyUnlocked(false);
    setSelectedEntryId((prevId) => {
      if (!prevId) return null;
      const target = entries.find((e) => e.id === prevId);
      return target?.isPrivate ? null : prevId;
    });
  };

  const handleOpenComposer = (category: EntryCategory = 'tadabbur', isPrivateDefault = false) => {
    setEditingEntry(null);
    setComposerPrefill(null);
    setComposerCategory(category);
    setComposerInitialPrivate(isPrivateDefault);
    setComposerOpen(true);
  };

  const handleSaveAyahToTadabbur = (ayah: KahfAyah) => {
    setEditingEntry(null);
    setComposerCategory('tadabbur');
    setComposerInitialPrivate(false);
    setComposerPrefill({
      title: `Surah Al-Kahf · Ayah ${ayah.numberInSurah}`,
      surahReference: `Surah Al-Kahf 18:${ayah.numberInSurah}`,
      body: [ayah.arabic, ayah.translationEn, ayah.translationUr].filter(Boolean).join('\n\n'),
      lessonLearned: '',
    });
    setComposerOpen(true);
  };

  const handleEditEntry = (entry: JournalEntry) => {
    setSelectedEntryId(null);
    setComposerPrefill(null);
    setEditingEntry(entry);
    setComposerCategory(entry.category);
    setComposerInitialPrivate(Boolean(entry.isPrivate));
    setComposerOpen(true);
  };

  const handleSaveEntry = (
    data: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => {
    const timestamp = new Date().toISOString();
    if (editingId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, ...data, updatedAt: timestamp }
            : item
        )
      );
    } else {
      const created: JournalEntry = {
        ...data,
        id: generateId(),
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      setEntries((prev) => [created, ...prev]);
    }
  };

  const handleDeleteEntry = (id: string) => {
    const target = entries.find((item) => item.id === id);
    if (target?.voiceNotes?.length) {
      void deleteVoiceNoteBlobs(target.voiceNotes.map((v) => v.id));
    }
    if (target?.photos?.length) {
      void deletePhotoBlobs(target.photos.map((p) => p.id));
    }
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (settings.widget.pinnedEntryId === id) {
      setSettings((prev) => ({
        ...prev,
        widget: { ...prev.widget, pinnedEntryId: null },
      }));
    }
  };

  const handleRenameVoiceNote = (entryId: string, noteId: string, newLabel: string) => {
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id !== entryId || !item.voiceNotes) return item;
        return {
          ...item,
          voiceNotes: item.voiceNotes.map((v) =>
            v.id === noteId ? { ...v, label: newLabel || v.label } : v
          ),
        };
      })
    );
  };

  const handleToggleFavorite = (id: string) => {
    setEntries((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const handleToggleWidgetInclusion = (id: string) => {
    const target = entries.find((item) => item.id === id);
    const nextInclude = target ? !target.includeInWidget : false;
    setEntries((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, includeInWidget: !item.includeInWidget }
          : item
      )
    );
    // When user explicitly opts a Letter to Allah into the widget, ensure the category is enabled
    if (target?.category === 'letter_to_allah' && nextInclude) {
      setSettings((prev) => {
        if (prev.widget.enabledCategories.includes('letter_to_allah')) {
          return prev;
        }
        return {
          ...prev,
          widget: {
            ...prev.widget,
            enabledCategories: [...prev.widget.enabledCategories, 'letter_to_allah'],
          },
        };
      });
    }
  };

  const handleTogglePrivacy = (id: string) => {
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextPrivate = !item.isPrivate;
        return {
          ...item,
          isPrivate: nextPrivate,
          includeInWidget: nextPrivate ? false : item.includeInWidget,
        };
      })
    );
  };

  const handleTogglePin = (entryId: string) => {
    setSettings((prev) => ({
      ...prev,
      widget: {
        ...prev.widget,
        pinnedEntryId:
          prev.widget.pinnedEntryId === entryId ? null : entryId,
      },
    }));
    setManualOffset(0);
  };

  const handleUpdateWidgetSettings = (nextWidget: WidgetSettings) => {
    setSettings((prev) => ({ ...prev, widget: nextWidget }));
  };

  const handleUpdatePrivacySettings = (nextPrivacy: PrivacySettings) => {
    setSettings((prev) => ({ ...prev, privacy: nextPrivacy }));
  };

  const handlePinUpdated = (nextHash: string | null, nextSalt: string | null) => {
    setSettings((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        pinHash: nextHash,
        pinSalt: nextSalt,
      },
    }));
    setPrivacyNotice(nextHash ? t.privacy.pinSavedNotice : t.privacy.pinRemovedNotice);
    window.setTimeout(() => setPrivacyNotice(''), 3500);
    if (!nextHash) {
      setIsPrivacyUnlocked(true);
    } else {
      setIsPrivacyUnlocked(false);
    }
  };

  const handleToggleWidgetEnabled = () => {
    setSettings((prev) => ({
      ...prev,
      widget: {
        ...prev.widget,
        enabled: !prev.widget.enabled,
      },
    }));
  };

  const handleChangeTheme = (theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
  };

  const handleChangeLanguage = (language: AppLanguage) => {
    setSettings((prev) => ({ ...prev, language }));
  };

  const handleChangeFontScale = (fontScale: number) => {
    setSettings((prev) => ({ ...prev, fontScale }));
  };

  const handleClearStarters = () => {
    setEntries((prev) => prev.filter((e) => !e.isStarter));
  };

  const getBackupJson = useCallback(() => {
    const payload = journalRepository.exportBackup(entries, settings, worship);
    return JSON.stringify(payload, null, 2);
  }, [entries, settings, worship]);

  const handleExportBackup = async (): Promise<'saved' | 'cancelled'> => {
    const voiceBlobs = await exportVoiceNoteBlobs(entries);
    const photoBlobs = await exportPhotoBlobs(entries);
    const payload = journalRepository.exportBackup(
      entries,
      settings,
      worship,
      voiceBlobs,
      photoBlobs
    );
    const jsonText = JSON.stringify(payload, null, 2);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const fileName = `wai-qanaah-backup-${dateStamp}.json`;

    if (trialPack.backupFolderName) {
      const wroteFolder = await writeBackupToLinkedFolder(fileName, jsonText);
      if (wroteFolder) {
        setTrialPack((prev) => ({ ...prev, lastAutoBackupAt: new Date().toISOString() }));
        return 'saved';
      }
    }

    const nativeRes = await exportNativeAndroidBackup(fileName, jsonText);
    if (nativeRes.handled) {
      if (nativeRes.saved) {
        setTrialPack((prev) => ({ ...prev, lastAutoBackupAt: new Date().toISOString() }));
      }
      return nativeRes.saved ? 'saved' : 'cancelled';
    }

    const blob = new Blob([jsonText], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setTrialPack((prev) => ({ ...prev, lastAutoBackupAt: new Date().toISOString() }));
    return 'saved';
  };

  const handleImportBackup = (
    rawJson: string
  ): { importedCount: number; restoredWorship: boolean } => {
    const parsed = journalRepository.parseBackup(rawJson);
    if (parsed.voiceNoteBlobs) {
      void importVoiceNoteBlobs(parsed.voiceNoteBlobs);
    }
    if (parsed.photoBlobs) {
      void importPhotoBlobs(parsed.photoBlobs);
    }
    setEntries((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const newOnes = parsed.entries.filter((e) => !existingIds.has(e.id));
      const merged = [...newOnes, ...prev].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return merged;
    });

    let restoredWorship = false;
    if (parsed.worship) {
      const incoming = parsed.worship;
      restoredWorship = true;
      setWorship((prev) => {
        const mergedFridays = Array.from(
          new Set([
            ...(prev.kahf.completedFridays ?? []),
            ...(incoming.kahf?.completedFridays ?? []),
          ])
        );
        const existingZikrIds = new Set(prev.zikrItems.map((z) => z.id));
        const extraZikr = Array.isArray(incoming.zikrItems)
          ? incoming.zikrItems.filter((z) => !existingZikrIds.has(z.id))
          : [];
        const mergedZikrItems = prev.zikrItems
          .map((item) => {
            const match = incoming.zikrItems?.find((z) => z.id === item.id);
            return match && item.count === 0 && match.count > 0
              ? { ...item, count: match.count }
              : item;
          })
          .concat(extraZikr);

        return {
          ...prev,
          zikrItems: mergedZikrItems,
          todayZikrTotal: Math.max(prev.todayZikrTotal, incoming.todayZikrTotal ?? 0),
          lifetimeZikrTotal: Math.max(
            prev.lifetimeZikrTotal,
            incoming.lifetimeZikrTotal ?? 0
          ),
          namazHistory: {
            ...(incoming.namazHistory ?? {}),
            ...prev.namazHistory,
          },
          kahf: {
            ...prev.kahf,
            completedFridays: mergedFridays,
          },
        };
      });
    }

    return { importedCount: parsed.entries.length, restoredWorship };
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-gradient-to-b from-[#F4F7F3] via-[#F7F6F2] to-[#F3EFE8] text-[#1C2420] transition-colors duration-200 dark:from-[#0E1512] dark:via-[#111614] dark:to-[#131513] dark:text-[#EBEAE4]">
      <TopBar
        language={settings.language}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenComposer={() => handleOpenComposer('tadabbur')}
        onOpenLetterComposer={() => handleOpenComposer('letter_to_allah')}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <SideMenuDrawer
        isOpen={menuOpen}
        language={settings.language}
        theme={settings.theme}
        activeTab={activeTab}
        widgetEnabled={settings.widget.enabled}
        entries={entries}
        isPrivacyUnlocked={isPrivacyUnlocked}
        hasPrivacyPin={Boolean(settings.privacy.pinHash)}
        worshipSummary={{
          todayZikrTotal,
          todayNamazDone,
          isFridayKahfDone,
          inKahfWindow,
          hijriShort: todayHijriLabel,
          nextPrayerLabel: `${tp.prayer[nextPrayerInfo.key]} · ${formatPrayerClock(nextPrayerInfo.time)}`,
        }}
        ambient={{
          isPlaying: ambient.isPlaying,
          sound: ambient.sound,
          customTrackName: ambient.customTrackName,
          onTogglePlay: ambient.togglePlay,
        }}
        onClose={() => setMenuOpen(false)}
        onSelectTab={setActiveTab}
        onOpenWorshipSection={handleOpenWorshipSection}
        onOpenComposerCategory={(cat) => handleOpenComposer(cat)}
        onBrowseJournalFilter={(nextFilter) => {
          setJournalFilter(nextFilter);
          setActiveTab('journal');
        }}
        onToggleWidgetEnabled={handleToggleWidgetEnabled}
        onToggleTheme={() =>
          handleChangeTheme(settings.theme === 'light' ? 'dark' : 'light')
        }
        onToggleLanguage={() =>
          handleChangeLanguage(settings.language === 'en' ? 'ur' : 'en')
        }
      />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-9 md:pb-16">
        {activeTab === 'today' && (
          <div className="space-y-10">
            {/* Serene Editorial Greeting + Arabic Title with Harakaat */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-[#5E6A63] dark:text-[#9CA7A1]">
                  {formatTodayHeading(now, settings.language)} · {todayHijriLabel} ·{' '}
                  {t.windows[windowInfo.label] ?? windowInfo.label}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                  <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#1C2420] dark:text-[#F4F2EC]">
                    Wa&rsquo;i &amp; Qana&rsquo;ah
                  </h1>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl sm:text-3xl text-[#2E4A3E] dark:text-[#D5BE9C]"
                  >
                    وَعْيٌ وَقَنَاعَةٌ
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                <AmbientSoundControl
                  language={settings.language}
                  align="auto"
                  isPlaying={ambient.isPlaying}
                  sound={ambient.sound}
                  volume={ambient.volume}
                  customTrackName={ambient.customTrackName}
                  onTogglePlay={ambient.togglePlay}
                  onSelectSound={ambient.selectSound}
                  onSelectCustomFile={ambient.selectCustomAudioFile}
                  onChangeVolume={ambient.setVolume}
                />

                <button
                  type="button"
                  onClick={() =>
                    handleChangeLanguage(settings.language === 'en' ? 'ur' : 'en')
                  }
                  aria-label={t.settings.languageHeading}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#35403A] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#CBD3CE] dark:hover:bg-white/5 whitespace-nowrap"
                >
                  <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className={settings.language === 'en' ? 'font-urdu text-sm leading-none' : ''}>
                    {settings.language === 'en' ? 'اُردُو' : 'English'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleChangeTheme(settings.theme === 'light' ? 'dark' : 'light')
                  }
                  aria-label={
                    settings.theme === 'light'
                      ? t.actions.nightQuiet
                      : t.actions.daylight
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#1C2420]/12 px-3.5 py-2 text-xs font-medium text-[#35403A] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#CBD3CE] dark:hover:bg-white/5 whitespace-nowrap"
                >
                  {settings.theme === 'light' ? (
                    <>
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.actions.nightQuiet}</span>
                    </>
                  ) : (
                    <>
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.actions.daylight}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Subtle Install Strip (only shown on installable mobile/desktop browsers) */}
            <PWAInstallBanner
              language={settings.language}
              onOpenSettingsTab={() => setActiveTab('settings')}
            />

            {/* Scheduled Auto-Backup Due Banner */}
            {entries.length > 0 &&
              !autoBackupBannerDismissed &&
              isAutoBackupDue(trialPack.backupFrequency, trialPack.lastAutoBackupAt) && (
                <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1F6A52]/25 bg-[#1F6A52]/[0.07] px-4 py-3 text-xs dark:border-[#7FD1B2]/25 dark:bg-[#7FD1B2]/[0.09]">
                  <div>
                    <p className="font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                      {tp.backup.dueBannerTitle}
                    </p>
                    <p className="text-[#4F5A54] dark:text-[#AAB5AE]">
                      {tp.backup.dueBannerBody}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleExportBackup()}
                      className="min-h-[36px] rounded-xl bg-[#1F6A52] px-3.5 font-semibold text-white dark:bg-[#7FD1B2] dark:text-[#111614]"
                    >
                      {tp.backup.dueBannerAction}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoBackupBannerDismissed(true)}
                      aria-label={t.actions.close}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5E6A63] hover:bg-[#1C2420]/5"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </section>
              )}

            {/* Prayer-Time Arrival Reminder Banner */}
            {showPrayerReminderBanner && activePrayerReminder && (
              <section
                aria-label={tp.prayer.heading}
                className="rounded-2xl border border-[#1F6A52]/25 bg-gradient-to-r from-[#1F6A52]/12 via-[#1E6E68]/8 to-[#FCFBF8] p-4 sm:p-5 dark:border-[#7FD1B2]/25 dark:from-[#7FD1B2]/12 dark:via-[#7AD4CC]/6 dark:to-[#171D1A]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F6A52]/15 text-[#1F6A52] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]">
                      <Compass className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                        {settings.language === 'ur'
                          ? `${tp.prayer[activePrayerReminder.key]} کا وقت ہو گیا ہے`
                          : `Time for ${tp.prayer[activePrayerReminder.key]}`}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
                        {trialPack.cityName} · {formatPrayerClock(activePrayerReminder.time)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenWorshipSection('namaz')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1F6A52] px-3.5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#185642] dark:bg-[#7FD1B2] dark:text-[#111614] dark:hover:bg-[#99DFC4] whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.worship.tabNamaz}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenWorshipSection('prayer')}
                      className="inline-flex min-h-[40px] items-center rounded-xl border border-[#1F6A52]/25 px-3 py-2 text-xs font-medium text-[#1F6A52] transition-colors hover:bg-[#1F6A52]/10 dark:border-[#7FD1B2]/25 dark:text-[#7FD1B2] dark:hover:bg-[#7FD1B2]/10 whitespace-nowrap"
                    >
                      {tp.hubTabs.prayer}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDismissedPrayerKeys((prev) =>
                          prev.includes(activePrayerReminder.reminderId)
                            ? prev
                            : [...prev, activePrayerReminder.reminderId]
                        )
                      }
                      aria-label={t.actions.close}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Automatic Friday Surah Al-Kahf Reminder Banner */}
            {showKahfBanner && (
              <section
                aria-label={t.worship.kahfHeading}
                className="rounded-2xl border border-[#B37D2E]/30 bg-gradient-to-r from-[#C4882E]/14 via-[#E7BE74]/10 to-[#FCFBF8] p-4 sm:p-5 dark:border-[#E7BE74]/30 dark:from-[#E7BE74]/14 dark:via-[#C4882E]/8 dark:to-[#171D1A]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B37D2E]/15 text-[#9A651D] dark:bg-[#E7BE74]/15 dark:text-[#E7BE74]">
                      <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#9A651D] dark:text-[#E7BE74]">
                          {t.worship.kahfFridayNowBadge}
                        </span>
                        <span aria-hidden="true" className="text-[#8A948E]">
                          ·
                        </span>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-base leading-none text-[#9A651D] dark:text-[#E7BE74]"
                        >
                          سُورَةُ الْكَهْفِ
                        </span>
                      </div>
                      <p className="mt-1 font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                        {t.worship.kahfHeading}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
                        {t.worship.kahfVirtueQuote}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleMarkKahfDoneFromBanner}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#A06B22] px-3.5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#895A1B] dark:bg-[#E7BE74] dark:text-[#161C19] dark:hover:bg-[#EED091] whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.worship.kahfMarkDone}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenWorshipSection('kahf')}
                      className="inline-flex min-h-[40px] items-center rounded-xl border border-[#A06B22]/25 px-3 py-2 text-xs font-medium text-[#9A651D] transition-colors hover:bg-[#A06B22]/10 dark:border-[#E7BE74]/25 dark:text-[#E7BE74] dark:hover:bg-[#E7BE74]/10 whitespace-nowrap"
                    >
                      {t.actions.open}
                    </button>
                    <button
                      type="button"
                      onClick={() => setKahfBannerDismissed(true)}
                      aria-label={t.actions.close}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Gentle Interval Zikr Reminder Banner */}
            {zikrBannerDue && (
              <section
                aria-label={t.worship.zikrReminderHeading}
                className="rounded-2xl border border-[#1F6A52]/25 bg-gradient-to-r from-[#1F6A52]/12 via-[#1E6E68]/8 to-[#FCFBF8] p-4 sm:p-5 dark:border-[#7FD1B2]/25 dark:from-[#7FD1B2]/12 dark:via-[#7AD4CC]/6 dark:to-[#171D1A]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F6A52]/15 text-[#1F6A52] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]">
                      <Bell className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                        {t.worship.zikrReminderActiveBannerTitle}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
                        {t.worship.zikrReminderActiveBannerBody}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleStartZikrFromReminder}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1F6A52] px-3.5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#185642] dark:bg-[#7FD1B2] dark:text-[#111614] dark:hover:bg-[#99DFC4] whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.worship.zikrReminderStartNow}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDismissZikrReminder}
                      className="inline-flex min-h-[40px] items-center rounded-xl border border-[#1C2420]/12 px-3 py-2 text-xs font-medium text-[#4F5A54] transition-colors hover:bg-[#1C2420]/5 dark:border-white/12 dark:text-[#AAB5AE] dark:hover:bg-white/5 whitespace-nowrap"
                    >
                      {t.worship.zikrReminderDismiss}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Tonight's 10 PM Namaz & Azkar Summary Banner */}
            {showDailyReportBanner && (
              <section
                aria-label={t.worship.dailyReportBannerTitle}
                className="rounded-2xl border border-[#5A4E82]/25 bg-gradient-to-r from-[#5A4E82]/12 via-[#2D5D88]/8 to-[#FCFBF8] p-4 sm:p-5 dark:border-[#BEB0E8]/25 dark:from-[#BEB0E8]/12 dark:via-[#8DC0EC]/8 dark:to-[#171D1A]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5A4E82]/15 text-[#5A4E82] dark:bg-[#BEB0E8]/15 dark:text-[#BEB0E8]">
                      <MoonStar className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                        {t.worship.dailyReportBannerTitle}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE] tabular-nums">
                        {settings.language === 'ur'
                          ? `آج آپ نے ${todayNamazDone}/5 نمازیں ادا کیں اور ${todayZikrTotal} اذکار گنے۔`
                          : `You offered ${todayNamazDone}/5 prayers and counted ${todayZikrTotal} azkar today.`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setMuhasabahOpen(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#5A4E82] px-3.5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19] whitespace-nowrap"
                    >
                      <span>{tp.muhasabah.ctaLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenWorshipSection('namaz')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#5A4E82]/30 px-3.5 py-2 text-xs font-semibold text-[#5A4E82] transition-colors hover:bg-[#5A4E82]/10 dark:border-[#BEB0E8]/30 dark:text-[#BEB0E8] whitespace-nowrap"
                    >
                      <span>{t.worship.dailyReportOpenTracker}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDailyReportDismissedDate(todayDateKey)}
                      aria-label={t.actions.close}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Focal Visual Anchor: 3-Hour Rotating Homepage Reflection Widget */}
            <ReflectionWidget
              language={settings.language}
              widgetEnabled={settings.widget.enabled}
              entry={activeWidgetEntry}
              windowInfo={windowInfo}
              countdownFormatted={countdown.formatted}
              progressPercent={countdown.progressPercent}
              rotationHours={settings.widget.rotationHours}
              isPinned={
                Boolean(
                  activeWidgetEntry &&
                    settings.widget.pinnedEntryId === activeWidgetEntry.id
                )
              }
              manualOffset={manualOffset}
              eligibleCount={eligibleEntries.length}
              onToggleWidgetEnabled={handleToggleWidgetEnabled}
              onStepPrevious={() => setManualOffset((prev) => prev - 1)}
              onStepNext={() => setManualOffset((prev) => prev + 1)}
              onResetToCurrentWindow={() => setManualOffset(0)}
              onTogglePin={handleTogglePin}
              onOpenEntry={(entry) => {
                if (entry.isPrivate && !isPrivacyUnlocked) {
                  setJournalFilter('private');
                  setActiveTab('journal');
                  handleRequestUnlock();
                  return;
                }
                setSelectedEntryId(entry.id);
              }}
              onWriteFirstEntry={() => handleOpenComposer('tadabbur')}
            />

            {/* Nightly Muhasabah Check-in Card (Always visible on home page) */}
            <section
              aria-label={tp.muhasabah.modalTitle}
              className="rounded-2xl border border-[#5A4E82]/22 bg-gradient-to-r from-[#5A4E82]/[0.09] via-[#5A4E82]/[0.04] to-[#FCFBF8] p-4 sm:p-5 dark:border-[#BEB0E8]/22 dark:from-[#BEB0E8]/[0.12] dark:via-[#BEB0E8]/[0.05] dark:to-[#171D1A]"
            >
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5A4E82]/15 text-[#5A4E82] dark:bg-[#BEB0E8]/15 dark:text-[#BEB0E8]">
                    <MoonStar className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                        {tp.muhasabah.modalTitle}
                      </h2>
                      {trialPack.lastMuhasabahDateKey === todayDateKey && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F6A52] dark:text-[#7FD1B2]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{tp.muhasabah.completedTodayBadge}</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
                      {tp.muhasabah.modalSubtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMuhasabahOpen(true)}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#5A4E82] px-4 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19] dark:hover:bg-[#CFC4F0] whitespace-nowrap"
                >
                  <MoonStar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tp.muhasabah.ctaLabel}</span>
                </button>
              </div>
            </section>

            {/* Daily Worship Strip — Zikr, Namaz, Surah Al-Kahf, Adhkar, Prayer & Qibla, Hijri Calendar */}
            <section aria-label={t.worship.heading} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {/* Daily Zikr Quick Card */}
              <button
                type="button"
                onClick={() => handleOpenWorshipSection('zikr')}
                className="group flex flex-col justify-between rounded-2xl border border-[#1F6A52]/20 bg-[#1F6A52]/[0.07] p-5 text-start transition-colors hover:border-[#1F6A52]/40 hover:bg-[#1F6A52]/[0.11] dark:border-[#7FD1B2]/20 dark:bg-[#7FD1B2]/[0.09] dark:hover:border-[#7FD1B2]/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F6A52]/15 text-[#1F6A52] dark:bg-[#7FD1B2]/15 dark:text-[#7FD1B2]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-display text-2xl font-semibold tabular-nums text-[#1F6A52] dark:text-[#7FD1B2]">
                    {todayZikrTotal}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {t.worship.todayCardZikrTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4F5A54] dark:text-[#AAB5AE]">
                    {t.worship.zikrTodayTotal} · {t.worship.todayTapToOpen}
                  </p>
                </div>
              </button>

              {/* Namaz Today Quick Card */}
              <button
                type="button"
                onClick={() => handleOpenWorshipSection('namaz')}
                className="group flex flex-col justify-between rounded-2xl border border-[#2D5D88]/20 bg-[#2D5D88]/[0.07] p-5 text-start transition-colors hover:border-[#2D5D88]/40 hover:bg-[#2D5D88]/[0.11] dark:border-[#8DC0EC]/20 dark:bg-[#8DC0EC]/[0.09] dark:hover:border-[#8DC0EC]/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#2D5D88]/15 text-[#2D5D88] dark:bg-[#8DC0EC]/15 dark:text-[#8DC0EC]">
                    <MoonStar className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span
                    dir="ltr"
                    className="font-display text-2xl font-semibold tabular-nums text-[#2D5D88] dark:text-[#8DC0EC]"
                  >
                    {todayNamazDone}/5
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {t.worship.todayCardNamazTitle}
                  </p>
                  <div
                    aria-hidden="true"
                    className="mt-2 grid grid-cols-5 gap-1"
                  >
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-colors ${
                          idx < todayNamazDone
                            ? 'bg-[#2D5D88] dark:bg-[#8DC0EC]'
                            : 'bg-[#2D5D88]/20 dark:bg-[#8DC0EC]/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </button>

              {/* Friday Surah Al-Kahf Quick Card */}
              <button
                type="button"
                onClick={() => handleOpenWorshipSection('kahf')}
                className="group flex flex-col justify-between rounded-2xl border border-[#B37D2E]/22 bg-[#C4882E]/[0.09] p-5 text-start transition-colors hover:border-[#B37D2E]/45 hover:bg-[#C4882E]/[0.14] dark:border-[#E7BE74]/22 dark:bg-[#E7BE74]/[0.09] dark:hover:border-[#E7BE74]/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#B37D2E]/15 text-[#A06B22] dark:bg-[#E7BE74]/15 dark:text-[#E7BE74]">
                    <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-[#A06B22] dark:text-[#E7BE74]">
                    {isFridayKahfDone
                      ? t.worship.todayCompleted
                      : inKahfWindow
                        ? t.worship.todayRemaining
                        : t.worship.todayTapToOpen}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {t.worship.todayCardKahfTitle}
                  </p>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="mt-0.5 font-arabic text-sm text-[#A06B22] dark:text-[#E7BE74]"
                  >
                    سُورَةُ الْكَهْفِ
                  </p>
                </div>
              </button>

              {/* Morning & Evening Adhkar Quick Card */}
              <button
                type="button"
                onClick={() => handleOpenWorshipSection('adhkar')}
                className="group flex flex-col justify-between rounded-2xl border border-[#1E6E68]/20 bg-[#1E6E68]/[0.06] p-5 text-start transition-colors hover:border-[#1E6E68]/40 hover:bg-[#1E6E68]/[0.1] dark:border-[#7AD4CC]/20 dark:bg-[#7AD4CC]/[0.08] dark:hover:border-[#7AD4CC]/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E6E68]/15 text-[#1E6E68] dark:bg-[#7AD4CC]/15 dark:text-[#7AD4CC]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-[#1E6E68] dark:text-[#7AD4CC]">
                    {t.worship.todayTapToOpen}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {tp.hubTabs.adhkar}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4F5A54] dark:text-[#AAB5AE]">
                    {tp.adhkar.morning} · {tp.adhkar.evening}
                  </p>
                </div>
              </button>

              {/* Local Prayer Times & Qibla Quick Card */}
              <button
                type="button"
                onClick={() => handleOpenWorshipSection('prayer')}
                className="group flex flex-col justify-between rounded-2xl border border-[#1F6A52]/20 bg-[#1F6A52]/[0.05] p-5 text-start transition-colors hover:border-[#1F6A52]/40 hover:bg-[#1F6A52]/[0.09] dark:border-[#7FD1B2]/20 dark:bg-[#7FD1B2]/[0.07] dark:hover:border-[#7FD1B2]/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F6A52]/14 text-[#1F6A52] dark:bg-[#7FD1B2]/14 dark:text-[#7FD1B2]">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#1F6A52] dark:text-[#7FD1B2]">
                    {formatPrayerClock(nextPrayerInfo.time)}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {tp.hubTabs.prayer}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4F5A54] dark:text-[#AAB5AE]">
                    {tp.prayer.nextPrayerLabel}: {tp.prayer[nextPrayerInfo.key]} · {trialPack.cityName}
                  </p>
                </div>
              </button>

              {/* Hijri Date & Monthly Worship Calendar Quick Card */}
              <button
                type="button"
                onClick={() => handleOpenWorshipSection('calendar')}
                className="group flex flex-col justify-between rounded-2xl border border-[#2D5D88]/20 bg-[#2D5D88]/[0.05] p-5 text-start transition-colors hover:border-[#2D5D88]/40 hover:bg-[#2D5D88]/[0.09] dark:border-[#8DC0EC]/20 dark:bg-[#8DC0EC]/[0.07] dark:hover:border-[#8DC0EC]/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#2D5D88]/14 text-[#2D5D88] dark:bg-[#8DC0EC]/14 dark:text-[#8DC0EC]">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-[#2D5D88] dark:text-[#8DC0EC]">
                    {t.worship.todayTapToOpen}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display text-lg font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {tp.hubTabs.calendar}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4F5A54] dark:text-[#AAB5AE]">
                    {todayHijriLabel}
                  </p>
                </div>
              </button>
            </section>

            {/* Spiritual Pillars — Quick Write Entry Points */}
            <section aria-labelledby="pillars-heading" className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2
                    id="pillars-heading"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]"
                  >
                    {t.today.pillarsHeading}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#5E6A63] dark:text-[#9CA7A1]">
                    {t.today.pillarsSubheading}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {CATEGORY_LIST.map((cat) => {
                  const isLetterCat = cat.id === 'letter_to_allah';
                  const hasPin = Boolean(settings.privacy.pinHash);
                  const count = isLetterCat
                    ? entries.filter((e) => e.category === 'letter_to_allah').length
                    : visibleEntries.filter((e) => e.category === cat.id).length;
                  const catTr = t.categories[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleOpenComposer(cat.id)}
                      className={`group flex flex-col justify-between rounded-2xl border border-[#1C2420]/10 p-5 text-start transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1C2420]/25 dark:border-white/10 dark:hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6A52] ${cat.subtleSurfaceClass}`}
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            dir="rtl"
                            lang="ar"
                            className={`font-arabic text-xl ${cat.accentTextClass}`}
                          >
                            {cat.arabicLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-[#5E6A63] tabular-nums dark:text-[#AAB5AE]">
                            {isLetterCat && (
                              <Lock
                                className="h-3 w-3 text-[#5A4E82] dark:text-[#BEB0E8]"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {!isLetterCat || isPrivacyUnlocked || !hasPin
                                ? `${count} ${count === 1 ? t.today.noteSingular : t.today.notePlural}`
                                : t.privacy.label}
                            </span>
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                          {catTr.label}
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-[#4F5A54] dark:text-[#AAB5AE]">
                          {catTr.description}
                        </p>
                      </div>

                      <div className={`mt-4 flex items-center gap-1.5 text-xs font-semibold ${cat.accentTextClass}`}>
                        <Plus className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                        <span>{t.today.writeNote}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Recent Reflections Strip */}
            {recentEntries.length > 0 && (
              <section aria-labelledby="recent-heading" className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2
                    id="recent-heading"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]"
                  >
                    {t.today.recentHeading}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('journal')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#2E4A3E] hover:underline underline-offset-4 dark:text-[#D5BE9C] whitespace-nowrap"
                  >
                    <span>{t.actions.openFullJournal}</span>
                    <ArrowRight
                      className="h-4 w-4 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="divide-y divide-[#1C2420]/10 rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] dark:divide-white/10 dark:border-white/10 dark:bg-[#171D1A]">
                  {recentEntries.map((entry) => {
                    const cat = CATEGORY_REGISTRY[entry.category];
                    const catTr = t.categories[entry.category];
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setSelectedEntryId(entry.id)}
                        className="flex w-full flex-col gap-1 px-5 py-4 text-start transition-colors hover:bg-[#1C2420]/[0.02] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 dark:hover:bg-white/[0.02]"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#647069] dark:text-[#9AA69F]">
                            <span className={`font-semibold ${cat.accentTextClass}`}>
                              {catTr.label}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatEntryDate(entry.createdAt, settings.language)}</span>
                          </div>
                          <p className="mt-1 truncate font-display wq-read-title font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                            {entry.title || entry.body}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#5E6A63] dark:text-[#9CA7A1]">
                          {t.actions.read}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'worship' && (
          <WorshipView
            language={settings.language}
            worship={worship}
            initialSection={worshipSection}
            now={now}
            companionSettings={trialPack}
            onUpdateWorship={setWorship}
            onUpdateCompanionSettings={setTrialPack}
            onSaveAyahToTadabbur={handleSaveAyahToTadabbur}
            onOpenMuhasabah={() => setMuhasabahOpen(true)}
          />
        )}

        {activeTab === 'journal' && (
          <JournalView
            language={settings.language}
            entries={entries}
            isPrivacyUnlocked={isPrivacyUnlocked}
            hasPrivacyPin={Boolean(settings.privacy.pinHash)}
            activeFilter={journalFilter}
            onChangeFilter={setJournalFilter}
            onRequestUnlock={handleRequestUnlock}
            onLockPrivate={handleLockPrivate}
            onOpenEntry={(entry) => setSelectedEntryId(entry.id)}
            onOpenComposerWithCategory={(cat, isPrivateDefault) =>
              handleOpenComposer(cat, isPrivateDefault)
            }
            onClearStarters={handleClearStarters}
            trialPackEnabled={true}
            showVoiceUpgrades={true}
            showTagsAndHeart={true}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleView
            language={settings.language}
            schedule={todaySchedule}
            widgetSettings={settings.widget}
            countdownFormatted={countdown.formatted}
            onUpdateWidgetSettings={handleUpdateWidgetSettings}
            onOpenEntry={(entry) => {
              if (entry.isPrivate && !isPrivacyUnlocked) {
                setJournalFilter('private');
                setActiveTab('journal');
                handleRequestUnlock();
                return;
              }
              setSelectedEntryId(entry.id);
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            entries={entries}
            settings={settings}
            isPrivacyUnlocked={isPrivacyUnlocked}
            privacyNotice={privacyNotice}
            ambient={{
              isPlaying: ambient.isPlaying,
              sound: ambient.sound,
              volume: ambient.volume,
              customTrackName: ambient.customTrackName,
              onTogglePlay: ambient.togglePlay,
              onSelectSound: ambient.selectSound,
              onSelectCustomFile: ambient.selectCustomAudioFile,
              onChangeVolume: ambient.setVolume,
            }}
            onChangeTheme={handleChangeTheme}
            onChangeLanguage={handleChangeLanguage}
            onChangeFontScale={handleChangeFontScale}
            onUpdateWidgetSettings={handleUpdateWidgetSettings}
            onUpdatePrivacySettings={handleUpdatePrivacySettings}
            onOpenPrivacyPinModal={(mode) => setPinModalMode(mode)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            getBackupJson={getBackupJson}
            companionSettings={trialPack}
            onUpdateCompanionSettings={setTrialPack}
          />
        )}
      </main>

      <BottomNav
        language={settings.language}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      <EntryComposerModal
        language={settings.language}
        isOpen={composerOpen}
        initialCategory={composerCategory}
        initialPrivate={composerInitialPrivate}
        showPrivateOnWidget={settings.privacy.showPrivateOnWidget}
        editingEntry={editingEntry}
        trialPackEnabled={true}
        showTagsAndHeart={true}
        showPhotos={true}
        showVoiceUpgrades={true}
        prefillData={composerPrefill}
        ambientControl={{
          isPlaying: ambient.isPlaying,
          sound: ambient.sound,
          volume: ambient.volume,
          customTrackName: ambient.customTrackName,
          onTogglePlay: ambient.togglePlay,
          onSelectSound: ambient.selectSound,
          onSelectCustomFile: ambient.selectCustomAudioFile,
          onChangeVolume: ambient.setVolume,
        }}
        onClose={() => {
          setComposerOpen(false);
          setEditingEntry(null);
          setComposerInitialPrivate(false);
          setComposerPrefill(null);
        }}
        onSave={handleSaveEntry}
      />

      <EntryDetailModal
        language={settings.language}
        entry={selectedEntry}
        showPrivateOnWidget={settings.privacy.showPrivateOnWidget}
        trialPackEnabled={true}
        showPhotos={true}
        showQuoteCard={true}
        showVoiceUpgrades={true}
        voiceNotesLocked={
          trialPack.lockVoiceNotesWhenLocked &&
          Boolean(selectedEntry?.isPrivate) &&
          !isPrivacyUnlocked
        }
        onOpenQuoteCard={(entry) => setQuoteCardEntry(entry)}
        onRenameVoiceNote={handleRenameVoiceNote}
        onClose={() => setSelectedEntryId(null)}
        onEdit={handleEditEntry}
        onDelete={handleDeleteEntry}
        onToggleFavorite={handleToggleFavorite}
        onToggleWidgetInclusion={handleToggleWidgetInclusion}
        onTogglePrivacy={handleTogglePrivacy}
      />

      <PrivacyPinModal
        language={settings.language}
        mode={pinModalMode}
        pinHash={settings.privacy.pinHash}
        pinSalt={settings.privacy.pinSalt}
        biometricEnabled={
          trialPack.biometricEnabled && Boolean(trialPack.biometricCredentialId)
        }
        onBiometricUnlock={
          trialPack.biometricCredentialId
            ? () => verifyBiometricCredential(trialPack.biometricCredentialId!)
            : undefined
        }
        onClose={() => setPinModalMode(null)}
        onUnlocked={() => setIsPrivacyUnlocked(true)}
        onPinUpdated={handlePinUpdated}
      />

      <NightlyMuhasabahModal
        language={settings.language}
        isOpen={muhasabahOpen}
        onClose={() => setMuhasabahOpen(false)}
        onSaveCheckIn={(data) => {
          handleSaveEntry(data);
          setTrialPack((prev) => ({ ...prev, lastMuhasabahDateKey: todayDateKey }));
        }}
      />

      <QuoteCardModal
        language={settings.language}
        entry={quoteCardEntry}
        onClose={() => setQuoteCardEntry(null)}
      />

      <OfflineIndicator language={settings.language} />
    </div>
  );
}

export default App;
