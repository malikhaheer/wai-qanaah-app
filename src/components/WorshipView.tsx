import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpenCheck,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  MoonStar,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { getTranslations } from '../i18n/translations';
import {
  countCompletedPrayers,
  createEmptyNamazRecord,
  getFridayKeyForDate,
  getLocalDateKey,
  isSurahKahfWindow,
  PRAYER_ORDER,
} from '../storage/worshipRepository';
import { AdhkarPanel } from '../trialPack/AdhkarPanel';
import { DEFAULT_TRIAL_PACK_SETTINGS, TrialPackSettings } from '../trialPack/packConfig';
import { PrayerQiblaPanel } from '../trialPack/PrayerQiblaPanel';
import { SurahKahfReader } from '../trialPack/SurahKahfReader';
import { getTrialPackTranslations } from '../trialPack/trialPackTranslations';
import { KahfAyah } from '../trialPack/trialPackTypes';
import { WorshipCalendarPanel } from '../trialPack/WorshipCalendarPanel';
import {
  AppLanguage,
  PrayerId,
  PrayerStatus,
  WorshipState,
  ZikrItem,
} from '../types/journal';
import {
  getNativeNotificationPermission,
  NativeNotifStatus,
  requestNativeNotificationPermission,
  sendNativeTestNotification,
} from '../utils/nativeWidgetBridge';

export type WorshipSection =
  | 'zikr'
  | 'adhkar'
  | 'namaz'
  | 'prayer'
  | 'kahf'
  | 'calendar';

interface WorshipViewProps {
  language: AppLanguage;
  worship: WorshipState;
  initialSection?: WorshipSection;
  now?: Date;
  companionSettings?: TrialPackSettings;
  onUpdateWorship: (updater: (prev: WorshipState) => WorshipState) => void;
  onUpdateCompanionSettings?: (
    updater: (prev: TrialPackSettings) => TrialPackSettings
  ) => void;
  onSaveAyahToTadabbur?: (ayah: KahfAyah) => void;
  onOpenMuhasabah?: () => void;
}

const PRAYER_ACCENTS: Record<
  PrayerId,
  { surface: string; border: string; text: string }
> = {
  fajr: {
    surface: 'bg-[#2D5D88]/[0.06] dark:bg-[#8DC0EC]/[0.08]',
    border: 'border-[#2D5D88]/20 dark:border-[#8DC0EC]/25',
    text: 'text-[#2D5D88] dark:text-[#8DC0EC]',
  },
  dhuhr: {
    surface: 'bg-[#B37D2E]/[0.07] dark:bg-[#E7BE74]/[0.08]',
    border: 'border-[#B37D2E]/22 dark:border-[#E7BE74]/25',
    text: 'text-[#9A651D] dark:text-[#E7BE74]',
  },
  asr: {
    surface: 'bg-[#1F6A52]/[0.07] dark:bg-[#7FD1B2]/[0.08]',
    border: 'border-[#1F6A52]/20 dark:border-[#7FD1B2]/25',
    text: 'text-[#1F6A52] dark:text-[#7FD1B2]',
  },
  maghrib: {
    surface: 'bg-[#9A4B3C]/[0.07] dark:bg-[#EB9E8F]/[0.08]',
    border: 'border-[#9A4B3C]/22 dark:border-[#EB9E8F]/25',
    text: 'text-[#9A4B3C] dark:text-[#EB9E8F]',
  },
  isha: {
    surface: 'bg-[#5A4E82]/[0.07] dark:bg-[#BEB0E8]/[0.08]',
    border: 'border-[#5A4E82]/22 dark:border-[#BEB0E8]/25',
    text: 'text-[#5A4E82] dark:text-[#BEB0E8]',
  },
};

export const WorshipView: React.FC<WorshipViewProps> = ({
  language,
  worship,
  initialSection = 'zikr',
  now: nowProp,
  companionSettings = DEFAULT_TRIAL_PACK_SETTINGS,
  onUpdateWorship,
  onUpdateCompanionSettings,
  onSaveAyahToTadabbur,
  onOpenMuhasabah,
}) => {
  const [section, setSection] = useState<WorshipSection>(initialSection);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    getLocalDateKey()
  );
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);
  const [customArabic, setCustomArabic] = useState('');
  const [customTranslit, setCustomTranslit] = useState('');
  const [customMeaning, setCustomMeaning] = useState('');
  const [customTarget, setCustomTarget] = useState('33');
  const [customStartCount, setCustomStartCount] = useState('');
  const [manualCountInput, setManualCountInput] = useState('');
  const [manualAddedNote, setManualAddedNote] = useState<string | null>(null);
  const [undoStacks, setUndoStacks] = useState<Record<string, number[]>>({});
  const [notifStatus, setNotifStatus] = useState<NativeNotifStatus>('unsupported');
  const [testSentFeedback, setTestSentFeedback] = useState(false);
  const [zikrBurstKey, setZikrBurstKey] = useState(0);
  const [namazBurstKey, setNamazBurstKey] = useState(0);
  const prevZikrCompletionRef = useRef<{ id: string; reached: boolean } | null>(null);
  const prevNamazFullRef = useRef<{ dateKey: string; full: boolean } | null>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    let active = true;
    void getNativeNotificationPermission().then((status) => {
      if (active) setNotifStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const t = getTranslations(language);
  const tp = getTrialPackTranslations(language);
  const isUrdu = language === 'ur';
  const todayKey = getLocalDateKey();
  const now = nowProp ?? new Date();
  const inKahfWindow = isSurahKahfWindow(now);
  const fridayKey = getFridayKeyForDate(now);
  const isKahfDoneThisFriday = worship.kahf.completedFridays.includes(fridayKey);

  const activeZikr = useMemo(
    () =>
      worship.zikrItems.find((item) => item.id === worship.activeZikrId) ??
      worship.zikrItems[0],
    [worship.zikrItems, worship.activeZikrId]
  );

  const applyZikrDelta = (delta: number) => {
    if (!activeZikr || delta <= 0) return;
    const nextCount = activeZikr.count + delta;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      if (nextCount >= activeZikr.target && activeZikr.count < activeZikr.target) {
        navigator.vibrate([22, 45, 22]);
      } else {
        navigator.vibrate(12);
      }
    }

    setUndoStacks((prev) => ({
      ...prev,
      [activeZikr.id]: [...(prev[activeZikr.id] ?? []).slice(-19), delta],
    }));

    onUpdateWorship((prev) => {
      const sameDay = prev.todayZikrDate === todayKey;
      return {
        ...prev,
        todayZikrDate: todayKey,
        todayZikrTotal: (sameDay ? prev.todayZikrTotal : 0) + delta,
        lifetimeZikrTotal: prev.lifetimeZikrTotal + delta,
        zikrReminder: {
          ...prev.zikrReminder,
          lastRemindedAt: Date.now(),
        },
        zikrItems: prev.zikrItems.map((item) =>
          item.id === activeZikr.id ? { ...item, count: item.count + delta } : item
        ),
      };
    });
  };

  const handleTapZikr = () => {
    applyZikrDelta(1);
  };

  const handleAddManualZikr = (delta: number) => {
    const cleanDelta = Math.max(1, Math.min(50000, Math.floor(delta)));
    if (!activeZikr || !Number.isFinite(cleanDelta) || cleanDelta <= 0) return;
    applyZikrDelta(cleanDelta);
    setManualAddedNote(`+${cleanDelta} ${t.worship.handTasbihAddedToast}`);
    window.setTimeout(() => {
      setManualAddedNote(null);
    }, 2500);
  };

  const handleManualFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(manualCountInput, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    handleAddManualZikr(parsed);
    setManualCountInput('');
  };

  const handleUndoZikr = () => {
    if (!activeZikr || activeZikr.count <= 0) return;
    const itemStack = undoStacks[activeZikr.id] ?? [];
    const lastDelta = itemStack.length > 0 ? itemStack[itemStack.length - 1] : 1;
    const revertDelta = Math.min(activeZikr.count, Math.max(1, lastDelta));

    setUndoStacks((prev) => ({
      ...prev,
      [activeZikr.id]: itemStack.length > 0 ? itemStack.slice(0, -1) : [],
    }));

    onUpdateWorship((prev) => {
      const sameDay = prev.todayZikrDate === todayKey;
      const baseToday = sameDay ? prev.todayZikrTotal : 0;
      return {
        ...prev,
        todayZikrTotal: Math.max(0, baseToday - revertDelta),
        lifetimeZikrTotal: Math.max(0, prev.lifetimeZikrTotal - revertDelta),
        zikrItems: prev.zikrItems.map((item) =>
          item.id === activeZikr.id
            ? { ...item, count: Math.max(0, item.count - revertDelta) }
            : item
        ),
      };
    });
  };

  const handleResetZikr = () => {
    if (!activeZikr) return;
    setUndoStacks((prev) => ({ ...prev, [activeZikr.id]: [] }));
    onUpdateWorship((prev) => ({
      ...prev,
      zikrItems: prev.zikrItems.map((item) =>
        item.id === activeZikr.id ? { ...item, count: 0 } : item
      ),
    }));
  };

  const handleNextZikr = () => {
    const idx = worship.zikrItems.findIndex((i) => i.id === activeZikr?.id);
    const nextIdx = (idx + 1) % worship.zikrItems.length;
    const nextItem = worship.zikrItems[nextIdx];
    if (!nextItem) return;
    onUpdateWorship((prev) => ({ ...prev, activeZikrId: nextItem.id }));
  };

  const openCreateCustomForm = () => {
    setEditingCustomId(null);
    setCustomArabic('');
    setCustomTranslit('');
    setCustomMeaning('');
    setCustomTarget('33');
    setCustomStartCount('');
    setShowCustomForm(true);
  };

  const openEditCustomForm = (item: ZikrItem) => {
    setEditingCustomId(item.id);
    setCustomArabic(item.arabic === item.transliteration ? '' : item.arabic);
    setCustomTranslit(item.transliteration);
    setCustomMeaning(
      item.meaningEn === 'Personal Dhikr' && item.meaningUr === 'ذاتی ذکر'
        ? ''
        : isUrdu
          ? item.meaningUr
          : item.meaningEn
    );
    setCustomTarget(String(item.target));
    setCustomStartCount('');
    setShowCustomForm(true);
  };

  const closeCustomForm = () => {
    setShowCustomForm(false);
    setEditingCustomId(null);
  };

  const handleAddCustomZikr = (e: React.FormEvent) => {
    e.preventDefault();
    const translit = customTranslit.trim();
    if (!translit) return;
    const parsedTarget = Math.max(1, Math.min(100000, parseInt(customTarget, 10) || 33));

    if (editingCustomId) {
      onUpdateWorship((prev) => ({
        ...prev,
        zikrItems: prev.zikrItems.map((item) =>
          item.id === editingCustomId
            ? {
                ...item,
                arabic: customArabic.trim() || translit,
                transliteration: translit,
                meaningEn: customMeaning.trim() || 'Personal Dhikr',
                meaningUr: customMeaning.trim() || 'ذاتی ذکر',
                target: parsedTarget,
              }
            : item
        ),
      }));
    } else {
      const startDelta = Math.max(
        0,
        Math.min(50000, parseInt(customStartCount, 10) || 0)
      );
      const newItem: ZikrItem = {
        id: `zikr-custom-${Date.now()}`,
        arabic: customArabic.trim() || translit,
        transliteration: translit,
        meaningEn: customMeaning.trim() || 'Personal Dhikr',
        meaningUr: customMeaning.trim() || 'ذاتی ذکر',
        target: parsedTarget,
        count: startDelta,
        isCustom: true,
      };

      onUpdateWorship((prev) => {
        const sameDay = prev.todayZikrDate === todayKey;
        return {
          ...prev,
          todayZikrDate: todayKey,
          todayZikrTotal: (sameDay ? prev.todayZikrTotal : 0) + startDelta,
          lifetimeZikrTotal: prev.lifetimeZikrTotal + startDelta,
          zikrItems: [...prev.zikrItems, newItem],
          activeZikrId: newItem.id,
        };
      });
    }

    setCustomArabic('');
    setCustomTranslit('');
    setCustomMeaning('');
    setCustomTarget('33');
    setCustomStartCount('');
    setEditingCustomId(null);
    setShowCustomForm(false);
  };

  const handleDeleteCustomZikr = (id: string) => {
    onUpdateWorship((prev) => {
      const remaining = prev.zikrItems.filter((item) => item.id !== id);
      const safeRemaining = remaining.length > 0 ? remaining : prev.zikrItems;
      return {
        ...prev,
        zikrItems: safeRemaining,
        activeZikrId:
          prev.activeZikrId === id ? safeRemaining[0].id : prev.activeZikrId,
      };
    });
  };

  const handleRequestNotifications = async () => {
    const status = await requestNativeNotificationPermission();
    setNotifStatus(status);
  };

  const handleSendTestNotification = async () => {
    let status = notifStatus;
    if (status === 'prompt') {
      status = await requestNativeNotificationPermission();
      setNotifStatus(status);
    }
    if (status !== 'granted') return;

    const todayPrayersDone = countCompletedPrayers(worship.namazHistory[todayKey]);
    const todayAzkar =
      worship.todayZikrDate === todayKey ? worship.todayZikrTotal : 0;
    const title = isUrdu
      ? 'آج کی عبادت کی رپورٹ — وَعْيٌ وَقَنَاعَةٌ'
      : "Tonight's Worship Report — Wa'i & Qana'ah";
    const body = isUrdu
      ? `آج آپ نے ${todayPrayersDone}/5 نمازیں ادا کیں اور ${todayAzkar} اذکار گنے۔`
      : `You offered ${todayPrayersDone}/5 prayers and counted ${todayAzkar} azkar today.`;

    const sent = await sendNativeTestNotification(title, body);
    if (sent) {
      setTestSentFeedback(true);
      window.setTimeout(() => setTestSentFeedback(false), 3000);
    }
  };

  // Namaz helpers
  const activeNamazRecord =
    worship.namazHistory[selectedDateKey] ?? createEmptyNamazRecord(selectedDateKey);
  const completedCount = countCompletedPrayers(activeNamazRecord);

  const setPrayerStatus = (prayerId: PrayerId, status: PrayerStatus) => {
    onUpdateWorship((prev) => {
      const current =
        prev.namazHistory[selectedDateKey] ?? createEmptyNamazRecord(selectedDateKey);
      return {
        ...prev,
        namazHistory: {
          ...prev.namazHistory,
          [selectedDateKey]: {
            ...current,
            prayers: {
              ...current.prayers,
              [prayerId]: status,
            },
          },
        },
      };
    });
  };

  const toggleExtraPrayer = (key: 'tahajjud' | 'witr') => {
    onUpdateWorship((prev) => {
      const current =
        prev.namazHistory[selectedDateKey] ?? createEmptyNamazRecord(selectedDateKey);
      return {
        ...prev,
        namazHistory: {
          ...prev.namazHistory,
          [selectedDateKey]: {
            ...current,
            [key]: !current[key],
          },
        },
      };
    });
  };

  const stepNamazDate = (deltaDays: number) => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const nextDate = new Date(y, m - 1, d + deltaDays);
    const nextKey = getLocalDateKey(nextDate);
    if (nextKey > todayKey) return;
    setSelectedDateKey(nextKey);
  };

  const formattedSelectedDate = useMemo(() => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString(isUrdu ? 'ur-PK' : undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }, [selectedDateKey, isUrdu]);

  const weeklyStats = useMemo(() => {
    const days: Array<{ key: string; label: string; count: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getLocalDateKey(d);
      const count = countCompletedPrayers(worship.namazHistory[key]);
      const label = d.toLocaleDateString(isUrdu ? 'ur-PK' : undefined, {
        weekday: 'narrow',
      });
      days.push({ key, label, count });
    }

    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getLocalDateKey(d);
      const count = countCompletedPrayers(worship.namazHistory[key]);
      if (count === 5) {
        streak += 1;
      } else if (i === 0) {
        // Today still in progress doesn't break yesterday's streak
        continue;
      } else {
        break;
      }
    }

    return { days, streak };
  }, [worship.namazHistory, isUrdu]);

  const toggleKahfThisFriday = () => {
    onUpdateWorship((prev) => {
      const exists = prev.kahf.completedFridays.includes(fridayKey);
      const nextFridays = exists
        ? prev.kahf.completedFridays.filter((f) => f !== fridayKey)
        : [fridayKey, ...prev.kahf.completedFridays];
      return {
        ...prev,
        kahf: {
          ...prev.kahf,
          completedFridays: nextFridays,
        },
      };
    });
  };

  const progressRatio = activeZikr
    ? Math.min(1, activeZikr.count / Math.max(1, activeZikr.target))
    : 0;
  const ringRadius = 82;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);
  const targetReached = activeZikr ? activeZikr.count >= activeZikr.target : false;

  const namazRatio = Math.min(1, completedCount / 5);
  const namazRingRadius = 52;
  const namazRingCircumference = 2 * Math.PI * namazRingRadius;
  const namazRingOffset = namazRingCircumference * (1 - namazRatio);
  const namazAllCompleted = completedCount === 5;
  const namazInnerRadius = 39;
  const namazInnerCircumference = 2 * Math.PI * namazInnerRadius;
  const namazSegmentLength = namazInnerCircumference / 5 - 8;

  useEffect(() => {
    if (!activeZikr) return;
    const prev = prevZikrCompletionRef.current;
    if (prev && prev.id === activeZikr.id && !prev.reached && targetReached) {
      setZikrBurstKey((k) => k + 1);
    }
    prevZikrCompletionRef.current = { id: activeZikr.id, reached: targetReached };
  }, [activeZikr, targetReached]);

  useEffect(() => {
    const prev = prevNamazFullRef.current;
    if (prev && prev.dateKey === selectedDateKey && !prev.full && namazAllCompleted) {
      setNamazBurstKey((k) => k + 1);
    }
    prevNamazFullRef.current = { dateKey: selectedDateKey, full: namazAllCompleted };
  }, [selectedDateKey, namazAllCompleted]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="w-full max-w-full min-w-0 space-y-6 overflow-x-clip">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C2420] dark:text-[#F2F0E9]">
          {t.worship.heading}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
          {t.worship.subheading}
        </p>
      </div>

      {/* Phone Notification Permission Banner (if not yet granted) */}
      {notifStatus !== 'unsupported' && notifStatus !== 'granted' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#2D5D88]/25 bg-[#2D5D88]/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#8DC0EC]/25 dark:bg-[#8DC0EC]/[0.08]">
          <div className="flex items-start gap-3">
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-[#2D5D88] dark:text-[#8DC0EC]" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[#2C3A34] dark:text-[#D5DDD8]">
              {notifStatus === 'denied'
                ? t.worship.notificationsBlocked
                : t.worship.notificationsPromptHint}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleRequestNotifications()}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2D5D88] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#234A6E] dark:bg-[#8DC0EC] dark:text-[#161C19] whitespace-nowrap"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.worship.enablePhoneNotifications}</span>
          </button>
        </div>
      )}

      {/* Section Segmented Control */}
      <div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-1.5 dark:border-white/10 dark:bg-[#171D1A]">
        {(
          [
            { id: 'zikr', label: t.worship.tabZikr },
            { id: 'adhkar', label: tp.hubTabs.adhkar },
            { id: 'namaz', label: t.worship.tabNamaz },
            { id: 'prayer', label: tp.hubTabs.prayer },
            { id: 'kahf', label: t.worship.tabKahf },
            { id: 'calendar', label: tp.hubTabs.calendar },
          ] as Array<{ id: WorshipSection; label: string }>
        ).map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`min-h-[40px] shrink-0 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? tab.id === 'kahf'
                    ? 'bg-[#B37D2E] text-white dark:bg-[#E7BE74] dark:text-[#161C19]'
                    : tab.id === 'namaz' || tab.id === 'calendar'
                      ? 'bg-[#2D5D88] text-white dark:bg-[#8DC0EC] dark:text-[#161C19]'
                      : tab.id === 'adhkar'
                        ? 'bg-[#1E6E68] text-white dark:bg-[#7AD4CC] dark:text-[#161C19]'
                        : 'bg-[#1F6A52] text-white dark:bg-[#7FD1B2] dark:text-[#161C19]'
                  : 'text-[#4F5A54] hover:bg-[#1C2420]/5 dark:text-[#AAB5AE] dark:hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SECTION: MORNING & EVENING ADHKAR */}
      {section === 'adhkar' && onUpdateCompanionSettings && (
        <AdhkarPanel
          language={language}
          packSettings={companionSettings}
          onUpdatePackSettings={onUpdateCompanionSettings}
        />
      )}

      {/* SECTION: LOCAL PRAYER TIMES & QIBLA */}
      {section === 'prayer' && onUpdateCompanionSettings && (
        <PrayerQiblaPanel
          language={language}
          now={now}
          packSettings={companionSettings}
          onUpdatePackSettings={onUpdateCompanionSettings}
        />
      )}

      {/* SECTION: HIJRI WORSHIP CALENDAR */}
      {section === 'calendar' && onUpdateCompanionSettings && (
        <WorshipCalendarPanel
          language={language}
          worship={worship}
          packSettings={companionSettings}
          onUpdatePackSettings={onUpdateCompanionSettings}
        />
      )}

      {/* SECTION 1: ZIKR COUNTER & REMINDER */}
      {section === 'zikr' && activeZikr && (
        <div className="space-y-6">
          {/* Create / Edit Custom Zikr Drawer Card (visible immediately when opened) */}
          {showCustomForm && (
            <section className="rounded-3xl border border-[#1F6A52]/25 bg-[#FCFBF8] p-5 sm:p-6 dark:border-[#7FD1B2]/25 dark:bg-[#171D1A]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                  {editingCustomId
                    ? t.worship.zikrFormTitleEdit
                    : t.worship.zikrFormTitleAdd}
                </h2>
                <button
                  type="button"
                  onClick={closeCustomForm}
                  aria-label={t.actions.close}
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5E6A63] hover:bg-[#1C2420]/5 dark:text-[#9CA7A1] dark:hover:bg-white/5"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleAddCustomZikr} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={customTranslit}
                    onChange={(e) => setCustomTranslit(e.target.value)}
                    placeholder={t.worship.zikrTranslitPlaceholder}
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2 text-sm text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={customArabic}
                    onChange={(e) => setCustomArabic(e.target.value)}
                    placeholder={t.worship.zikrArabicPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2 font-arabic text-base text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
                  />
                </div>

                <input
                  type="text"
                  value={customMeaning}
                  onChange={(e) => setCustomMeaning(e.target.value)}
                  placeholder={t.worship.zikrMeaningPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2 text-sm text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#5E6A63] dark:text-[#9CA7A1]">
                    {t.worship.zikrQuickTargetLabel}:
                  </span>
                  {[33, 99, 100, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomTarget(String(preset))}
                      className={`min-h-[38px] rounded-xl border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                        customTarget === String(preset)
                          ? 'border-[#1F6A52] bg-[#1F6A52] text-white dark:border-[#7FD1B2] dark:bg-[#7FD1B2] dark:text-[#161C19]'
                          : 'border-[#1C2420]/15 text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#CBD3CE]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className={`grid gap-3 ${editingCustomId ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    inputMode="numeric"
                    value={customTarget}
                    onChange={(e) => setCustomTarget(e.target.value)}
                    placeholder={t.worship.zikrTargetPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2 text-sm tabular-nums text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
                  />
                  {!editingCustomId && (
                    <input
                      type="number"
                      min={0}
                      max={50000}
                      inputMode="numeric"
                      value={customStartCount}
                      onChange={(e) => setCustomStartCount(e.target.value)}
                      placeholder={t.worship.zikrStartingCountPlaceholder}
                      className="min-h-[44px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3.5 py-2 text-sm tabular-nums text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closeCustomForm}
                    className="min-h-[42px] rounded-xl border border-[#1C2420]/15 px-4 py-2 text-xs font-medium text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#CBD3CE]"
                  >
                    {t.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-xl bg-[#1F6A52] px-5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#185441] dark:bg-[#7FD1B2] dark:text-[#161C19]"
                  >
                    {editingCustomId
                      ? t.worship.zikrUpdateCustom
                      : t.worship.zikrSaveCustom}
                  </button>
                </div>
              </form>
            </section>
          )}

          <div className="grid min-w-0 gap-6 lg:grid-cols-12">
            {/* Interactive Counter Card */}
            <section className="relative min-w-0 overflow-hidden rounded-3xl border border-[#1F6A52]/20 bg-[#FCFBF8] p-5 sm:p-8 lg:col-span-7 dark:border-[#7FD1B2]/20 dark:bg-[#171D1A]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#1F6A52]/12 via-[#1E6E68]/5 to-transparent dark:from-[#7FD1B2]/12 dark:to-transparent"
              />

              <div className="relative flex flex-col items-center text-center">
                <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
                  <span className="font-semibold text-[#1F6A52] dark:text-[#7FD1B2]">
                    {t.worship.zikrHeading}
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="tabular-nums">
                      {t.worship.zikrTodayTotal}: {worship.todayZikrTotal} ·{' '}
                      {t.worship.zikrLifetimeTotal}: {worship.lifetimeZikrTotal}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        showCustomForm && !editingCustomId
                          ? closeCustomForm()
                          : openCreateCustomForm()
                      }
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#1F6A52]/25 px-2.5 py-1 text-xs font-semibold text-[#1F6A52] transition-colors hover:bg-[#1F6A52]/10 dark:border-[#7FD1B2]/30 dark:text-[#7FD1B2] whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.worship.zikrAddCustom}</span>
                    </button>
                  </div>
                </div>

              <p
                dir="rtl"
                lang="ar"
                className="mt-6 max-w-full break-words font-arabic text-3xl sm:text-4xl font-semibold leading-relaxed text-[#1F6A52] dark:text-[#8FDCC0]"
              >
                {activeZikr.arabic}
              </p>
              <p className="mt-2 max-w-full break-words font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                {activeZikr.transliteration}
              </p>
              <p className="mt-0.5 max-w-full break-words text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
                {isUrdu ? activeZikr.meaningUr : activeZikr.meaningEn}
              </p>

              {/* Tactile Animated SVG Progress Tap Ring */}
              <button
                type="button"
                onClick={handleTapZikr}
                aria-label={`${activeZikr.transliteration}: ${activeZikr.count}`}
                className="group relative mt-6 flex h-[196px] w-[196px] items-center justify-center rounded-full bg-gradient-to-b from-[#1F6A52]/[0.08] to-[#1E6E68]/[0.14] transition-transform duration-100 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6A52] dark:from-[#7FD1B2]/10 dark:to-[#7AD4CC]/15 dark:focus-visible:ring-[#7FD1B2]"
              >
                <svg
                  width="196"
                  height="196"
                  viewBox="0 0 196 196"
                  className="-rotate-90 overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="wq-zikr-arc-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop
                        offset="0%"
                        stopColor="currentColor"
                        className={
                          targetReached
                            ? 'text-[#B37D2E] dark:text-[#E7BE74]'
                            : 'text-[#1F6A52] dark:text-[#7FD1B2]'
                        }
                      />
                      <stop
                        offset="100%"
                        stopColor="currentColor"
                        className={
                          targetReached
                            ? 'text-[#D69B3E] dark:text-[#F4D598]'
                            : 'text-[#2B8C70] dark:text-[#A1E6CD]'
                        }
                      />
                    </linearGradient>
                  </defs>

                  {/* Subtle inner tasbih cadence ring */}
                  <circle
                    cx="98"
                    cy="98"
                    r={ringRadius - 12}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeDasharray="2.5 5.5"
                    className="text-[#1C2420]/12 dark:text-white/12"
                  />

                  {/* Base track */}
                  <circle
                    cx="98"
                    cy="98"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    className="text-[#1C2420]/10 dark:text-white/10"
                  />

                  {/* Smooth animated completion arc */}
                  <motion.circle
                    key={activeZikr.id}
                    cx="98"
                    cy="98"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#wq-zikr-arc-grad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  {/* Smooth leading bead orb tracking arc progress */}
                  {progressRatio > 0 && progressRatio < 1 && (
                    <motion.g
                      key={`orb-${activeZikr.id}`}
                      initial={{ rotate: 0 }}
                      animate={{ rotate: progressRatio * 360 }}
                      transition={{
                        duration: 0.55,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{ transformOrigin: '98px 98px' }}
                    >
                      <circle
                        cx={98 + ringRadius}
                        cy="98"
                        r="4.5"
                        className="fill-[#FCFBF8] stroke-[#1F6A52] dark:fill-[#171D1A] dark:stroke-[#7FD1B2]"
                        strokeWidth="2.5"
                      />
                    </motion.g>
                  )}

                  {/* One-shot soft completion ripple when target is reached */}
                  {zikrBurstKey > 0 && (
                    <motion.circle
                      key={`zikr-burst-${zikrBurstKey}`}
                      cx="98"
                      cy="98"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      className="text-[#B37D2E] dark:text-[#E7BE74]"
                      initial={{ scale: 1, opacity: 0.65 }}
                      animate={{ scale: 1.13, opacity: 0 }}
                      transition={{
                        duration: 0.85,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{ transformOrigin: '98px 98px' }}
                    />
                  )}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.span
                    key={activeZikr.count}
                    initial={{ scale: 1.06 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="text-4xl font-semibold tracking-tight tabular-nums text-[#1C2420] dark:text-[#F4F2EC]"
                  >
                    {activeZikr.count}
                  </motion.span>
                  <span className="mt-1 text-xs font-medium tabular-nums text-[#5E6A63] dark:text-[#9CA7A1]">
                    {t.worship.zikrTargetLabel}: {activeZikr.target}
                  </span>
                </div>
              </button>

              <p className="mt-3 text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
                {targetReached ? t.worship.zikrCompletedNotice : t.worship.zikrTapHint}
              </p>

              {/* Controls */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleUndoZikr}
                  disabled={activeZikr.count <= 0}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1C2420]/15 px-3.5 py-2 text-xs font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 disabled:opacity-40 dark:border-white/15 dark:text-[#EBEAE4] dark:hover:bg-white/5"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.worship.zikrUndo}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetZikr}
                  disabled={activeZikr.count === 0}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1C2420]/15 px-3.5 py-2 text-xs font-medium text-[#1C2420] transition-colors hover:bg-[#1C2420]/5 disabled:opacity-40 dark:border-white/15 dark:text-[#EBEAE4] dark:hover:bg-white/5"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.worship.zikrReset}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextZikr}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1F6A52] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#185441] dark:bg-[#7FD1B2] dark:text-[#161C19] dark:hover:bg-[#99DFC5]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.worship.zikrNextPhrase}</span>
                </button>
              </div>

              {/* Hand / Physical Tasbih Count Addition */}
              <div className="mt-6 w-full border-t border-[#1C2420]/10 pt-5 text-start dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {t.worship.handTasbihHeading}
                  </p>
                  {manualAddedNote && (
                    <span className="text-xs font-semibold text-[#1F6A52] dark:text-[#7FD1B2]">
                      {manualAddedNote}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                  {t.worship.handTasbihDesc}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {[10, 33, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleAddManualZikr(preset)}
                      className="min-h-[42px] rounded-xl border border-[#1F6A52]/25 bg-[#1F6A52]/[0.07] px-3.5 py-2 text-xs font-semibold tabular-nums text-[#1F6A52] transition-colors hover:bg-[#1F6A52]/14 dark:border-[#7FD1B2]/25 dark:bg-[#7FD1B2]/[0.1] dark:text-[#7FD1B2]"
                    >
                      +{preset}
                    </button>
                  ))}

                  <form
                    onSubmit={handleManualFormSubmit}
                    className="flex min-w-0 w-full flex-1 items-center gap-2 sm:min-w-[180px]"
                  >
                    <input
                      type="number"
                      min={1}
                      max={50000}
                      inputMode="numeric"
                      value={manualCountInput}
                      onChange={(e) => setManualCountInput(e.target.value)}
                      placeholder={t.worship.handTasbihPlaceholder}
                      className="min-h-[42px] w-full rounded-xl border border-[#1C2420]/15 bg-white px-3 py-2 text-xs tabular-nums text-[#1C2420] dark:border-white/15 dark:bg-[#111614] dark:text-[#F2F0E9]"
                    />
                    <button
                      type="submit"
                      disabled={!manualCountInput || parseInt(manualCountInput, 10) <= 0}
                      className="inline-flex min-h-[42px] shrink-0 items-center gap-1 rounded-xl bg-[#1F6A52] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185441] disabled:opacity-40 dark:bg-[#7FD1B2] dark:text-[#161C19]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.worship.handTasbihAddBtn}</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>

          {/* Right Column: Phrase Selector + Reminder Settings */}
          <div className="min-w-0 space-y-6 lg:col-span-5">
            {/* Zikr List + Add Custom */}
            <section className="min-w-0 overflow-hidden rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-4 sm:p-5 dark:border-white/10 dark:bg-[#171D1A]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                  {t.worship.tabZikr}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    showCustomForm && !editingCustomId
                      ? closeCustomForm()
                      : openCreateCustomForm()
                  }
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#1F6A52]/25 px-3 py-1.5 text-xs font-medium text-[#1F6A52] transition-colors hover:bg-[#1F6A52]/8 dark:border-[#7FD1B2]/30 dark:text-[#7FD1B2] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.worship.zikrAddCustom}</span>
                </button>
              </div>

              <div className="mt-4 min-w-0 space-y-2">
                {worship.zikrItems.map((item) => {
                  const isActive = item.id === activeZikr.id;
                  const done = item.count >= item.target;
                  return (
                    <div key={item.id} className="flex min-w-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateWorship((prev) => ({
                            ...prev,
                            activeZikrId: item.id,
                          }))
                        }
                        className={`flex min-h-[48px] min-w-0 flex-1 items-center justify-between gap-2.5 overflow-hidden rounded-2xl border px-3.5 py-2.5 text-start transition-colors ${
                          isActive
                            ? 'border-[#1F6A52] bg-[#1F6A52]/10 dark:border-[#7FD1B2] dark:bg-[#7FD1B2]/12'
                            : 'border-[#1C2420]/10 hover:bg-[#1C2420]/[0.03] dark:border-white/10 dark:hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                            {item.transliteration}
                            {item.isCustom && (
                              <span className="ms-1.5 text-[11px] font-medium text-[#1F6A52] dark:text-[#7FD1B2]">
                                · {t.worship.zikrCustomLabel}
                              </span>
                            )}
                          </p>
                          <p
                            dir="rtl"
                            lang="ar"
                            className="truncate font-arabic text-sm text-[#1F6A52] dark:text-[#8FDCC0]"
                          >
                            {item.arabic}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-xs font-semibold tabular-nums ${
                            done
                              ? 'text-[#B37D2E] dark:text-[#E7BE74]'
                              : 'text-[#5E6A63] dark:text-[#9CA7A1]'
                          }`}
                        >
                          {item.count} / {item.target}
                        </span>
                      </button>

                      {item.isCustom && (
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openEditCustomForm(item)}
                            aria-label={t.worship.zikrEditCustom}
                            className="flex min-h-[40px] min-w-[38px] items-center justify-center rounded-xl text-[#35403A] hover:bg-[#1C2420]/5 dark:text-[#CBD3CE] dark:hover:bg-white/5"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomZikr(item.id)}
                            aria-label={t.actions.delete}
                            className="flex min-h-[40px] min-w-[38px] items-center justify-center rounded-xl text-[#8C3B32] hover:bg-[#8C3B32]/10 dark:text-[#E59C94]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Zikr Reminder Settings */}
            <section className="rounded-3xl border border-[#2D5D88]/20 bg-[#2D5D88]/[0.05] p-5 dark:border-[#8DC0EC]/20 dark:bg-[#8DC0EC]/[0.06]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {t.worship.zikrReminderHeading}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                    {t.worship.zikrReminderDesc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateWorship((prev) => ({
                      ...prev,
                      zikrReminder: {
                        ...prev.zikrReminder,
                        enabled: !prev.zikrReminder.enabled,
                      },
                    }))
                  }
                  aria-pressed={worship.zikrReminder.enabled}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                    worship.zikrReminder.enabled
                      ? 'bg-[#2D5D88] text-white dark:bg-[#8DC0EC] dark:text-[#161C19]'
                      : 'border border-[#1C2420]/15 text-[#5E6A63] dark:border-white/15 dark:text-[#9CA7A1]'
                  }`}
                >
                  {worship.zikrReminder.enabled ? (
                    <>
                      <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.menu.activeLabel}</span>
                    </>
                  ) : (
                    <>
                      <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.menu.offLabel}</span>
                    </>
                  )}
                </button>
              </div>

              {worship.zikrReminder.enabled && (
                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#5E6A63] dark:text-[#9CA7A1]">
                      {t.worship.zikrReminderEvery}
                    </span>
                    {[1, 2, 3, 4].map((hrs) => {
                      const active = worship.zikrReminder.intervalHours === hrs;
                      return (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() =>
                            onUpdateWorship((prev) => ({
                              ...prev,
                              zikrReminder: {
                                ...prev.zikrReminder,
                                intervalHours: hrs,
                              },
                            }))
                          }
                          className={`min-h-[38px] rounded-xl border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                            active
                              ? 'border-[#2D5D88] bg-[#2D5D88] text-white dark:border-[#8DC0EC] dark:bg-[#8DC0EC] dark:text-[#161C19]'
                              : 'border-[#1C2420]/15 text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#CBD3CE]'
                          }`}
                        >
                          {hrs}h
                        </button>
                      );
                    })}
                  </div>

                  {notifStatus !== 'unsupported' && (
                    <div>
                      {notifStatus === 'granted' ? (
                        <p className="text-xs font-medium text-[#1F6A52] dark:text-[#7FD1B2]">
                          {t.worship.notificationsEnabled}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleRequestNotifications()}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#2D5D88]/30 px-3 py-1.5 text-xs font-medium text-[#2D5D88] hover:bg-[#2D5D88]/10 dark:border-[#8DC0EC]/30 dark:text-[#8DC0EC]"
                        >
                          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.worship.enablePhoneNotifications}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
        </div>
      )}

      {/* SECTION 2: NAMAZ TRACKER */}
      {section === 'namaz' && (
        <div className="space-y-6">
          {/* Header Card with Date Selector & Daily Progress */}
          <section className="rounded-3xl border border-[#2D5D88]/20 bg-[#FCFBF8] p-6 dark:border-[#8DC0EC]/20 dark:bg-[#171D1A]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                  {t.worship.namazHeading}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                  {t.worship.namazSubheading}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => stepNamazDate(-1)}
                  aria-label="Previous day"
                  className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#1C2420]/12 hover:bg-[#1C2420]/5 dark:border-white/12 dark:hover:bg-white/5"
                >
                  <ChevronLeft className={`h-4 w-4 ${isUrdu ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <div className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[#1C2420]/12 px-3.5 py-2 text-xs font-semibold text-[#1C2420] dark:border-white/12 dark:text-[#F2F0E9]">
                  <Calendar className="h-3.5 w-3.5 text-[#2D5D88] dark:text-[#8DC0EC]" aria-hidden="true" />
                  <span className="whitespace-nowrap">{formattedSelectedDate}</span>
                </div>
                <button
                  type="button"
                  onClick={() => stepNamazDate(1)}
                  disabled={selectedDateKey >= todayKey}
                  aria-label="Next day"
                  className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#1C2420]/12 hover:bg-[#1C2420]/5 disabled:opacity-35 dark:border-white/12 dark:hover:bg-white/5"
                >
                  <ChevronRight className={`h-4 w-4 ${isUrdu ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {selectedDateKey !== todayKey && (
                  <button
                    type="button"
                    onClick={() => setSelectedDateKey(todayKey)}
                    className="min-h-[42px] rounded-xl bg-[#2D5D88]/10 px-3 py-2 text-xs font-semibold text-[#2D5D88] dark:bg-[#8DC0EC]/15 dark:text-[#8DC0EC]"
                  >
                    {t.worship.namazTodayBtn}
                  </button>
                )}
              </div>
            </div>

            {/* Smooth Daily Namaz Circular Completion Ring */}
            <div className="mt-5 flex flex-col items-center gap-5 border-t border-[#1C2420]/8 pt-5 sm:flex-row sm:items-center sm:gap-6 dark:border-white/8">
              <div className="relative flex h-[132px] w-[132px] shrink-0 items-center justify-center">
                <svg
                  width="132"
                  height="132"
                  viewBox="0 0 132 132"
                  className="-rotate-90 overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="wq-namaz-arc-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop
                        offset="0%"
                        stopColor="currentColor"
                        className={
                          namazAllCompleted
                            ? 'text-[#1F6A52] dark:text-[#7FD1B2]'
                            : 'text-[#2D5D88] dark:text-[#8DC0EC]'
                        }
                      />
                      <stop
                        offset="100%"
                        stopColor="currentColor"
                        className={
                          namazAllCompleted
                            ? 'text-[#B37D2E] dark:text-[#E7BE74]'
                            : 'text-[#1F6A52] dark:text-[#7FD1B2]'
                        }
                      />
                    </linearGradient>
                  </defs>

                  {/* 5 inner orbital segments matching Fajr, Dhuhr, Asr, Maghrib, Isha */}
                  {PRAYER_ORDER.map((prayerId, index) => {
                    const offered = (activeNamazRecord.prayers[prayerId] ?? 'none') !== 'none';
                    const accentText = PRAYER_ACCENTS[prayerId].text;
                    return (
                      <motion.circle
                        key={prayerId}
                        cx="66"
                        cy="66"
                        r={namazInnerRadius}
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeDasharray={`${namazSegmentLength} ${namazInnerCircumference}`}
                        initial={false}
                        animate={{
                          opacity: offered ? 0.92 : 0.16,
                          strokeWidth: offered ? 3.5 : 2.25,
                        }}
                        transition={{
                          duration: 0.35,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className={accentText}
                        transform={`rotate(${index * 72 + 4} 66 66)`}
                      />
                    );
                  })}

                  {/* Outer base track */}
                  <circle
                    cx="66"
                    cy="66"
                    r={namazRingRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    className="text-[#1C2420]/10 dark:text-white/10"
                  />

                  {/* Smooth animated outer completion arc */}
                  <motion.circle
                    cx="66"
                    cy="66"
                    r={namazRingRadius}
                    fill="none"
                    stroke="url(#wq-namaz-arc-grad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={namazRingCircumference}
                    initial={{ strokeDashoffset: namazRingCircumference }}
                    animate={{ strokeDashoffset: namazRingOffset }}
                    transition={{
                      duration: 0.65,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  {/* Celebratory ripple when 5/5 Fard prayers are completed */}
                  {namazBurstKey > 0 && (
                    <motion.circle
                      key={`namaz-burst-${namazBurstKey}`}
                      cx="66"
                      cy="66"
                      r={namazRingRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      className="text-[#B37D2E] dark:text-[#E7BE74]"
                      initial={{ scale: 1, opacity: 0.65 }}
                      animate={{ scale: 1.15, opacity: 0 }}
                      transition={{
                        duration: 0.85,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{ transformOrigin: '66px 66px' }}
                    />
                  )}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold tracking-tight tabular-nums text-[#1C2420] dark:text-[#F4F2EC]">
                    {completedCount}
                    <span className="text-sm font-medium text-[#5E6A63] dark:text-[#9CA7A1]">
                      /5
                    </span>
                  </span>
                  <span className="text-[11px] font-medium tabular-nums text-[#5E6A63] dark:text-[#9CA7A1]">
                    {Math.round(namazRatio * 100)}%
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-3 text-center sm:text-start">
                <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 sm:justify-start">
                  <span className="text-sm font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {t.worship.namazFardProgress}
                  </span>
                  {namazAllCompleted && (
                    <>
                      <span aria-hidden="true" className="text-[#8A948E]">
                        ·
                      </span>
                      <span className="text-xs font-semibold text-[#B37D2E] dark:text-[#E7BE74]">
                        {t.worship.todayCompleted}
                      </span>
                    </>
                  )}
                </div>

                {/* Compact 5-prayer quick toggle strip */}
                <div className="grid grid-cols-5 gap-1.5">
                  {PRAYER_ORDER.map((prayerId) => {
                    const status = activeNamazRecord.prayers[prayerId] ?? 'none';
                    const done = status !== 'none';
                    const meta = t.worship.prayers[prayerId];
                    const accent = PRAYER_ACCENTS[prayerId];
                    return (
                      <button
                        key={prayerId}
                        type="button"
                        onClick={() =>
                          setPrayerStatus(prayerId, done ? 'none' : 'prayed')
                        }
                        aria-pressed={done}
                        className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
                          done
                            ? `${accent.border} ${accent.surface} ${accent.text}`
                            : 'border-[#1C2420]/10 bg-white/50 text-[#5E6A63] hover:bg-[#1C2420]/[0.04] dark:border-white/10 dark:bg-white/[0.03] dark:text-[#9CA7A1]'
                        }`}
                      >
                        <span className="truncate max-w-full">{meta.label}</span>
                        <span
                          className={`h-1 w-5 rounded-full transition-colors ${
                            done
                              ? 'bg-current'
                              : 'bg-[#1C2420]/15 dark:bg-white/15'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 5 Obligatory Prayers List */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {PRAYER_ORDER.map((prayerId) => {
              const status = activeNamazRecord.prayers[prayerId] ?? 'none';
              const meta = t.worship.prayers[prayerId];
              const accent = PRAYER_ACCENTS[prayerId];
              const isDone = status !== 'none';

              return (
                <div
                  key={prayerId}
                  className={`flex flex-col justify-between rounded-3xl border p-5 transition-colors ${
                    isDone
                      ? `${accent.border} ${accent.surface}`
                      : 'border-[#1C2420]/10 bg-[#FCFBF8] dark:border-white/10 dark:bg-[#171D1A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        dir="rtl"
                        lang="ar"
                        className={`font-arabic text-xl ${accent.text}`}
                      >
                        {meta.arabic}
                      </span>
                      <h3 className="mt-0.5 font-display text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                        {meta.label}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setPrayerStatus(prayerId, isDone ? 'none' : 'prayed')
                      }
                      aria-label={meta.label}
                      aria-pressed={isDone}
                      className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border transition-colors ${
                        isDone
                          ? 'border-[#1F6A52] bg-[#1F6A52] text-white dark:border-[#7FD1B2] dark:bg-[#7FD1B2] dark:text-[#161C19]'
                          : 'border-[#1C2420]/15 bg-white/70 text-[#647069] hover:bg-[#1C2420]/5 dark:border-white/15 dark:bg-white/5 dark:text-[#9AA69F]'
                      }`}
                    >
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Quick Status Selector */}
                  <div className="mt-4 grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'prayed', label: t.worship.namazStatusPrayed },
                        { id: 'jamaah', label: t.worship.namazStatusJamaah },
                        { id: 'qada', label: t.worship.namazStatusQada },
                        { id: 'none', label: t.worship.namazStatusNone },
                      ] as Array<{ id: PrayerStatus; label: string }>
                    ).map((opt) => {
                      const selected = status === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPrayerStatus(prayerId, opt.id)}
                          className={`min-h-[38px] rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate ${
                            selected
                              ? opt.id === 'none'
                                ? 'bg-[#1C2420]/12 text-[#1C2420] dark:bg-white/15 dark:text-[#F2F0E9]'
                                : 'bg-[#1C2420] text-[#F7F6F2] dark:bg-[#F2F0E9] dark:text-[#161C19]'
                              : 'bg-[#1C2420]/[0.04] text-[#5E6A63] hover:bg-[#1C2420]/[0.08] dark:bg-white/[0.05] dark:text-[#9CA7A1]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Extra Night & Witr Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#5A4E82]/20 bg-[#5A4E82]/[0.05] p-5 dark:border-[#BEB0E8]/20 dark:bg-[#BEB0E8]/[0.06]">
              <div>
                <div className="flex items-center gap-2 text-[#5A4E82] dark:text-[#BEB0E8]">
                  <MoonStar className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                    {t.worship.namazSunnahHeading}
                  </h3>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {(
                  [
                    { key: 'tahajjud', label: t.worship.namazTahajjud },
                    { key: 'witr', label: t.worship.namazWitr },
                  ] as Array<{ key: 'tahajjud' | 'witr'; label: string }>
                ).map(({ key, label }) => {
                  const checked = Boolean(activeNamazRecord[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleExtraPrayer(key)}
                      aria-pressed={checked}
                      className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        checked
                          ? 'border-[#5A4E82] bg-[#5A4E82] text-white dark:border-[#BEB0E8] dark:bg-[#BEB0E8] dark:text-[#161C19]'
                          : 'border-[#1C2420]/12 bg-white/60 text-[#35403A] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#CBD3CE]'
                      }`}
                    >
                      <span>{label}</span>
                      {checked && <Check className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 7-Day Consistency Bar Chart */}
          <section className="rounded-3xl border border-[#1C2420]/10 bg-[#FCFBF8] p-6 dark:border-white/10 dark:bg-[#171D1A]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                {t.worship.namazWeeklyTitle}
              </h3>
              <span className="text-xs font-semibold tabular-nums text-[#1F6A52] dark:text-[#7FD1B2]">
                {t.worship.namazStreakLabel}: {weeklyStats.streak} {t.worship.namazDaysUnit}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-2.5">
              {weeklyStats.days.map((day) => {
                const heightPct = Math.max(10, (day.count / 5) * 100);
                const isSelected = day.key === selectedDateKey;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setSelectedDateKey(day.key)}
                    className={`flex flex-col items-center gap-2 rounded-2xl p-2 transition-colors ${
                      isSelected
                        ? 'bg-[#1F6A52]/10 dark:bg-[#7FD1B2]/12'
                        : 'hover:bg-[#1C2420]/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="text-[11px] font-medium tabular-nums text-[#5E6A63] dark:text-[#9CA7A1]">
                      {day.count}/5
                    </span>
                    <div className="flex h-20 w-5 items-end overflow-hidden rounded-full bg-[#1C2420]/10 dark:bg-white/10">
                      <div
                        className={`w-full rounded-full transition-all duration-300 ${
                          day.count === 5
                            ? 'bg-gradient-to-t from-[#1F6A52] to-[#B37D2E] dark:from-[#7FD1B2] dark:to-[#E7BE74]'
                            : 'bg-[#2D5D88] dark:bg-[#8DC0EC]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-[#1C2420] dark:text-[#EBEAE4]">
                      {day.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* SECTION 3: FRIDAY SURAH AL-KAHF REMINDER */}
      {section === 'kahf' && (
        <section className="relative overflow-hidden rounded-3xl border border-[#B37D2E]/30 bg-[#FCFBF8] p-6 sm:p-8 dark:border-[#E7BE74]/25 dark:bg-[#171D1A]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#C4882E]/15 via-[#B37D2E]/5 to-transparent dark:from-[#E7BE74]/12 dark:to-transparent"
          />

          <div className="relative max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9A651D] dark:text-[#E7BE74]">
              <span>{t.worship.kahfArabicTitle}</span>
              {inKahfWindow && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{t.worship.kahfFridayNowBadge}</span>
                </>
              )}
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.worship.kahfHeading}
            </h2>

            <p className="text-sm sm:text-base italic leading-relaxed text-[#35403A] dark:text-[#CBD3CE]">
              {t.worship.kahfVirtueQuote}
            </p>

            <p className="text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
              {t.worship.kahfUpcomingDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={toggleKahfThisFriday}
                aria-pressed={isKahfDoneThisFriday}
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors ${
                  isKahfDoneThisFriday
                    ? 'bg-[#1F6A52] text-white hover:bg-[#185441] dark:bg-[#7FD1B2] dark:text-[#161C19]'
                    : 'bg-[#B37D2E] text-white hover:bg-[#996822] dark:bg-[#E7BE74] dark:text-[#161C19]'
                }`}
              >
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isKahfDoneThisFriday
                    ? t.worship.kahfCompletedThisFriday
                    : t.worship.kahfMarkDone}
                </span>
              </button>

              <span className="text-xs font-semibold tabular-nums text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.worship.kahfFridaysCountLabel}: {worship.kahf.completedFridays.length}
              </span>
            </div>

            <div className="space-y-2 border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[#35403A] dark:text-[#CBD3CE]">
                <input
                  type="checkbox"
                  checked={worship.kahf.enabled}
                  onChange={() =>
                    onUpdateWorship((prev) => ({
                      ...prev,
                      kahf: { ...prev.kahf, enabled: !prev.kahf.enabled },
                    }))
                  }
                  className="h-4 w-4 rounded border-[#1C2420]/25 accent-[#B37D2E] dark:accent-[#E7BE74]"
                />
                <span>{t.worship.kahfToggleLabel}</span>
              </label>
              {worship.kahf.enabled && (
                <p className="text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                  {t.worship.kahfNotifNote}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Built-in Surah Al-Kahf Reader directly inside the Surah Al-Kahf tab */}
      {section === 'kahf' && onSaveAyahToTadabbur && (
        <SurahKahfReader
          language={language}
          inFridayWindow={inKahfWindow}
          isFridayDone={isKahfDoneThisFriday}
          onMarkFridayDone={toggleKahfThisFriday}
          onSaveAyahToTadabbur={onSaveAyahToTadabbur}
        />
      )}

      {/* 10:00 PM Daily Namaz & Azkar Report Card */}
      <section className="rounded-3xl border border-[#5A4E82]/22 bg-[#5A4E82]/[0.05] p-5 sm:p-6 dark:border-[#BEB0E8]/22 dark:bg-[#BEB0E8]/[0.06]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
              {t.worship.dailyReportHeading}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
              {t.worship.dailyReportDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateWorship((prev) => ({
                ...prev,
                dailyReport: {
                  ...prev.dailyReport,
                  enabled: !prev.dailyReport.enabled,
                },
              }))
            }
            aria-pressed={worship.dailyReport.enabled}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 self-start rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              worship.dailyReport.enabled
                ? 'bg-[#5A4E82] text-white dark:bg-[#BEB0E8] dark:text-[#161C19]'
                : 'border border-[#1C2420]/15 text-[#5E6A63] dark:border-white/15 dark:text-[#9CA7A1]'
            }`}
          >
            {worship.dailyReport.enabled ? (
              <>
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.menu.activeLabel}</span>
              </>
            ) : (
              <>
                <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.menu.offLabel}</span>
              </>
            )}
          </button>
        </div>

        {worship.dailyReport.enabled && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1C2420]/10 pt-4 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5E6A63] dark:text-[#9CA7A1]">
                {t.worship.dailyReportTimeLabel}:
              </span>
              {[
                { hour: 21, minute: 0, label: '9:00 PM' },
                { hour: 21, minute: 30, label: '9:30 PM' },
                { hour: 22, minute: 0, label: '10:00 PM' },
                { hour: 22, minute: 30, label: '10:30 PM' },
                { hour: 23, minute: 0, label: '11:00 PM' },
              ].map((slot) => {
                const selected =
                  worship.dailyReport.hour === slot.hour &&
                  worship.dailyReport.minute === slot.minute;
                return (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() =>
                      onUpdateWorship((prev) => ({
                        ...prev,
                        dailyReport: {
                          ...prev.dailyReport,
                          hour: slot.hour,
                          minute: slot.minute,
                        },
                      }))
                    }
                    className={`min-h-[38px] rounded-xl border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                      selected
                        ? 'border-[#5A4E82] bg-[#5A4E82] text-white dark:border-[#BEB0E8] dark:bg-[#BEB0E8] dark:text-[#161C19]'
                        : 'border-[#1C2420]/15 text-[#35403A] hover:bg-[#1C2420]/5 dark:border-white/15 dark:text-[#CBD3CE]'
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onOpenMuhasabah && (
                <button
                  type="button"
                  onClick={onOpenMuhasabah}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#5A4E82] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19]"
                >
                  <MoonStar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tp.muhasabah.ctaLabel}</span>
                </button>
              )}

              {notifStatus !== 'unsupported' &&
                (notifStatus === 'granted' ? (
                  <button
                    type="button"
                    onClick={() => void handleSendTestNotification()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#5A4E82]/30 bg-white/70 px-3.5 py-2 text-xs font-semibold text-[#5A4E82] transition-colors hover:bg-[#5A4E82]/10 dark:border-[#BEB0E8]/30 dark:bg-white/5 dark:text-[#BEB0E8]"
                  >
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {testSentFeedback
                        ? t.worship.dailyReportTestSent
                        : t.worship.dailyReportTestBtn}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRequestNotifications()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#5A4E82] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#493F6B] dark:bg-[#BEB0E8] dark:text-[#161C19]"
                  >
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.worship.enablePhoneNotifications}</span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </section>
    </div>
    </MotionConfig>
  );
};
