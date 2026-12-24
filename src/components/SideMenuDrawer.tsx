import React, { useEffect } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  Clock,
  Compass,
  Heart,
  Languages,
  Lock,
  Moon,
  MoonStar,
  PenLine,
  Power,
  Settings,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BUILTIN_AMBIENT_OPTIONS } from '../audio/ambientAudioEngine';
import { CATEGORY_LIST } from '../config/categories';
import { getTranslations } from '../i18n/translations';
import {
  AmbientSoundType,
  AppLanguage,
  EntryCategory,
  JournalEntry,
  ThemeMode,
} from '../types/journal';
import { AppTab } from './TopBar';
import { WorshipSection } from './WorshipView';

interface SideMenuDrawerProps {
  isOpen: boolean;
  language: AppLanguage;
  theme: ThemeMode;
  activeTab: AppTab;
  widgetEnabled: boolean;
  entries: JournalEntry[];
  isPrivacyUnlocked: boolean;
  hasPrivacyPin: boolean;
  worshipSummary: {
    todayZikrTotal: number;
    todayNamazDone: number;
    isFridayKahfDone: boolean;
    inKahfWindow: boolean;
    hijriShort?: string;
    nextPrayerLabel?: string;
  };
  ambient: {
    isPlaying: boolean;
    sound: AmbientSoundType;
    customTrackName?: string;
    onTogglePlay: () => void;
  };
  onClose: () => void;
  onSelectTab: (tab: AppTab) => void;
  onOpenWorshipSection: (section: WorshipSection) => void;
  onOpenComposerCategory: (category: EntryCategory) => void;
  onBrowseJournalFilter: (filter: EntryCategory | 'all' | 'favorites' | 'private') => void;
  onToggleWidgetEnabled: () => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
}

export const SideMenuDrawer: React.FC<SideMenuDrawerProps> = ({
  isOpen,
  language,
  theme,
  activeTab,
  widgetEnabled,
  entries,
  isPrivacyUnlocked,
  hasPrivacyPin,
  worshipSummary,
  ambient,
  onClose,
  onSelectTab,
  onOpenWorshipSection,
  onOpenComposerCategory,
  onBrowseJournalFilter,
  onToggleWidgetEnabled,
  onToggleTheme,
  onToggleLanguage,
}) => {
  const t = getTranslations(language);
  const isUrdu = language === 'ur';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const visibleEntries = isPrivacyUnlocked
    ? entries
    : entries.filter((e) => !e.isPrivate);
  const privateCount = entries.filter((e) => e.isPrivate).length;
  const favoriteCount = visibleEntries.filter((e) => e.isFavorite).length;
  const activeBuiltinSound = BUILTIN_AMBIENT_OPTIONS.find(
    (opt) => opt.id === ambient.sound
  );
  const soundLabel =
    ambient.sound === 'custom'
      ? ambient.customTrackName || t.ambient.customLabel
      : isUrdu
        ? activeBuiltinSound?.labelUr ?? t.ambient.ambientSound
        : activeBuiltinSound?.labelEn ?? t.ambient.ambientSound;

  const navItems: Array<{
    id: AppTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
    meta?: string;
  }> = [
    { id: 'today', label: t.nav.today, Icon: Compass },
    { id: 'worship', label: t.nav.worship, Icon: Sparkles },
    {
      id: 'journal',
      label: t.nav.journal,
      Icon: BookOpen,
      meta: String(visibleEntries.length),
    },
    { id: 'schedule', label: t.nav.schedule, Icon: Clock },
    { id: 'settings', label: t.nav.settings, Icon: Settings },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.openMenu}
            className="fixed inset-0 z-50 flex"
          >
            {/* Backdrop */}
            <motion.button
              type="button"
              aria-label={t.nav.closeMenu}
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#111614]/50 backdrop-blur-xs"
            />

            {/* Slide-out Side Panel */}
            <motion.aside
              initial={{ x: isUrdu ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isUrdu ? '100%' : '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-[86vw] max-w-[340px] flex-col border-e border-[#1C2420]/10 bg-[#FCFBF8] pt-[env(safe-area-inset-top)] shadow-2xl dark:border-white/10 dark:bg-[#141A17]"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-3 border-b border-[#1C2420]/10 bg-gradient-to-r from-[#1F6A52]/[0.08] via-[#C4882E]/[0.05] to-transparent px-5 py-4 dark:border-white/10 dark:from-[#7FD1B2]/[0.08] dark:via-[#E7BE74]/[0.04]">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt="Wa'i & Qana'ah"
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-xs"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold leading-tight text-[#1C2420] dark:text-[#F2F0E9]">
                      Wa&rsquo;i &amp; Qana&rsquo;ah
                    </p>
                    <p className="truncate text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
                      {t.menu.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.nav.closeMenu}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#5E6A63] transition-colors hover:bg-[#1C2420]/5 hover:text-[#1C2420] dark:text-[#9CA7A1] dark:hover:bg-white/5 dark:hover:text-[#F2F0E9]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Categorized Menu Content */}
              <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
                {/* Category 1: Main App Views */}
                <section aria-labelledby="menu-nav-heading">
                  <p
                    id="menu-nav-heading"
                    className="px-2 text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                  >
                    {t.menu.navigationSection}
                  </p>
                  <div className="mt-2 space-y-1">
                    {navItems.map(({ id, label, Icon, meta }) => {
                      const active = activeTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            onSelectTab(id);
                            onClose();
                          }}
                          className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm font-medium transition-colors ${
                            active
                              ? 'bg-[#1F6A52]/12 text-[#1C2420] dark:bg-[#7FD1B2]/15 dark:text-[#F2F0E9]'
                              : 'text-[#35403A] hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active
                                  ? 'text-[#1F6A52] dark:text-[#7FD1B2]'
                                  : 'text-[#647069] dark:text-[#9AA69F]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{label}</span>
                          </span>
                          {meta && (
                            <span className="shrink-0 text-xs tabular-nums text-[#647069] dark:text-[#9AA69F]">
                              {meta}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Category 1B: Daily Worship & Reminders */}
                <section
                  aria-labelledby="menu-worship-heading"
                  className="border-t border-[#1C2420]/10 pt-5 dark:border-white/10"
                >
                  <p
                    id="menu-worship-heading"
                    className="px-2 text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                  >
                    {t.worship.heading}
                  </p>
                  <div className="mt-2 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenWorshipSection('zikr');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-[#1F6A52]/[0.07] px-3 py-2 text-start text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#1F6A52]/[0.12] dark:bg-[#7FD1B2]/[0.10] dark:text-[#F2F0E9] dark:hover:bg-[#7FD1B2]/[0.16]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Sparkles className="h-4 w-4 shrink-0 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
                        <span className="truncate">{t.worship.tabZikr}</span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-[#1F6A52] dark:text-[#7FD1B2]">
                        {worshipSummary.todayZikrTotal}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenWorshipSection('namaz');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-[#2D5D88]/[0.08] px-3 py-2 text-start text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#2D5D88]/[0.13] dark:bg-[#8DC0EC]/[0.10] dark:text-[#F2F0E9] dark:hover:bg-[#8DC0EC]/[0.16]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <MoonStar className="h-4 w-4 shrink-0 text-[#2D5D88] dark:text-[#8DC0EC]" aria-hidden="true" />
                        <span className="truncate">{t.worship.tabNamaz}</span>
                      </span>
                      <span dir="ltr" className="shrink-0 text-xs font-semibold tabular-nums text-[#2D5D88] dark:text-[#8DC0EC]">
                        {worshipSummary.todayNamazDone}/5
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenWorshipSection('adhkar');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-[#1E6E68]/[0.07] px-3 py-2 text-start text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#1E6E68]/[0.12] dark:bg-[#7AD4CC]/[0.10] dark:text-[#F2F0E9] dark:hover:bg-[#7AD4CC]/[0.16]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Sparkles className="h-4 w-4 shrink-0 text-[#1E6E68] dark:text-[#7AD4CC]" aria-hidden="true" />
                        <span className="truncate">{isUrdu ? 'مسنون اذکار' : 'Adhkar'}</span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[#1E6E68] dark:text-[#7AD4CC]">
                        {isUrdu ? 'صبح و شام' : 'Daily'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenWorshipSection('prayer');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-[#1F6A52]/[0.06] px-3 py-2 text-start text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#1F6A52]/[0.11] dark:bg-[#7FD1B2]/[0.08] dark:text-[#F2F0E9] dark:hover:bg-[#7FD1B2]/[0.14]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Compass className="h-4 w-4 shrink-0 text-[#1F6A52] dark:text-[#7FD1B2]" aria-hidden="true" />
                        <span className="truncate">{isUrdu ? 'اوقاتِ نماز و قبلہ' : 'Prayer & Qibla'}</span>
                      </span>
                      {worshipSummary.nextPrayerLabel && (
                        <span className="shrink-0 text-xs font-medium tabular-nums text-[#1F6A52] dark:text-[#7FD1B2]">
                          {worshipSummary.nextPrayerLabel}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenWorshipSection('kahf');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-[#C4882E]/[0.09] px-3 py-2 text-start text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#C4882E]/[0.15] dark:bg-[#E7BE74]/[0.10] dark:text-[#F2F0E9] dark:hover:bg-[#E7BE74]/[0.16]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <BookOpenCheck className="h-4 w-4 shrink-0 text-[#A06B22] dark:text-[#E7BE74]" aria-hidden="true" />
                        <span className="truncate">{t.worship.tabKahf}</span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-[#A06B22] dark:text-[#E7BE74]">
                        {worshipSummary.isFridayKahfDone
                          ? t.worship.todayCompleted
                          : worshipSummary.inKahfWindow
                            ? t.worship.todayRemaining
                            : t.worship.todayTapToOpen}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenWorshipSection('calendar');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-[#2D5D88]/[0.06] px-3 py-2 text-start text-sm font-medium text-[#1C2420] transition-colors hover:bg-[#2D5D88]/[0.11] dark:bg-[#8DC0EC]/[0.08] dark:text-[#F2F0E9] dark:hover:bg-[#8DC0EC]/[0.14]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <CalendarDays className="h-4 w-4 shrink-0 text-[#2D5D88] dark:text-[#8DC0EC]" aria-hidden="true" />
                        <span className="truncate">{isUrdu ? 'ہجری کیلنڈر' : 'Hijri Calendar'}</span>
                      </span>
                      {worshipSummary.hijriShort && (
                        <span className="shrink-0 text-xs font-medium text-[#2D5D88] dark:text-[#8DC0EC]">
                          {worshipSummary.hijriShort}
                        </span>
                      )}
                    </button>
                  </div>
                </section>

                {/* Category 2: Quick Write by Spiritual Pillar */}
                <section
                  aria-labelledby="menu-write-heading"
                  className="border-t border-[#1C2420]/10 pt-5 dark:border-white/10"
                >
                  <p
                    id="menu-write-heading"
                    className="px-2 text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                  >
                    {t.menu.writeSection}
                  </p>
                  <div className="mt-2 space-y-1">
                    {CATEGORY_LIST.map((cat) => {
                      const catTr = t.categories[cat.id];
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenComposerCategory(cat.id);
                          }}
                          className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start transition-colors hover:bg-[#1C2420]/[0.04] dark:hover:bg-white/[0.04]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#1C2420] dark:text-[#EBEAE4]">
                              {catTr.label}
                            </p>
                            <p
                              dir="rtl"
                              lang="ar"
                              className={`font-arabic text-xs leading-tight ${cat.accentTextClass}`}
                            >
                              {cat.arabicLabel}
                            </p>
                          </div>
                          <PenLine
                            className="h-3.5 w-3.5 shrink-0 text-[#647069] dark:text-[#9AA69F]"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Category 3: Browse Journal by Category */}
                <section
                  aria-labelledby="menu-browse-heading"
                  className="border-t border-[#1C2420]/10 pt-5 dark:border-white/10"
                >
                  <p
                    id="menu-browse-heading"
                    className="px-2 text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                  >
                    {t.menu.browseSection}
                  </p>
                  <div className="mt-2 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onBrowseJournalFilter('all');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                    >
                      <span className="truncate">{t.journal.all}</span>
                      <span className="shrink-0 text-xs tabular-nums text-[#647069] dark:text-[#9AA69F]">
                        {visibleEntries.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onBrowseJournalFilter('favorites');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Heart className="h-3.5 w-3.5 shrink-0 text-[#2E4A3E] dark:text-[#D5BE9C]" aria-hidden="true" />
                        <span className="truncate">{t.journal.favorites}</span>
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-[#647069] dark:text-[#9AA69F]">
                        {favoriteCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onBrowseJournalFilter('private');
                        onClose();
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#5A4E82] dark:text-[#BEB0E8]" aria-hidden="true" />
                        <span className="truncate">{t.privacy.filterPrivate}</span>
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-[#647069] dark:text-[#9AA69F]">
                        {isPrivacyUnlocked || !hasPrivacyPin ? privateCount : '•'}
                      </span>
                    </button>

                    {CATEGORY_LIST.map((cat) => {
                      const isLetterCat = cat.id === 'letter_to_allah';
                      const count = isLetterCat
                        ? entries.filter((e) => e.category === 'letter_to_allah').length
                        : visibleEntries.filter((e) => e.category === cat.id).length;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            onBrowseJournalFilter(cat.id);
                            onClose();
                          }}
                          className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {isLetterCat && (
                              <Lock
                                className="h-3.5 w-3.5 shrink-0 text-[#5A4E82] dark:text-[#BEB0E8]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate">
                              {t.categories[cat.id].shortLabel}
                            </span>
                          </span>
                          <span className="shrink-0 text-xs tabular-nums text-[#647069] dark:text-[#9AA69F]">
                            {!isLetterCat || isPrivacyUnlocked || !hasPrivacyPin ? count : '•'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Category 4: Widget, Sound & Atmosphere Quick Controls */}
                <section
                  aria-labelledby="menu-controls-heading"
                  className="border-t border-[#1C2420]/10 pt-5 pb-4 dark:border-white/10"
                >
                  <p
                    id="menu-controls-heading"
                    className="px-2 text-xs font-semibold text-[#5E6A63] dark:text-[#9CA7A1]"
                  >
                    {t.menu.controlsSection}
                  </p>
                  <div className="mt-2 space-y-1">
                    <button
                      type="button"
                      onClick={onToggleWidgetEnabled}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Power className="h-4 w-4 shrink-0 text-[#2E4A3E] dark:text-[#D5BE9C]" aria-hidden="true" />
                        <span className="truncate">{t.menu.widgetControl}</span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[#2E4A3E] dark:text-[#D5BE9C]">
                        {widgetEnabled ? t.menu.activeLabel : t.menu.offLabel}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={ambient.onTogglePlay}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {ambient.isPlaying ? (
                          <Volume2 className="h-4 w-4 shrink-0 text-[#2E4A3E] dark:text-[#D5BE9C]" aria-hidden="true" />
                        ) : (
                          <VolumeX className="h-4 w-4 shrink-0 text-[#647069] dark:text-[#9AA69F]" aria-hidden="true" />
                        )}
                        <span className="truncate">{soundLabel}</span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[#647069] dark:text-[#9AA69F]">
                        {ambient.isPlaying ? t.menu.playingLabel : t.menu.pausedLabel}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleLanguage}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Languages className="h-4 w-4 shrink-0 text-[#647069] dark:text-[#9AA69F]" aria-hidden="true" />
                        <span className="truncate">{t.menu.languageControl}</span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[#2E4A3E] dark:text-[#D5BE9C]">
                        {language === 'en' ? 'English → اُردُو' : 'اُردُو → English'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleTheme}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm text-[#35403A] transition-colors hover:bg-[#1C2420]/[0.04] dark:text-[#CBD3CE] dark:hover:bg-white/[0.04]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {theme === 'light' ? (
                          <Moon className="h-4 w-4 shrink-0 text-[#647069]" aria-hidden="true" />
                        ) : (
                          <Sun className="h-4 w-4 shrink-0 text-[#D5BE9C]" aria-hidden="true" />
                        )}
                        <span className="truncate">{t.menu.themeControl}</span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[#647069] dark:text-[#9AA69F]">
                        {theme === 'light' ? t.actions.daylight : t.actions.nightQuiet}
                      </span>
                    </button>
                  </div>
                </section>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};
