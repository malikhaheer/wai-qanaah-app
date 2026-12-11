package com.waiqanaah.journal;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WaiWidgetBridge")
public class WaiWidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void syncWidgetData(PluginCall call) {
        String entriesJson = call.getString("entriesJson", "[]");
        Integer rotationHours = call.getInt("rotationHours", 3);
        String enabledCategoriesJson = call.getString("enabledCategoriesJson", "[]");
        Boolean widgetEnabled = call.getBoolean("widgetEnabled", true);
        String pinnedEntryId = call.getString("pinnedEntryId", "");
        String language = call.getString("language", "en");

        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(
            WaiWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );

        prefs.edit()
            .putBoolean(WaiWidgetProvider.KEY_WIDGET_ENABLED, widgetEnabled == null || widgetEnabled)
            .putString(WaiWidgetProvider.KEY_ENTRIES_JSON, entriesJson)
            .putInt(
                WaiWidgetProvider.KEY_ROTATION_HOURS,
                rotationHours != null ? rotationHours : 3
            )
            .putString(WaiWidgetProvider.KEY_ENABLED_CATEGORIES, enabledCategoriesJson)
            .putString(WaiWidgetProvider.KEY_PINNED_ENTRY_ID, pinnedEntryId != null ? pinnedEntryId : "")
            .putString(WaiWidgetProvider.KEY_LANGUAGE, language != null ? language : "en")
            .putInt(WaiWidgetProvider.KEY_MANUAL_OFFSET, 0)
            .apply();

        WaiWidgetProvider.updateAllWidgets(context);

        JSObject ret = new JSObject();
        ret.put("synced", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        Context context = getContext();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        boolean supported = false;
        boolean requested = false;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && manager != null) {
            if (manager.isRequestPinAppWidgetSupported()) {
                supported = true;
                ComponentName provider = new ComponentName(context, WaiWidgetProvider.class);
                requested = manager.requestPinAppWidget(provider, null, null);
            }
        }

        JSObject ret = new JSObject();
        ret.put("supported", supported);
        ret.put("requested", requested);
        call.resolve(ret);
    }
}
