import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Languages, Moon, Plus, Sun } from 'lucide-react';
import { AmbientSoundControl } from './components/AmbientSoundControl';
import { BottomNav } from './components/BottomNav';
import { EntryComposerModal } from './components/EntryComposerModal';
import { EntryDetailModal } from './components/EntryDetailModal';
import { JournalView } from './components/JournalView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { ReflectionWidget } from './components/ReflectionWidget';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { SideMenuDrawer } from './components/SideMenuDrawer';
import { AppTab, TopBar } from './components/TopBar';
import { CATEGORY_LIST, CATEGORY_REGISTRY } from './config/categories';
import { useAmbientSound } from './hooks/useAmbientSound';
import { getTranslations } from './i18n/translations';
import { journalRepository } from './storage/journalRepository';
import {
  AmbientSettings,
  AppLanguage,
  AppSettings,
  EntryCategory,
  JournalEntry,
  ThemeMode,
  WidgetSettings,
} from './types/journal';
import { formatEntryDate, formatTodayHeading } from './utils/formatDate';
import { syncNativeAndroidWidget } from './utils/nativeWidgetBridge';
import {
  buildTodaySchedule,
  getCountdownToNextWindow,
  getEligibleWidgetEntries,
  getWindowInfoForDate,
  selectEntryForSlot,
} from './utils/widgetScheduler';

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
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [menuOpen, setMenuOpen] = useState(false);
  const [journalFilter, setJournalFilter] = useState<
    EntryCategory | 'all' | 'favorites'
  >('all');
  const [now, setNow] = useState<Date>(() => new Date());
  const [manualOffset, setManualOffset] = useState(0);

  // Composer & Detail modal state
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerCategory, setComposerCategory] = useState<EntryCategory>('tadabbur');
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  const handleUpdateAmbient = useCallback((nextAmbient: AmbientSettings) => {
    setSettings((prev) => ({ ...prev, ambient: nextAmbient }));
  }, []);

  const ambient = useAmbientSound(settings.ambient, handleUpdateAmbient);

  const t = useMemo(() => getTranslations(settings.language), [settings.language]);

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
    journalRepository.saveSettings(settings);
  }, [settings]);

  // Persist entries and sync native Android home screen widget & system bar theme whenever updated
  useEffect(() => {
    journalRepository.saveEntries(entries);
    void syncNativeAndroidWidget(entries, settings.widget, settings.language, settings.theme);
  }, [entries, settings.widget, settings.language, settings.theme]);

  // Live 1-second tick for the 3-hour countdown and automatic slot transition
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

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
    () => getEligibleWidgetEntries(entries, settings.widget),
    [entries, settings.widget]
  );

  const activeWidgetEntry = useMemo(
    () =>
      selectEntryForSlot(
        entries,
        settings.widget,
        windowInfo.globalSlotIndex,
        manualOffset
      ),
    [entries, settings.widget, windowInfo.globalSlotIndex, manualOffset]
  );

  const todaySchedule = useMemo(
    () => buildTodaySchedule(entries, settings.widget, now),
    [entries, settings.widget, now]
  );

  const selectedEntry = useMemo(
    () => entries.find((e) => e.id === selectedEntryId) ?? null,
    [entries, selectedEntryId]
  );

  const recentEntries = useMemo(() => entries.slice(0, 4), [entries]);

  const handleOpenComposer = (category: EntryCategory = 'tadabbur') => {
    setEditingEntry(null);
    setComposerCategory(category);
    setComposerOpen(true);
  };

  const handleEditEntry = (entry: JournalEntry) => {
    setSelectedEntryId(null);
    setEditingEntry(entry);
    setComposerCategory(entry.category);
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
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (settings.widget.pinnedEntryId === id) {
      setSettings((prev) => ({
        ...prev,
        widget: { ...prev.widget, pinnedEntryId: null },
      }));
    }
  };

  const handleToggleFavorite = (id: string) => {
    setEntries((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const handleToggleWidgetInclusion = (id: string) => {
    setEntries((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, includeInWidget: !item.includeInWidget }
          : item
      )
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

  const handleClearStarters = () => {
    setEntries((prev) => prev.filter((e) => !e.isStarter));
  };

  const handleExportBackup = () => {
    const payload = journalRepository.exportBackup(entries, settings);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `wai-qanaah-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (rawJson: string): { importedCount: number } => {
    const parsed = journalRepository.parseBackup(rawJson);
    setEntries((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const newOnes = parsed.entries.filter((e) => !existingIds.has(e.id));
      const merged = [...newOnes, ...prev].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return merged;
    });
    return { importedCount: parsed.entries.length };
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#1C2420] transition-colors duration-200 dark:bg-[#111614] dark:text-[#EBEAE4]">
      <TopBar
        language={settings.language}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenComposer={() => handleOpenComposer('tadabbur')}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <SideMenuDrawer
        isOpen={menuOpen}
        language={settings.language}
        theme={settings.theme}
        activeTab={activeTab}
        widgetEnabled={settings.widget.enabled}
        entries={entries}
        ambient={{
          isPlaying: ambient.isPlaying,
          sound: ambient.sound,
          customTrackName: ambient.customTrackName,
          onTogglePlay: ambient.togglePlay,
        }}
        onClose={() => setMenuOpen(false)}
        onSelectTab={setActiveTab}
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
                  {formatTodayHeading(now, settings.language)} ·{' '}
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
              onOpenEntry={(entry) => setSelectedEntryId(entry.id)}
              onWriteFirstEntry={() => handleOpenComposer('tadabbur')}
            />

            {/* Six Spiritual Pillars — Quick Write Entry Points */}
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
                  const count = entries.filter((e) => e.category === cat.id).length;
                  const catTr = t.categories[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleOpenComposer(cat.id)}
                      className="group flex flex-col justify-between rounded-2xl border border-[#1C2420]/10 bg-[#FCFBF8] p-5 text-start transition-colors duration-150 hover:border-[#2E4A3E]/35 hover:bg-white dark:border-white/10 dark:bg-[#171D1A] dark:hover:border-[#C6B08E]/35 dark:hover:bg-[#1C2320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4A3E]"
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
                          <span className="text-xs text-[#6B7670] tabular-nums dark:text-[#9AA69F]">
                            {count}{' '}
                            {count === 1 ? t.today.noteSingular : t.today.notePlural}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                          {catTr.label}
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-[#5E6A63] dark:text-[#9CA7A1]">
                          {catTr.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#2E4A3E] dark:text-[#D5BE9C]">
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
                          <p className="mt-1 truncate font-display text-xl font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
                            {entry.title}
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

        {activeTab === 'journal' && (
          <JournalView
            language={settings.language}
            entries={entries}
            activeFilter={journalFilter}
            onChangeFilter={setJournalFilter}
            onOpenEntry={(entry) => setSelectedEntryId(entry.id)}
            onOpenComposerWithCategory={(cat) => handleOpenComposer(cat)}
            onClearStarters={handleClearStarters}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleView
            language={settings.language}
            schedule={todaySchedule}
            widgetSettings={settings.widget}
            countdownFormatted={countdown.formatted}
            onUpdateWidgetSettings={handleUpdateWidgetSettings}
            onOpenEntry={(entry) => setSelectedEntryId(entry.id)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            entries={entries}
            settings={settings}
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
            onUpdateWidgetSettings={handleUpdateWidgetSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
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
        editingEntry={editingEntry}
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
        }}
        onSave={handleSaveEntry}
      />

      <EntryDetailModal
        language={settings.language}
        entry={selectedEntry}
        onClose={() => setSelectedEntryId(null)}
        onEdit={handleEditEntry}
        onDelete={handleDeleteEntry}
        onToggleFavorite={handleToggleFavorite}
        onToggleWidgetInclusion={handleToggleWidgetInclusion}
      />

      <OfflineIndicator language={settings.language} />
    </div>
  );
}

export default App;
