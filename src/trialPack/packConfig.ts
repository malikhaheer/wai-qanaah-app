import { EntryCategory } from '../types/journal';

export const TRIAL_PACK_ID = 'spiritual-companion-pack-v1';
export const TRIAL_PACK_NAME_EN = 'Spiritual Companion';
export const TRIAL_PACK_NAME_UR = 'روحانی ساتھی';
export const TRIAL_PACK_BADGE_EN = 'Companion';
export const TRIAL_PACK_BADGE_UR = 'روحانی ٹولز';
export const TRIAL_PACK_STORAGE_KEY = 'wai_qanaah_trial_pack_v1';

export type CalculationMethodId =
  | 'karachi'
  | 'mwl'
  | 'isna'
  | 'umm_al_qura'
  | 'egypt';

export type AsrSchoolId = 'hanafi';

export type BackupFrequency = 'off' | 'daily' | 'weekly';

export interface TrialPackSettings {
  enabled: boolean; // Master toggle for the entire Trial Pack
  features: {
    biometricAndShield: boolean;
    autoBackup: boolean;
    kahfReader: boolean;
    prayerAndQibla: boolean;
    adhkar: boolean;
    hijriCalendar: boolean;
    voiceUpgrades: boolean;
    tagsAndHeartState: boolean;
    nightlyMuhasabah: boolean;
    photosAndQuoteCards: boolean;
  };
  // Privacy & widget shield extensions
  biometricCredentialId: string | null;
  biometricEnabled: boolean;
  lockVoiceNotesWhenLocked: boolean;
  hiddenWidgetCategories: EntryCategory[];
  // Automatic backup settings
  backupFrequency: BackupFrequency;
  lastAutoBackupAt: string | null;
  backupFolderName: string | null;
  // Prayer times & Qibla settings
  cityName: string;
  latitude: number;
  longitude: number;
  calculationMethod: CalculationMethodId;
  asrSchool: AsrSchoolId;
  liveLocationEnabled?: boolean;
  prayerNotificationsEnabled: boolean;
  hijriAdjustmentDays: number; // -2 to +2
  // Adhkar progress state
  adhkarDateKey: string;
  adhkarCounts: Record<string, number>;
  // Nightly Muhasabah completion tracking
  lastMuhasabahDateKey: string | null;
}

export const DEFAULT_TRIAL_PACK_SETTINGS: TrialPackSettings = {
  enabled: true,
  features: {
    biometricAndShield: true,
    autoBackup: true,
    kahfReader: true,
    prayerAndQibla: true,
    adhkar: true,
    hijriCalendar: true,
    voiceUpgrades: true,
    tagsAndHeartState: true,
    nightlyMuhasabah: true,
    photosAndQuoteCards: true,
  },
  biometricCredentialId: null,
  biometricEnabled: false,
  lockVoiceNotesWhenLocked: true,
  hiddenWidgetCategories: [],
  backupFrequency: 'weekly',
  lastAutoBackupAt: null,
  backupFolderName: null,
  cityName: 'Karachi',
  latitude: 24.8607,
  longitude: 67.0011,
  calculationMethod: 'karachi',
  asrSchool: 'hanafi',
  liveLocationEnabled: false,
  prayerNotificationsEnabled: false,
  hijriAdjustmentDays: 0,
  adhkarDateKey: '',
  adhkarCounts: {},
  lastMuhasabahDateKey: null,
};

export function loadTrialPackSettings(): TrialPackSettings {
  try {
    const raw = window.localStorage.getItem(TRIAL_PACK_STORAGE_KEY);
    if (!raw) return DEFAULT_TRIAL_PACK_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<TrialPackSettings>;
    return {
      ...DEFAULT_TRIAL_PACK_SETTINGS,
      ...parsed,
      features: {
        ...DEFAULT_TRIAL_PACK_SETTINGS.features,
        ...(parsed.features ?? {}),
      },
      hiddenWidgetCategories: Array.isArray(parsed.hiddenWidgetCategories)
        ? parsed.hiddenWidgetCategories
        : [],
      adhkarCounts:
        parsed.adhkarCounts && typeof parsed.adhkarCounts === 'object'
          ? parsed.adhkarCounts
          : {},
      asrSchool: 'hanafi',
      hijriAdjustmentDays:
        typeof parsed.hijriAdjustmentDays === 'number'
          ? Math.max(-2, Math.min(2, Math.round(parsed.hijriAdjustmentDays)))
          : 0,
    };
  } catch {
    return DEFAULT_TRIAL_PACK_SETTINGS;
  }
}

export function saveTrialPackSettings(settings: TrialPackSettings): void {
  try {
    window.localStorage.setItem(TRIAL_PACK_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
