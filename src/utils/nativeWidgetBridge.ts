import { Capacitor, registerPlugin } from '@capacitor/core';
import { AppLanguage, JournalEntry, ThemeMode, WidgetSettings } from '../types/journal';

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
  importBackupFile(): Promise<{ cancelled: boolean; content?: string }>;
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
  theme: ThemeMode = 'light'
): Promise<void> {
  if (!isNativeAndroidApp()) {
    return;
  }

  try {
    await WaiWidgetBridge.syncWidgetData({
      entriesJson: JSON.stringify(entries),
      rotationHours: widgetSettings.rotationHours,
      enabledCategoriesJson: JSON.stringify(widgetSettings.enabledCategories),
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
