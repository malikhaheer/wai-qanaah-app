package com.waiqanaah.journal;

import android.Manifest;
import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;

@CapacitorPlugin(
    name = "WaiWidgetBridge",
    permissions = {
        @Permission(
            alias = WaiWidgetBridgePlugin.NOTIFICATIONS_ALIAS,
            strings = { Manifest.permission.POST_NOTIFICATIONS }
        ),
        @Permission(
            alias = WaiWidgetBridgePlugin.MICROPHONE_ALIAS,
            strings = { Manifest.permission.RECORD_AUDIO }
        )
    }
)
public class WaiWidgetBridgePlugin extends Plugin {

    static final String NOTIFICATIONS_ALIAS = "notifications";
    static final String MICROPHONE_ALIAS = "microphone";
    private String pendingBackupContent;
    private String pendingPdfBase64;
    private SpeechRecognizer speechRecognizer;
    private boolean speechListeningActive = false;
    private String activeSpeechLanguage = "en-US";
    private String lastPartialSpeech = "";
    private int consecutiveNetworkErrors = 0;
    private Runnable pendingRestartRunnable;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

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
    public void exportPdfFile(PluginCall call) {
        String fileName = call.getString("fileName", "wai-qanaah-journal.pdf");
        String base64Data = call.getString("base64Data", "");
        pendingPdfBase64 = base64Data != null ? base64Data : "";

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/pdf");
        intent.putExtra(Intent.EXTRA_TITLE, fileName);

        startActivityForResult(call, intent, "handleExportPdfResult");
    }

    @ActivityCallback
    private void handleExportPdfResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            pendingPdfBase64 = null;
            return;
        }

        String rawBase64 = pendingPdfBase64 != null ? pendingPdfBase64 : "";
        pendingPdfBase64 = null;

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
                call.reject("Unable to open destination PDF file for writing.");
                return;
            }
            byte[] pdfBytes = Base64.decode(rawBase64, Base64.DEFAULT);
            out.write(pdfBytes);
            out.flush();

            JSObject ret = new JSObject();
            ret.put("saved", true);
            ret.put("cancelled", false);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not save PDF file: " + e.getMessage());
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

    @PluginMethod
    public void syncNotifications(PluginCall call) {
        String language = call.getString("language", "en");
        String todayDateKey = call.getString("todayDateKey", "");
        Integer todayNamazDone = call.getInt("todayNamazDone", 0);
        Integer todayZikrTotal = call.getInt("todayZikrTotal", 0);
        Boolean dailyReportEnabled = call.getBoolean("dailyReportEnabled", true);
        Integer dailyReportHour = call.getInt("dailyReportHour", 22);
        Integer dailyReportMinute = call.getInt("dailyReportMinute", 0);
        Boolean kahfEnabled = call.getBoolean("kahfEnabled", true);
        Boolean kahfDoneThisFriday = call.getBoolean("kahfDoneThisFriday", false);
        String kahfFridayKey = call.getString("kahfFridayKey", "");
        Boolean zikrReminderEnabled = call.getBoolean("zikrReminderEnabled", true);
        Integer zikrIntervalHours = call.getInt("zikrIntervalHours", 2);
        Double zikrLastRemindedAtDouble = call.getDouble("zikrLastRemindedAt", (double) System.currentTimeMillis());

        long zikrLastAt = zikrLastRemindedAtDouble != null
            ? zikrLastRemindedAtDouble.longValue()
            : System.currentTimeMillis();

        WaiNotificationScheduler.saveConfigAndSchedule(
            getContext(),
            language,
            todayDateKey,
            todayNamazDone != null ? todayNamazDone : 0,
            todayZikrTotal != null ? todayZikrTotal : 0,
            dailyReportEnabled == null || dailyReportEnabled,
            dailyReportHour != null ? dailyReportHour : 22,
            dailyReportMinute != null ? dailyReportMinute : 0,
            kahfEnabled == null || kahfEnabled,
            kahfDoneThisFriday != null && kahfDoneThisFriday,
            kahfFridayKey,
            zikrReminderEnabled == null || zikrReminderEnabled,
            zikrIntervalHours != null ? zikrIntervalHours : 2,
            zikrLastAt
        );

        JSObject ret = new JSObject();
        ret.put("synced", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void getNotificationPermissionStatus(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("status", resolveNotificationPermissionString());
        call.resolve(ret);
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (WaiNotificationScheduler.hasNotificationPermission(getContext())) {
                WaiNotificationScheduler.rescheduleAll(getContext());
                JSObject ret = new JSObject();
                ret.put("status", "granted");
                call.resolve(ret);
                return;
            }
            requestPermissionForAlias(NOTIFICATIONS_ALIAS, call, "notificationsPermsCallback");
            return;
        }

        boolean enabled = WaiNotificationScheduler.hasNotificationPermission(getContext());
        if (!enabled && getActivity() != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            intent.putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            getActivity().startActivity(intent);
        }
        JSObject ret = new JSObject();
        ret.put("status", enabled ? "granted" : "denied");
        call.resolve(ret);
    }

    @PermissionCallback
    private void notificationsPermsCallback(PluginCall call) {
        if (call == null) {
            return;
        }
        boolean granted = WaiNotificationScheduler.hasNotificationPermission(getContext());
        if (granted) {
            WaiNotificationScheduler.rescheduleAll(getContext());
        }
        JSObject ret = new JSObject();
        ret.put("status", granted ? "granted" : "denied");
        call.resolve(ret);
    }

    @PluginMethod
    public void sendTestNotification(PluginCall call) {
        boolean sent = WaiNotificationScheduler.sendTestReportNotification(getContext());
        JSObject ret = new JSObject();
        ret.put("sent", sent);
        call.resolve(ret);
    }

    @PluginMethod
    public void ensureMicrophonePermission(PluginCall call) {
        if (hasRecordAudioPermission()) {
            JSObject ret = new JSObject();
            ret.put("status", "granted");
            call.resolve(ret);
            return;
        }
        requestPermissionForAlias(MICROPHONE_ALIAS, call, "microphonePermsCallback");
    }

    @PermissionCallback
    private void microphonePermsCallback(PluginCall call) {
        if (call == null) {
            return;
        }
        JSObject ret = new JSObject();
        ret.put("status", hasRecordAudioPermission() ? "granted" : "denied");
        call.resolve(ret);
    }

    @PluginMethod
    public void isNativeSpeechAvailable(PluginCall call) {
        boolean available = false;
        try {
            available = SpeechRecognizer.isRecognitionAvailable(getContext());
        } catch (Exception ignored) {
            available = false;
        }
        JSObject ret = new JSObject();
        ret.put("available", available);
        call.resolve(ret);
    }

    @PluginMethod
    public void startSpeechRecognition(PluginCall call) {
        if (!hasRecordAudioPermission()) {
            call.reject("Microphone permission is required for live voice writing.");
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
            call.reject("Speech recognition service is unavailable on this device.");
            return;
        }

        String requestedLang = call.getString("language", "en-US");
        activeSpeechLanguage = requestedLang != null && !requestedLang.isEmpty()
            ? requestedLang
            : "en-US";
        speechListeningActive = true;
        lastPartialSpeech = "";
        consecutiveNetworkErrors = 0;

        mainHandler.post(() -> {
            try {
                beginNativeListeningSession(true);
                JSObject ret = new JSObject();
                ret.put("started", true);
                call.resolve(ret);
            } catch (Exception e) {
                speechListeningActive = false;
                call.reject("Could not start speech recognition: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void stopSpeechRecognition(PluginCall call) {
        speechListeningActive = false;
        lastPartialSpeech = "";
        consecutiveNetworkErrors = 0;
        mainHandler.post(() -> {
            cancelPendingRestart();
            teardownSpeechRecognizer();
            JSObject state = new JSObject();
            state.put("listening", false);
            notifyListeners("speechState", state);
            JSObject ret = new JSObject();
            ret.put("stopped", true);
            call.resolve(ret);
        });
    }

    private void cancelPendingRestart() {
        if (pendingRestartRunnable != null) {
            mainHandler.removeCallbacks(pendingRestartRunnable);
            pendingRestartRunnable = null;
        }
    }

    private void scheduleListeningRestart(long delayMs, boolean recreateRecognizer) {
        cancelPendingRestart();
        if (!speechListeningActive) {
            return;
        }
        pendingRestartRunnable = () -> {
            pendingRestartRunnable = null;
            if (speechListeningActive) {
                beginNativeListeningSession(recreateRecognizer);
            }
        };
        mainHandler.postDelayed(pendingRestartRunnable, delayMs);
    }

    private Intent buildSpeechIntent() {
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, activeSpeechLanguage);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 10000L);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 8000L);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 5000L);
        return intent;
    }

    private void beginNativeListeningSession(boolean forceRecreate) {
        cancelPendingRestart();
        if (!speechListeningActive) {
            return;
        }

        if (forceRecreate) {
            teardownSpeechRecognizer();
        }

        if (speechRecognizer == null) {
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override
                public void onReadyForSpeech(Bundle params) {
                    if (!speechListeningActive) return;
                    JSObject state = new JSObject();
                    state.put("listening", true);
                    notifyListeners("speechState", state);
                }

                @Override
                public void onBeginningOfSpeech() {}

                @Override
                public void onRmsChanged(float rmsdB) {}

                @Override
                public void onBufferReceived(byte[] buffer) {}

                @Override
                public void onEndOfSpeech() {}

                @Override
                public void onError(int error) {
                    if (!speechListeningActive) {
                        return;
                    }

                    if (
                        (error == SpeechRecognizer.ERROR_NO_MATCH ||
                            error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) &&
                        !lastPartialSpeech.trim().isEmpty()
                    ) {
                        JSObject payload = new JSObject();
                        payload.put("text", lastPartialSpeech.trim());
                        notifyListeners("speechFinal", payload);
                        lastPartialSpeech = "";
                    }

                    if (
                        error == SpeechRecognizer.ERROR_NO_MATCH ||
                        error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT
                    ) {
                        consecutiveNetworkErrors = 0;
                        scheduleListeningRestart(120, false);
                        return;
                    }

                    if (
                        error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY ||
                        error == SpeechRecognizer.ERROR_CLIENT ||
                        error == SpeechRecognizer.ERROR_AUDIO ||
                        error == 11 // ERROR_SERVER_DISCONNECTED (API 31+)
                    ) {
                        scheduleListeningRestart(260, true);
                        return;
                    }

                    if (
                        (error == SpeechRecognizer.ERROR_NETWORK ||
                            error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) &&
                        consecutiveNetworkErrors < 2
                    ) {
                        consecutiveNetworkErrors++;
                        scheduleListeningRestart(500, true);
                        return;
                    }

                    speechListeningActive = false;
                    lastPartialSpeech = "";
                    teardownSpeechRecognizer();
                    JSObject err = new JSObject();
                    err.put("code", error);
                    err.put("message", mapSpeechErrorMessage(error));
                    notifyListeners("speechError", err);

                    JSObject state = new JSObject();
                    state.put("listening", false);
                    notifyListeners("speechState", state);
                }

                @Override
                public void onResults(Bundle results) {
                    consecutiveNetworkErrors = 0;
                    ArrayList<String> matches =
                        results != null
                            ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                            : null;
                    String finalText =
                        matches != null && !matches.isEmpty() && matches.get(0) != null
                            ? matches.get(0).trim()
                            : "";
                    if (finalText.isEmpty() && !lastPartialSpeech.trim().isEmpty()) {
                        finalText = lastPartialSpeech.trim();
                    }
                    lastPartialSpeech = "";

                    if (!finalText.isEmpty()) {
                        JSObject payload = new JSObject();
                        payload.put("text", finalText);
                        notifyListeners("speechFinal", payload);
                    }

                    if (speechListeningActive) {
                        scheduleListeningRestart(80, false);
                    }
                }

                @Override
                public void onPartialResults(Bundle partialResults) {
                    ArrayList<String> matches =
                        partialResults != null
                            ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                            : null;
                    if (matches != null && !matches.isEmpty()) {
                        String text = matches.get(0);
                        if (text != null && !text.trim().isEmpty()) {
                            lastPartialSpeech = text.trim();
                            JSObject payload = new JSObject();
                            payload.put("text", lastPartialSpeech);
                            notifyListeners("speechPartial", payload);
                        }
                    }
                }

                @Override
                public void onEvent(int eventType, Bundle params) {}
            });
        }

        try {
            speechRecognizer.startListening(buildSpeechIntent());
        } catch (Exception e) {
            scheduleListeningRestart(300, true);
        }
    }

    private void teardownSpeechRecognizer() {
        if (speechRecognizer != null) {
            try {
                speechRecognizer.cancel();
                speechRecognizer.destroy();
            } catch (Exception ignored) {
                // Ignore cleanup failure
            }
            speechRecognizer = null;
        }
    }

    private String mapSpeechErrorMessage(int error) {
        switch (error) {
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "Microphone permission denied.";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                return "Speech recognition needs an active connection or downloaded offline voice pack.";
            case SpeechRecognizer.ERROR_AUDIO:
                return "Could not capture audio from the microphone.";
            default:
                return "Speech recognition stopped (error " + error + ").";
        }
    }

    private boolean hasRecordAudioPermission() {
        return (
            ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED
        );
    }

    @Override
    protected void handleOnDestroy() {
        speechListeningActive = false;
        mainHandler.post(() -> {
            cancelPendingRestart();
            teardownSpeechRecognizer();
        });
        super.handleOnDestroy();
    }

    private String resolveNotificationPermissionString() {
        if (WaiNotificationScheduler.hasNotificationPermission(getContext())) {
            return "granted";
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            PermissionState state = getPermissionState(NOTIFICATIONS_ALIAS);
            if (state == PermissionState.DENIED) {
                return "denied";
            }
            return "prompt";
        }
        return "denied";
    }
}
