import { EntryCategory, JournalEntry, WidgetSettings } from '../types/journal';

export interface TimeWindowInfo {
  slotIndexOfDay: number; // 0..(24/rotationHours - 1)
  globalSlotIndex: number; // Monotonically increasing across days
  label: string;
  arabicWindow: string;
  startHour: number;
  endHour: number;
  rangeLabel: string;
}

export interface ScheduledWidgetSlot {
  window: TimeWindowInfo;
  entry: JournalEntry | null;
  isCurrent: boolean;
}

const THREE_HOUR_WINDOWS: Array<{ label: string; arabic: string }> = [
  { label: 'Late Night', arabic: 'قِيَامٌ' },
  { label: 'Pre-Dawn', arabic: 'سَحَرٌ' },
  { label: 'Morning', arabic: 'ضُحًى' },
  { label: 'Forenoon', arabic: 'إِشْرَاقٌ' },
  { label: 'Midday', arabic: 'ظَهِيرَةٌ' },
  { label: 'Afternoon', arabic: 'عَصْرٌ' },
  { label: 'Evening', arabic: 'مَغْرِبٌ' },
  { label: 'Night', arabic: 'عِشَاءٌ' },
];

function formatHour(hour24: number): string {
  const normalized = ((hour24 % 24) + 24) % 24;
  if (normalized === 0) return '12:00 AM';
  if (normalized === 12) return '12:00 PM';
  if (normalized < 12) return `${normalized}:00 AM`;
  return `${normalized - 12}:00 PM`;
}

/**
 * Computes the local-time slot index for the current date and rotation interval (default 3 hours).
 * Using local midnight anchors ensures windows cleanly align with 12AM, 3AM, 6AM, 9AM, 12PM, 3PM, 6PM, 9PM.
 */
export function getWindowInfoForDate(date: Date, rotationHours = 3): TimeWindowInfo {
  const safeHours = Math.max(1, Math.min(12, Math.floor(rotationHours)));
  const slotsPerDay = Math.floor(24 / safeHours);
  const slotIndexOfDay = Math.min(slotsPerDay - 1, Math.floor(date.getHours() / safeHours));

  // Local day ordinal so the sequence rotates freshly every day
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayOrdinal = Math.floor(localMidnight.getTime() / (24 * 60 * 60 * 1000));
  const globalSlotIndex = dayOrdinal * slotsPerDay + slotIndexOfDay;

  const startHour = slotIndexOfDay * safeHours;
  const endHour = (startHour + safeHours) % 24;

  const threeHourBucket = Math.floor(startHour / 3) % THREE_HOUR_WINDOWS.length;
  const meta = THREE_HOUR_WINDOWS[threeHourBucket];

  return {
    slotIndexOfDay,
    globalSlotIndex,
    label: meta.label,
    arabicWindow: meta.arabic,
    startHour,
    endHour,
    rangeLabel: `${formatHour(startHour)} – ${formatHour(endHour)}`,
  };
}

/**
 * Returns remaining time in milliseconds and formatted HH:MM:SS until the next rotation window.
 */
export function getCountdownToNextWindow(now: Date, rotationHours = 3): {
  remainingMs: number;
  formatted: string;
  progressPercent: number;
} {
  const safeHours = Math.max(1, Math.min(12, Math.floor(rotationHours)));
  const currentSlot = Math.floor(now.getHours() / safeHours);
  const windowStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    currentSlot * safeHours,
    0,
    0,
    0
  );
  const nextWindow = new Date(windowStart.getTime() + safeHours * 60 * 60 * 1000);
  const totalWindowMs = safeHours * 60 * 60 * 1000;
  const remainingMs = Math.max(0, nextWindow.getTime() - now.getTime());
  const elapsedMs = Math.min(totalWindowMs, Math.max(0, now.getTime() - windowStart.getTime()));

  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    remainingMs,
    formatted: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
    progressPercent: Math.round((elapsedMs / totalWindowMs) * 100),
  };
}

/**
 * Deterministic hash so each 3-hour slot consistently displays the same reflection
 * throughout its 3-hour window, while cycling across categories for balanced daily variety.
 */
function deterministicHash(seed: number): number {
  let x = (seed ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export function getEligibleWidgetEntries(
  entries: JournalEntry[],
  widgetSettings: WidgetSettings,
  showPrivateOnWidget = true,
  hiddenWidgetCategories: EntryCategory[] = []
): JournalEntry[] {
  const enabledSet = new Set<EntryCategory>(widgetSettings.enabledCategories);
  const shieldedSet = new Set<EntryCategory>(hiddenWidgetCategories);
  return entries.filter((e) => {
    if (!e.includeInWidget) return false;
    if (!enabledSet.has(e.category)) return false;
    if (shieldedSet.has(e.category)) return false;
    if (e.isPrivate && !showPrivateOnWidget) return false;
    return true;
  });
}

/**
 * Selects a balanced entry for a given globalSlotIndex.
 * Cycles through available categories across consecutive 3-hour slots so the user sees
 * Tadabbur, Good Deed, Hardship Strength, Du'a, Worldly Lesson, and Past Experience in harmonious rhythm.
 */
export function selectEntryForSlot(
  entries: JournalEntry[],
  widgetSettings: WidgetSettings,
  globalSlotIndex: number,
  manualOffset = 0,
  showPrivateOnWidget = true,
  hiddenWidgetCategories: EntryCategory[] = []
): JournalEntry | null {
  const eligible = getEligibleWidgetEntries(
    entries,
    widgetSettings,
    showPrivateOnWidget,
    hiddenWidgetCategories
  );
  if (eligible.length === 0) return null;

  // If user pinned an entry and hasn't manually stepped away
  if (widgetSettings.pinnedEntryId && manualOffset === 0) {
    const pinned = eligible.find((e) => e.id === widgetSettings.pinnedEntryId);
    if (pinned) return pinned;
  }

  // Group eligible entries by category for balanced cross-pillar rotation
  const byCategory = new Map<EntryCategory, JournalEntry[]>();
  for (const entry of eligible) {
    const list = byCategory.get(entry.category) ?? [];
    list.push(entry);
    byCategory.set(entry.category, list);
  }

  const activeCategories = Array.from(byCategory.keys());
  const effectiveSlot = globalSlotIndex + manualOffset;
  const catIndex =
    ((effectiveSlot % activeCategories.length) + activeCategories.length) %
    activeCategories.length;
  const chosenCategory = activeCategories[catIndex];
  const bucket = byCategory.get(chosenCategory) ?? eligible;

  // Pick within the category deterministically based on cycle number
  const cycleRound = Math.floor(effectiveSlot / activeCategories.length);
  const entryIndex = deterministicHash(cycleRound * 31 + catIndex * 17) % bucket.length;
  return bucket[entryIndex];
}

/**
 * Builds the complete schedule of reflection windows for today (8 windows when rotationHours = 3).
 */
export function buildTodaySchedule(
  entries: JournalEntry[],
  widgetSettings: WidgetSettings,
  now: Date,
  showPrivateOnWidget = true,
  hiddenWidgetCategories: EntryCategory[] = []
): ScheduledWidgetSlot[] {
  const safeHours = Math.max(1, Math.min(12, Math.floor(widgetSettings.rotationHours)));
  const slotsPerDay = Math.floor(24 / safeHours);
  const currentWindow = getWindowInfoForDate(now, safeHours);

  const schedule: ScheduledWidgetSlot[] = [];
  for (let i = 0; i < slotsPerDay; i++) {
    const slotDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      i * safeHours,
      0,
      0,
      0
    );
    const windowInfo = getWindowInfoForDate(slotDate, safeHours);
    const entry = selectEntryForSlot(
      entries,
      { ...widgetSettings, pinnedEntryId: null },
      windowInfo.globalSlotIndex,
      0,
      showPrivateOnWidget,
      hiddenWidgetCategories
    );
    schedule.push({
      window: windowInfo,
      entry,
      isCurrent: windowInfo.slotIndexOfDay === currentWindow.slotIndexOfDay,
    });
  }
  return schedule;
}
