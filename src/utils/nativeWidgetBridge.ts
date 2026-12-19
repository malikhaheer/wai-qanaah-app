import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';
import {
  AppLanguage,
  JournalEntry,
  ThemeMode,
  WidgetSettings,
  WorshipState,
} from '../types/journal';

export type NativeNotifStatus = 'granted' | 'denied' | 'prompt' | 'unsupported';

interface WaiWidgetBridgePlugin {
  syncWidgetData(options: {
    entriesJson: string;
    rotationHours: number;
    enabledCategoriesJson: string;
    widgetEnabled: boolean;
    pinnedEntryId: string;
    language: AppLanguage;
    theme: ThemeMode;
  }): Promise<{ synced: boolean }>;
  requestPinWidget(): Promise<{ supported: boolean; requested: boolean }>;
  exportBackupFile(options: {
    fileName: string;
    content: string;
  }): Promise<{ saved: boolean; cancelled: boolean }>;
  exportPdfFile(options: {
    fileName: string;
    base64Data: string;
  }): Promise<{ saved: boolean; cancelled: boolean }>;
  importBackupFile(): Promise<{ cancelled: boolean; content?: string }>;
  syncNotifications(options: {
    language: AppLanguage;
    todayDateKey: string;
    todayNamazDone: number;
    todayZikrTotal: number;
    dailyReportEnabled: boolean;
    dailyReportHour: number;
    dailyReportMinute: number;
    kahfEnabled: boolean;
    kahfDoneThisFriday: boolean;
    kahfFridayKey: string;
    zikrReminderEnabled: boolean;
    zikrIntervalHours: number;
    zikrLastRemindedAt: number;
  }): Promise<{ synced: boolean }>;
  getNotificationPermissionStatus(): Promise<{ status: NativeNotifStatus }>;
  requestNotificationPermission(): Promise<{ status: NativeNotifStatus }>;
  sendTestNotification(): Promise<{ sent: boolean }>;
  ensureMicrophonePermission(): Promise<{ status: 'granted' | 'denied' }>;
  isNativeSpeechAvailable(): Promise<{ available: boolean }>;
  startSpeechRecognition(options: { language: string }): Promise<{ started: boolean }>;
  stopSpeechRecognition(): Promise<{ stopped: boolean }>;
  addListener(
    eventName: 'speechPartial' | 'speechFinal' | 'speechState' | 'speechError',
    listenerFunc: (data: { text?: string; listening?: boolean; message?: string }) => void
  ): Promise<PluginListenerHandle>;
}

const WaiWidgetBridge = registerPlugin<WaiWidgetBridgePlugin>('WaiWidgetBridge');

export function isNativeAndroidApp(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

/**
 * Syncs the user's saved journal entries, language, theme, and widget ON/OFF + 3-hour rotation settings
 * into the native Android Home Screen Widget and system bar styling whenever running inside the Android APK.
 */
export async function syncNativeAndroidWidget(
  entries: JournalEntry[],
  widgetSettings: WidgetSettings,
  language: AppLanguage,
  theme: ThemeMode = 'light',
  showPrivateOnWidget = true,
  hiddenWidgetCategories: string[] = []
): Promise<void> {
  if (!isNativeAndroidApp()) {
    return;
  }

  try {
    const shielded = new Set(hiddenWidgetCategories);
    const widgetSafeEntries = entries.filter((entry) => {
      if (!entry.includeInWidget) return false;
      if (shielded.has(entry.category)) return false;
      if (entry.isPrivate && !showPrivateOnWidget) return false;
      return true;
    });

    await WaiWidgetBridge.syncWidgetData({
      entriesJson: JSON.stringify(widgetSafeEntries),
      rotationHours: widgetSettings.rotationHours,
      enabledCategoriesJson: JSON.stringify(
        widgetSettings.enabledCategories.filter((c) => !shielded.has(c))
      ),
      widgetEnabled: widgetSettings.enabled,
      pinnedEntryId: widgetSettings.pinnedEntryId ?? '',
      language,
      theme,
    });
  } catch {
    // Ignore if bridge is unavailable in preview/browser
  }
}

/**
 * Prompts the Android launcher (API 26+) to place the Wa'i home screen widget directly.
 */
export async function requestPinAndroidHomeWidget(): Promise<{
  supported: boolean;
  requested: boolean;
}> {
  if (!isNativeAndroidApp()) {
    return { supported: false, requested: false };
  }

  try {
    return await WaiWidgetBridge.requestPinWidget();
  } catch {
    return { supported: false, requested: false };
  }
}

/**
 * Saves a JSON backup file directly via Android Storage Access Framework (ACTION_CREATE_DOCUMENT).
 */
export async function exportNativeAndroidBackup(
  fileName: string,
  content: string
): Promise<{ handled: boolean; saved: boolean; cancelled: boolean }> {
  if (!isNativeAndroidApp()) {
    return { handled: false, saved: false, cancelled: false };
  }

  const res = await WaiWidgetBridge.exportBackupFile({ fileName, content });
  return {
    handled: true,
    saved: Boolean(res?.saved),
    cancelled: Boolean(res?.cancelled),
  };
}

/**
 * Saves a binary PDF file directly via Android Storage Access Framework (ACTION_CREATE_DOCUMENT).
 */
export async function exportNativeAndroidPdf(
  fileName: string,
  base64Data: string
): Promise<{ handled: boolean; saved: boolean; cancelled: boolean }> {
  if (!isNativeAndroidApp()) {
    return { handled: false, saved: false, cancelled: false };
  }

  const res = await WaiWidgetBridge.exportPdfFile({ fileName, base64Data });
  return {
    handled: true,
    saved: Boolean(res?.saved),
    cancelled: Boolean(res?.cancelled),
  };
}

/**
 * Opens Android's system file picker (ACTION_OPEN_DOCUMENT) and returns the selected JSON file text.
 */
export async function importNativeAndroidBackup(): Promise<{
  handled: boolean;
  cancelled: boolean;
  content?: string;
}> {
  if (!isNativeAndroidApp()) {
    return { handled: false, cancelled: false };
  }

  const res = await WaiWidgetBridge.importBackupFile();
  return {
    handled: true,
    cancelled: Boolean(res?.cancelled),
    content: res?.content,
  };
}

/**
 * Syncs daily Namaz & Azkar totals plus reminder schedules into Android AlarmManager
 * so notifications fire reliably at 10:00 PM daily, on Friday for Surah Al-Kahf, and for Zikr intervals.
 */
export async function syncNativeNotifications(options: {
  worship: WorshipState;
  language: AppLanguage;
  todayDateKey: string;
  todayNamazDone: number;
  todayZikrTotal: number;
  isFridayKahfDone: boolean;
  fridayKey: string;
}): Promise<void> {
  if (!isNativeAndroidApp()) {
    return;
  }

  try {
    await WaiWidgetBridge.syncNotifications({
      language: options.language,
      todayDateKey: options.todayDateKey,
      todayNamazDone: options.todayNamazDone,
      todayZikrTotal: options.todayZikrTotal,
      dailyReportEnabled: options.worship.dailyReport.enabled,
      dailyReportHour: options.worship.dailyReport.hour,
      dailyReportMinute: options.worship.dailyReport.minute,
      kahfEnabled: options.worship.kahf.enabled,
      kahfDoneThisFriday: options.isFridayKahfDone,
      kahfFridayKey: options.fridayKey,
      zikrReminderEnabled: options.worship.zikrReminder.enabled,
      zikrIntervalHours: options.worship.zikrReminder.intervalHours,
      zikrLastRemindedAt: options.worship.zikrReminder.lastRemindedAt,
    });
  } catch {
    // Ignore when native plugin is unavailable
  }
}

export async function getNativeNotificationPermission(): Promise<NativeNotifStatus> {
  if (!isNativeAndroidApp()) {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission === 'default' ? 'prompt' : Notification.permission;
  }

  try {
    const res = await WaiWidgetBridge.getNotificationPermissionStatus();
    return res?.status ?? 'prompt';
  } catch {
    return 'unsupported';
  }
}

export async function requestNativeNotificationPermission(): Promise<NativeNotifStatus> {
  if (!isNativeAndroidApp()) {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    const res = await Notification.requestPermission();
    return res === 'default' ? 'prompt' : res;
  }

  try {
    const res = await WaiWidgetBridge.requestNotificationPermission();
    return res?.status ?? 'denied';
  } catch {
    return 'denied';
  }
}

export async function sendNativeTestNotification(
  title: string,
  body: string
): Promise<boolean> {
  if (isNativeAndroidApp()) {
    try {
      const res = await WaiWidgetBridge.sendTestNotification();
      return Boolean(res?.sent);
    } catch {
      return false;
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: '/pwa-192x192.png' });
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export async function ensureNativeMicrophonePermission(): Promise<'granted' | 'denied'> {
  if (!isNativeAndroidApp()) {
    return 'granted';
  }
  try {
    const res = await WaiWidgetBridge.ensureMicrophonePermission();
    return res?.status === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export async function isNativeAndroidSpeechAvailable(): Promise<boolean> {
  if (!isNativeAndroidApp()) {
    return false;
  }
  try {
    const res = await WaiWidgetBridge.isNativeSpeechAvailable();
    return Boolean(res?.available);
  } catch {
    return false;
  }
}

export async function startNativeAndroidSpeech(language: string): Promise<boolean> {
  if (!isNativeAndroidApp()) {
    return false;
  }
  const res = await WaiWidgetBridge.startSpeechRecognition({ language });
  return Boolean(res?.started);
}

export async function stopNativeAndroidSpeech(): Promise<void> {
  if (!isNativeAndroidApp()) {
    return;
  }
  try {
    await WaiWidgetBridge.stopSpeechRecognition();
  } catch {
    // Ignore stop failure
  }
}

export async function subscribeNativeAndroidSpeech(handlers: {
  onPartial?: (text: string) => void;
  onFinal?: (text: string) => void;
  onState?: (listening: boolean) => void;
  onError?: (message: string) => void;
}): Promise<() => Promise<void>> {
  if (!isNativeAndroidApp()) {
    return async () => {};
  }

  const handles: PluginListenerHandle[] = [];
  if (handlers.onPartial) {
    handles.push(
      await WaiWidgetBridge.addListener('speechPartial', (d) => {
        if (typeof d?.text === 'string') handlers.onPartial?.(d.text);
      })
    );
  }
  if (handlers.onFinal) {
    handles.push(
      await WaiWidgetBridge.addListener('speechFinal', (d) => {
        if (typeof d?.text === 'string') handlers.onFinal?.(d.text);
      })
    );
  }
  if (handlers.onState) {
    handles.push(
      await WaiWidgetBridge.addListener('speechState', (d) => {
        if (typeof d?.listening === 'boolean') handlers.onState?.(d.listening);
      })
    );
  }
  if (handlers.onError) {
    handles.push(
      await WaiWidgetBridge.addListener('speechError', (d) => {
        handlers.onError?.(d?.message || 'Speech recognition error');
      })
    );
  }

  return async () => {
    await Promise.all(handles.map((h) => h.remove().catch(() => {})));
  };
}

