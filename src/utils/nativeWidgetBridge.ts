import { Capacitor, registerPlugin } from '@capacitor/core';
import { AppLanguage, JournalEntry, WidgetSettings } from '../types/journal';

interface WaiWidgetBridgePlugin {
  syncWidgetData(options: {
    entriesJson: string;
    rotationHours: number;
    enabledCategoriesJson: string;
    widgetEnabled: boolean;
    pinnedEntryId: string;
    language: AppLanguage;
  }): Promise<{ synced: boolean }>;
  requestPinWidget(): Promise<{ supported: boolean; requested: boolean }>;
}

const WaiWidgetBridge = registerPlugin<WaiWidgetBridgePlugin>('WaiWidgetBridge');

export function isNativeAndroidApp(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

/**
 * Syncs the user's saved journal entries, language, and widget ON/OFF + 3-hour rotation settings
 * into the native Android Home Screen Widget whenever running inside the Android APK.
 */
export async function syncNativeAndroidWidget(
  entries: JournalEntry[],
  widgetSettings: WidgetSettings,
  language: AppLanguage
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
