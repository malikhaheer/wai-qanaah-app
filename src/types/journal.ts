export type EntryCategory =
  | 'tadabbur'
  | 'world_lesson'
  | 'hardship'
  | 'good_deed'
  | 'regret_deed'
  | 'heart_to_allah'
  | 'past_experience';

export interface JournalEntry {
  id: string;
  category: EntryCategory;
  title: string;
  body: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  includeInWidget: boolean;
  isFavorite?: boolean;
  isStarter?: boolean;

  // Structured, category-specific fields (extensible for future reflection modules)
  surahReference?: string; // Tadabbur: e.g., "Surah Ash-Sharh 94:5-6"
  lessonLearned?: string; // Tadabbur, Worldly Lesson, Hardship, Past Experience
  strengthGained?: string; // Hardship: How this hardship made me stronger ultimately
  problemFaced?: string; // Heart to Allah: What problem I'm facing right now
  duaText?: string; // Heart to Allah: Du'a whispered / shared with Allah Ta'ala
  pureIntentionNote?: string; // Good Deed: Done purely for Allah (ikhlas reminder)
  memoryContext?: string; // Past Experience: When or where this happened
}

export interface WidgetSettings {
  enabled: boolean; // Turn widget ON/OFF from inside the app (syncs with home screen widget too)
  rotationHours: number; // Default: 3 hours
  enabledCategories: EntryCategory[];
  pinnedEntryId: string | null;
}

export type ThemeMode = 'light' | 'dark';

export type AppLanguage = 'en' | 'ur';

export type AmbientSoundType =
  | 'rain'
  | 'breeze'
  | 'night'
  | 'stream'
  | 'birds'
  | 'hearth'
  | 'custom';

export interface AmbientSettings {
  sound: AmbientSoundType;
  volume: number; // 0 to 1
  customTrackName?: string;
}

export interface AppSettings {
  theme: ThemeMode;
  language: AppLanguage;
  widget: WidgetSettings;
  ambient: AmbientSettings;
}

export interface JournalBackupPayload {
  schemaVersion: number;
  appName: string;
  exportedAt: string;
  entries: JournalEntry[];
  settings: AppSettings;
}
