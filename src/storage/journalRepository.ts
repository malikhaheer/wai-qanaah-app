import { CATEGORY_LIST } from '../config/categories';
import { AppSettings, JournalBackupPayload, JournalEntry, WorshipState } from '../types/journal';

export const SCHEMA_VERSION = 2;
const ENTRIES_STORAGE_KEY = 'wai_qanaah_entries_v1';
const SETTINGS_STORAGE_KEY = 'wai_qanaah_settings_v1';
const CAT7_MIGRATION_KEY = 'wai_qanaah_cat7_migrated_v1';
const LETTER_PRIVATE_ENTRIES_KEY = 'wai_qanaah_letter_private_entries_v1';
const LETTER_PRIVATE_SETTINGS_KEY = 'wai_qanaah_letter_private_settings_v1';
const CLEAR_STARTERS_MIGRATION_KEY = 'wai_qanaah_cleared_starters_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
  fontScale: 1,
  widget: {
    enabled: true,
    rotationHours: 3,
    enabledCategories: CATEGORY_LIST.map((c) => c.id).filter(
      (id) => id !== 'letter_to_allah'
    ),
    pinnedEntryId: null,
  },
  ambient: {
    sound: 'rain',
    volume: 0.35,
    customTrackName: undefined,
  },
  privacy: {
    pinHash: null,
    pinSalt: null,
    showPrivateOnWidget: true,
    autoLockOnHide: true,
  },
};

export function createStarterEntries(): JournalEntry[] {
  return [];
}

/**
 * Repository interface designed for future extensibility (e.g. swapping in cloud sync or encrypted storage later).
 */
export interface JournalRepository {
  loadEntries(): JournalEntry[];
  saveEntries(entries: JournalEntry[]): void;
  loadSettings(): AppSettings;
  saveSettings(settings: AppSettings): void;
  exportBackup(
    entries: JournalEntry[],
    settings: AppSettings,
    worship?: WorshipState,
    voiceNoteBlobs?: Record<string, { mimeType: string; base64: string }>,
    photoBlobs?: Record<string, { mimeType: string; base64: string }>
  ): JournalBackupPayload;
  parseBackup(rawJson: string): JournalBackupPayload;
}

class LocalStorageJournalRepository implements JournalRepository {
  loadEntries(): JournalEntry[] {
    try {
      const raw = window.localStorage.getItem(ENTRIES_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      let entries = parsed as JournalEntry[];

      // One-time cleanup of old pre-seeded sample entries while preserving all user-written entries
      if (!window.localStorage.getItem(CLEAR_STARTERS_MIGRATION_KEY)) {
        const userOnly = entries.filter((entry) => !entry.isStarter);
        if (userOnly.length !== entries.length) {
          entries = userOnly;
          this.saveEntries(entries);
        }
        window.localStorage.setItem(CLEAR_STARTERS_MIGRATION_KEY, '1');
      }

      // One-time migration: move all existing Letter to Allah entries into Private & off the widget
      if (!window.localStorage.getItem(LETTER_PRIVATE_ENTRIES_KEY)) {
        let changed = false;
        entries = entries.map((entry) => {
          if (entry.category === 'letter_to_allah' && (!entry.isPrivate || entry.includeInWidget)) {
            changed = true;
            return { ...entry, isPrivate: true, includeInWidget: false };
          }
          return entry;
        });
        if (changed) {
          this.saveEntries(entries);
        }
        window.localStorage.setItem(LETTER_PRIVATE_ENTRIES_KEY, '1');
      }

      return entries;
    } catch {
      return [];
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

      // One-time migration: keep Letter to Allah off the widget by default (opt-in only)
      const migratedLetterPrivate = window.localStorage.getItem(LETTER_PRIVATE_SETTINGS_KEY);
      if (!migratedLetterPrivate) {
        enabledCategories = enabledCategories.filter((id) => id !== 'letter_to_allah');
        window.localStorage.setItem(LETTER_PRIVATE_SETTINGS_KEY, '1');
      }

      const rawScale = parsed.fontScale;
      const fontScale =
        typeof rawScale === 'number' && Number.isFinite(rawScale)
          ? Math.max(0.9, Math.min(1.45, Math.round(rawScale * 100) / 100))
          : 1;

      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        language: parsed.language === 'ur' ? 'ur' : 'en',
        fontScale,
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
        privacy: {
          pinHash:
            typeof parsed.privacy?.pinHash === 'string' &&
            parsed.privacy.pinHash.length > 0
              ? parsed.privacy.pinHash
              : null,
          pinSalt:
            typeof parsed.privacy?.pinSalt === 'string' &&
            parsed.privacy.pinSalt.length > 0
              ? parsed.privacy.pinSalt
              : null,
          showPrivateOnWidget:
            typeof parsed.privacy?.showPrivateOnWidget === 'boolean'
              ? parsed.privacy.showPrivateOnWidget
              : true,
          autoLockOnHide:
            typeof parsed.privacy?.autoLockOnHide === 'boolean'
              ? parsed.privacy.autoLockOnHide
              : true,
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

  exportBackup(
    entries: JournalEntry[],
    settings: AppSettings,
    worship?: WorshipState,
    voiceNoteBlobs?: Record<string, { mimeType: string; base64: string }>,
    photoBlobs?: Record<string, { mimeType: string; base64: string }>
  ): JournalBackupPayload {
    return {
      schemaVersion: SCHEMA_VERSION,
      appName: "Wa'i & Qana'ah",
      exportedAt: new Date().toISOString(),
      entries,
      settings,
      ...(worship ? { worship } : {}),
      ...(voiceNoteBlobs && Object.keys(voiceNoteBlobs).length > 0
        ? { voiceNoteBlobs }
        : {}),
      ...(photoBlobs && Object.keys(photoBlobs).length > 0
        ? { photoBlobs }
        : {}),
    };
  }

  parseBackup(rawJson: string): JournalBackupPayload {
    const trimmed = rawJson.trim();
    const parsed = JSON.parse(trimmed) as Partial<JournalBackupPayload>;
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
      ...(parsed.worship && typeof parsed.worship === 'object'
        ? { worship: parsed.worship }
        : {}),
      ...(parsed.voiceNoteBlobs && typeof parsed.voiceNoteBlobs === 'object'
        ? { voiceNoteBlobs: parsed.voiceNoteBlobs }
        : {}),
      ...(parsed.photoBlobs && typeof parsed.photoBlobs === 'object'
        ? { photoBlobs: parsed.photoBlobs }
        : {}),
    };
  }
}

export const journalRepository: JournalRepository = new LocalStorageJournalRepository();
