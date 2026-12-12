package com.waiqanaah.journal;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "WaiWidgetBridge")
public class WaiWidgetBridgePlugin extends Plugin {

    private String pendingBackupContent;

    @PluginMethod
    public void syncWidgetData(PluginCall call) {
        String entriesJson = call.getString("entriesJson", "[]");
        Integer rotationHours = call.getInt("rotationHours", 3);
        String enabledCategoriesJson = call.getString("enabledCategoriesJson", "[]");
        Boolean widgetEnabled = call.getBoolean("widgetEnabled", true);
        String pinnedEntryId = call.getString("pinnedEntryId", "");
        String language = call.getString("language", "en");
        String theme = call.getString("theme", "light");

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
            .putString(WaiWidgetProvider.KEY_THEME, theme != null ? theme : "light")
            .putInt(WaiWidgetProvider.KEY_MANUAL_OFFSET, 0)
            .apply();

        final boolean isDark = "dark".equals(theme);
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> MainActivity.applySystemBarTheme(getActivity(), isDark));
        }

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

    @PluginMethod
    public void exportBackupFile(PluginCall call) {
        String fileName = call.getString("fileName", "wai-qanaah-backup.json");
        String content = call.getString("content", "{}");
        pendingBackupContent = content != null ? content : "{}";

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, fileName);

        startActivityForResult(call, intent, "handleExportBackupResult");
    }

    @ActivityCallback
    private void handleExportBackupResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            pendingBackupContent = null;
            return;
        }

        String dataToWrite = pendingBackupContent != null ? pendingBackupContent : "{}";
        pendingBackupContent = null;

        if (
            result.getResultCode() != Activity.RESULT_OK ||
            result.getData() == null ||
            result.getData().getData() == null
        ) {
            JSObject ret = new JSObject();
            ret.put("saved", false);
            ret.put("cancelled", true);
            call.resolve(ret);
            return;
        }

        Uri uri = result.getData().getData();
        try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "w")) {
            if (out == null) {
                call.reject("Unable to open destination file for writing.");
                return;
            }
            out.write(dataToWrite.getBytes(StandardCharsets.UTF_8));
            out.flush();

            JSObject ret = new JSObject();
            ret.put("saved", true);
            ret.put("cancelled", false);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not save backup file: " + e.getMessage());
        }
    }

    @PluginMethod
    public void importBackupFile(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.putExtra(
            Intent.EXTRA_MIME_TYPES,
            new String[] { "application/json", "text/plain", "application/octet-stream" }
        );

        startActivityForResult(call, intent, "handleImportBackupResult");
    }

    @ActivityCallback
    private void handleImportBackupResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            return;
        }

        if (
            result.getResultCode() != Activity.RESULT_OK ||
            result.getData() == null ||
            result.getData().getData() == null
        ) {
            JSObject ret = new JSObject();
            ret.put("cancelled", true);
            call.resolve(ret);
            return;
        }

        Uri uri = result.getData().getData();
        try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
            if (in == null) {
                call.reject("Unable to open selected backup file.");
                return;
            }
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            byte[] chunk = new byte[4096];
            int bytesRead;
            while ((bytesRead = in.read(chunk)) != -1) {
                buffer.write(chunk, 0, bytesRead);
            }
            String content = buffer.toString(StandardCharsets.UTF_8.name());

            JSObject ret = new JSObject();
            ret.put("cancelled", false);
            ret.put("content", content);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not read backup file: " + e.getMessage());
        }
    }
}
