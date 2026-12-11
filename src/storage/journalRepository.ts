import { CATEGORY_LIST } from '../config/categories';
import { AppSettings, JournalBackupPayload, JournalEntry } from '../types/journal';

export const SCHEMA_VERSION = 1;
const ENTRIES_STORAGE_KEY = 'wai_qanaah_entries_v1';
const SETTINGS_STORAGE_KEY = 'wai_qanaah_settings_v1';
const CAT7_MIGRATION_KEY = 'wai_qanaah_cat7_migrated_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
  widget: {
    enabled: true,
    rotationHours: 3,
    enabledCategories: CATEGORY_LIST.map((c) => c.id),
    pinnedEntryId: null,
  },
  ambient: {
    sound: 'rain',
    volume: 0.35,
    customTrackName: undefined,
  },
};

/**
 * Gentle starter entries (one per pillar) so the 3-hour rotating widget comes alive immediately.
 * Every starter entry is clearly editable or removable, and can be cleared in one tap.
 */
export function createStarterEntries(): JournalEntry[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  return [
    {
      id: 'starter-tadabbur-1',
      category: 'tadabbur',
      title: 'Ease is woven inside the hardship, not only after it',
      surahReference: 'Surah Ash-Sharh 94:5–6',
      body: 'Reflecting on the wording "ma‘a al-‘usri yusra" — with hardship comes ease. Allah did not say only after it passes, rather even while inside a heavy day, hidden mercies are already accompanying me.',
      lessonLearned: 'Look for the quiet ease Allah placed inside today before waiting for tomorrow.',
      createdAt: new Date(now - day * 1).toISOString(),
      updatedAt: new Date(now - day * 1).toISOString(),
      includeInWidget: true,
      isFavorite: true,
      isStarter: true,
    },
    {
      id: 'starter-hardship-1',
      category: 'hardship',
      title: 'A delayed plan that tested my patience',
      body: 'Something I worked hard for did not unfold on my timeline today, and frustration tried to take over my chest.',
      lessonLearned: 'My urgency is not wisdom; Allah protects me through delays I do not yet understand.',
      strengthGained: 'It made me calmer under uncertainty and less attached to controlling outcomes.',
      createdAt: new Date(now - day * 2).toISOString(),
      updatedAt: new Date(now - day * 2).toISOString(),
      includeInWidget: true,
      isStarter: true,
    },
    {
      id: 'starter-deed-1',
      category: 'good_deed',
      title: 'Holding back a sharp reply and making du‘a instead',
      body: 'When I felt misunderstood, I chose silence, softened my tone, and asked Allah to bless the other person without telling anyone.',
      pureIntentionNote: 'Ya Allah, accept this quietly — solely seeking Your pleasure and a softer heart.',
      createdAt: new Date(now - day * 3).toISOString(),
      updatedAt: new Date(now - day * 3).toISOString(),
      includeInWidget: true,
      isStarter: true,
    },
    {
      id: 'starter-heart-1',
      category: 'heart_to_allah',
      title: 'Entrusting my worries about the months ahead',
      problemFaced: 'Overthinking responsibilities and feeling stretched thin between duties.',
      body: 'Ya Allah, You see every quiet weight I carry before I even find words for it. I place my efforts in Your hands and ask You to put barakah in my time and peace in my heart.',
      duaText: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي — O Lord, expand my chest for me and ease my task for me.',
      createdAt: new Date(now - day * 4).toISOString(),
      updatedAt: new Date(now - day * 4).toISOString(),
      includeInWidget: true,
      isFavorite: true,
      isStarter: true,
    },
    {
      id: 'starter-world-1',
      category: 'world_lesson',
      title: 'Listening fully before wanting to be understood',
      body: 'Watching an elder listen patiently to someone in distress reminded me how rare unhurried presence has become in this fast world.',
      lessonLearned: 'Presence is a form of sadaqah; giving someone calm attention heals more than quick advice.',
      createdAt: new Date(now - day * 5).toISOString(),
      updatedAt: new Date(now - day * 5).toISOString(),
      includeInWidget: true,
      isStarter: true,
    },
    {
      id: 'starter-past-1',
      category: 'past_experience',
      title: 'The season I thought I could not survive — yet I did',
      memoryContext: 'A difficult turning point from the past',
      body: 'Looking back at a chapter that once felt overwhelming, I now see how Allah gently closed doors that would have drained me and carried me into steadier ground.',
      lessonLearned: 'Every past storm I survived is living proof that Allah never abandoned me.',
      createdAt: new Date(now - day * 6).toISOString(),
      updatedAt: new Date(now - day * 6).toISOString(),
      includeInWidget: true,
      isStarter: true,
    },
    {
      id: 'starter-regret-1',
      category: 'regret_deed',
      title: 'Speaking impatiently when tired instead of pausing',
      body: 'I let tiredness control my tongue earlier today instead of taking a breath and answering gently.',
      lessonLearned: 'Pause and say Astaghfirullah before replying when tired; apologize promptly if I hurt someone.',
      duaText: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ — O Allah, forgive my slip and help me guard my tongue tomorrow.',
      createdAt: new Date(now - day * 7).toISOString(),
      updatedAt: new Date(now - day * 7).toISOString(),
      includeInWidget: true,
      isStarter: true,
    },
  ];
}

/**
 * Repository interface designed for future extensibility (e.g. swapping in cloud sync or encrypted storage later).
 */
export interface JournalRepository {
  loadEntries(): JournalEntry[];
  saveEntries(entries: JournalEntry[]): void;
  loadSettings(): AppSettings;
  saveSettings(settings: AppSettings): void;
  exportBackup(entries: JournalEntry[], settings: AppSettings): JournalBackupPayload;
  parseBackup(rawJson: string): JournalBackupPayload;
}

class LocalStorageJournalRepository implements JournalRepository {
  loadEntries(): JournalEntry[] {
    try {
      const raw = window.localStorage.getItem(ENTRIES_STORAGE_KEY);
      if (!raw) {
        const starters = createStarterEntries();
        this.saveEntries(starters);
        return starters;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as JournalEntry[];
      }
      return [];
    } catch {
      return createStarterEntries();
    }
  }

  saveEntries(entries: JournalEntry[]): void {
    try {
      window.localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Storage quota or restricted environment fallback
    }
  }

  loadSettings(): AppSettings {
    try {
      const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      const validSounds = new Set([
        'rain',
        'breeze',
        'night',
        'stream',
        'birds',
        'hearth',
        'custom',
      ]);
      const parsedSound = parsed.ambient?.sound;
      let enabledCategories =
        Array.isArray(parsed.widget?.enabledCategories) &&
        parsed.widget.enabledCategories.length > 0
          ? parsed.widget.enabledCategories
          : DEFAULT_SETTINGS.widget.enabledCategories;

      // One-time gentle migration so existing users get the 7th pillar enabled by default
      const migratedCat7 = window.localStorage.getItem(CAT7_MIGRATION_KEY);
      if (!migratedCat7) {
        if (!enabledCategories.includes('regret_deed')) {
          enabledCategories = [...enabledCategories, 'regret_deed'];
        }
        window.localStorage.setItem(CAT7_MIGRATION_KEY, '1');
      }

      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        language: parsed.language === 'ur' ? 'ur' : 'en',
        widget: {
          enabled:
            typeof parsed.widget?.enabled === 'boolean'
              ? parsed.widget.enabled
              : true,
          rotationHours: parsed.widget?.rotationHours ?? 3,
          enabledCategories,
          pinnedEntryId: parsed.widget?.pinnedEntryId ?? null,
        },
        ambient: {
          sound:
            parsedSound && validSounds.has(parsedSound) ? parsedSound : 'rain',
          volume:
            typeof parsed.ambient?.volume === 'number'
              ? Math.max(0.05, Math.min(1, parsed.ambient.volume))
              : DEFAULT_SETTINGS.ambient.volume,
          customTrackName:
            typeof parsed.ambient?.customTrackName === 'string'
              ? parsed.ambient.customTrackName
              : undefined,
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  saveSettings(settings: AppSettings): void {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage quota fallback
    }
  }

  exportBackup(entries: JournalEntry[], settings: AppSettings): JournalBackupPayload {
    return {
      schemaVersion: SCHEMA_VERSION,
      appName: "Wa'i & Qana'ah",
      exportedAt: new Date().toISOString(),
      entries,
      settings,
    };
  }

  parseBackup(rawJson: string): JournalBackupPayload {
    const parsed = JSON.parse(rawJson) as Partial<JournalBackupPayload>;
    if (!parsed || !Array.isArray(parsed.entries)) {
      throw new Error('This file does not contain a valid Wa‘i & Qana‘ah backup.');
    }
    const validEntries: JournalEntry[] = parsed.entries.filter(
      (item): item is JournalEntry =>
        Boolean(item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.category === 'string')
    );
    return {
      schemaVersion: typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : SCHEMA_VERSION,
      appName: parsed.appName ?? "Wa'i & Qana'ah",
      exportedAt: parsed.exportedAt ?? new Date().toISOString(),
      entries: validEntries,
      settings: parsed.settings ?? DEFAULT_SETTINGS,
    };
  }
}

export const journalRepository: JournalRepository = new LocalStorageJournalRepository();
