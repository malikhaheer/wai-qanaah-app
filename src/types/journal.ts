export type EntryCategory =
  | 'tadabbur'
  | 'world_lesson'
  | 'hardship'
  | 'good_deed'
  | 'regret_deed'
  | 'heart_to_allah'
  | 'letter_to_allah'
  | 'past_experience';

export interface VoiceNoteMeta {
  id: string;
  mimeType: string;
  durationSec: number;
  createdAt: string; // ISO timestamp
  label?: string;
}

export interface JournalEntry {
  id: string;
  category: EntryCategory;
  title: string;
  body: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  includeInWidget: boolean;
  isPrivate?: boolean;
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
  letterPageId?: string; // Letter to Allah: Selected stationery page template ID
  voiceNotes?: VoiceNoteMeta[]; // Recorded voice reflections across all categories
  // Trial Pack (spiritual-companion-pack-v1) optional fields
  tags?: string[];
  heartState?: import('../trialPack/trialPackTypes').HeartStateId;
  photos?: import('../trialPack/trialPackTypes').PhotoAttachmentMeta[];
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

export interface PrivacySettings {
  pinHash: string | null; // Iterated SHA-256 hash of salted PIN (never plaintext)
  pinSalt: string | null; // Random 16-byte hex salt
  showPrivateOnWidget: boolean; // Master switch: allow private entries marked includeInWidget on widget
  autoLockOnHide: boolean; // Re-lock private entries automatically when leaving the app
}

export interface AppSettings {
  theme: ThemeMode;
  language: AppLanguage;
  fontScale: number; // 0.9 to 1.45 reading & writing scale multiplier (default 1)
  widget: WidgetSettings;
  ambient: AmbientSettings;
  privacy: PrivacySettings;
}

export interface JournalBackupPayload {
  schemaVersion: number;
  appName: string;
  exportedAt: string;
  entries: JournalEntry[];
  settings: AppSettings;
  worship?: WorshipState;
  voiceNoteBlobs?: Record<string, { mimeType: string; base64: string }>;
  // Trial Pack optional photo attachment blobs
  photoBlobs?: Record<string, { mimeType: string; base64: string }>;
}

export type PrayerId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerStatus = 'none' | 'prayed' | 'jamaah' | 'qada';

export interface DailyNamazRecord {
  dateKey: string; // YYYY-MM-DD local date
  prayers: Record<PrayerId, PrayerStatus>;
  tahajjud?: boolean;
  witr?: boolean;
}

export interface ZikrItem {
  id: string;
  arabic: string;
  transliteration: string;
  meaningEn: string;
  meaningUr: string;
  target: number;
  count: number;
  isCustom?: boolean;
}

export interface ZikrReminderSettings {
  enabled: boolean;
  intervalHours: number; // e.g., 1, 2, 3, 4
  lastRemindedAt: number; // timestamp ms
}

export interface KahfReminderSettings {
  enabled: boolean;
  completedFridays: string[]; // YYYY-MM-DD keys of Fridays completed
}

export interface DailyReportSettings {
  enabled: boolean;
  hour: number; // 0-23, default 22 (10:00 PM)
  minute: number; // 0-59, default 0
}

export interface WorshipState {
  zikrItems: ZikrItem[];
  activeZikrId: string;
  todayZikrDate: string;
  todayZikrTotal: number;
  lifetimeZikrTotal: number;
  zikrReminder: ZikrReminderSettings;
  namazHistory: Record<string, DailyNamazRecord>;
  kahf: KahfReminderSettings;
  dailyReport: DailyReportSettings;
}

