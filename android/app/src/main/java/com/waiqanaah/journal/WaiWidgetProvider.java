package com.waiqanaah.journal;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.view.View;
import android.widget.RemoteViews;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public class WaiWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "wai_widget_prefs";
    public static final String KEY_WIDGET_ENABLED = "widget_enabled";
    public static final String KEY_ENTRIES_JSON = "entries_json";
    public static final String KEY_ROTATION_HOURS = "rotation_hours";
    public static final String KEY_ENABLED_CATEGORIES = "enabled_categories_json";
    public static final String KEY_PINNED_ENTRY_ID = "pinned_entry_id";
    public static final String KEY_LANGUAGE = "app_language";
    public static final String KEY_MANUAL_OFFSET = "manual_offset";
    public static final String KEY_LAST_SLOT = "last_slot";

    public static final String ACTION_NEXT_REFLECTION =
        "com.waiqanaah.journal.ACTION_NEXT_REFLECTION";
    public static final String ACTION_SCHEDULED_REFRESH =
        "com.waiqanaah.journal.ACTION_SCHEDULED_REFRESH";

    private static final String[] WINDOW_LABELS_EN = {
        "Late Night",
        "Pre-Dawn",
        "Morning",
        "Forenoon",
        "Midday",
        "Afternoon",
        "Evening",
        "Night",
    };

    private static final String[] WINDOW_LABELS_UR = {
        "تہجد و قیام",
        "سحری کا وقت",
        "صبح",
        "چاشت",
        "دوپہر",
        "عصر",
        "شام",
        "رات",
    };

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
        scheduleThreeHourRefresh(context);
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        scheduleThreeHourRefresh(context);
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        cancelScheduledRefresh(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) return;

        String action = intent.getAction();
        if (ACTION_NEXT_REFLECTION.equals(action)) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            if (!prefs.getBoolean(KEY_WIDGET_ENABLED, true)) {
                return;
            }
            int currentOffset = prefs.getInt(KEY_MANUAL_OFFSET, 0);
            prefs.edit().putInt(KEY_MANUAL_OFFSET, currentOffset + 1).apply();
            updateAllWidgets(context);
        } else if (ACTION_SCHEDULED_REFRESH.equals(action)) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putInt(KEY_MANUAL_OFFSET, 0).apply();
            updateAllWidgets(context);
            scheduleThreeHourRefresh(context);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        ComponentName componentName = new ComponentName(context, WaiWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(componentName);
        if (ids != null && ids.length > 0) {
            for (int id : ids) {
                updateSingleWidget(context, manager, id);
            }
        }
    }

    private static void updateSingleWidget(
        Context context,
        AppWidgetManager appWidgetManager,
        int appWidgetId
    ) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.wai_home_widget);
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

        boolean widgetEnabled = prefs.getBoolean(KEY_WIDGET_ENABLED, true);
        String lang = prefs.getString(KEY_LANGUAGE, "en");
        boolean isUrdu = "ur".equals(lang);

        // Open MainActivity when tapping the widget card
        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPendingIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, openPendingIntent);

        if (!widgetEnabled) {
            views.setTextViewText(
                R.id.widget_meta,
                isUrdu ? "وَعْيٌ وَقَنَاعَةٌ · بند ہے" : "Wa'i & Qana'ah · Paused"
            );
            views.setTextViewText(
                R.id.widget_title,
                isUrdu ? "وِجٹ اس وقت بند ہے" : "Reflection widget is turned off"
            );
            views.setTextViewText(
                R.id.widget_body,
                isUrdu
                    ? "ایپ کی ترتیبات سے وِجٹ دوبارہ آن کرنے کے لیے یہاں ٹیپ کریں۔"
                    : "Tap to open Wa'i & Qana'ah Settings and turn the widget back on."
            );
            views.setViewVisibility(R.id.widget_takeaway, View.GONE);
            views.setViewVisibility(R.id.widget_next_button, View.GONE);
            appWidgetManager.updateAppWidget(appWidgetId, views);
            return;
        }

        views.setViewVisibility(R.id.widget_next_button, View.VISIBLE);
        views.setTextViewText(R.id.widget_next_button, isUrdu ? "اگلا ›" : "Next ›");

        int rotationHours = Math.max(1, Math.min(12, prefs.getInt(KEY_ROTATION_HOURS, 3)));
        Calendar cal = Calendar.getInstance();
        int hour = cal.get(Calendar.HOUR_OF_DAY);
        int slotsPerDay = Math.max(1, 24 / rotationHours);
        int slotOfDay = Math.min(slotsPerDay - 1, hour / rotationHours);

        // Compute local-midnight day ordinal to match JS scheduler accurately
        Calendar midnight = Calendar.getInstance();
        midnight.set(cal.get(Calendar.YEAR), cal.get(Calendar.MONTH), cal.get(Calendar.DAY_OF_MONTH), 0, 0, 0);
        midnight.set(Calendar.MILLISECOND, 0);
        long dayOrdinal = midnight.getTimeInMillis() / (24L * 60L * 60L * 1000L);
        int globalSlot = (int) (dayOrdinal * slotsPerDay + slotOfDay);

        int lastSlot = prefs.getInt(KEY_LAST_SLOT, -1);
        int manualOffset = prefs.getInt(KEY_MANUAL_OFFSET, 0);
        if (lastSlot != globalSlot) {
            manualOffset = 0;
            prefs.edit()
                .putInt(KEY_LAST_SLOT, globalSlot)
                .putInt(KEY_MANUAL_OFFSET, 0)
                .apply();
        }

        int windowIdx = ((slotOfDay * rotationHours) / 3) % WINDOW_LABELS_EN.length;
        String windowLabel = isUrdu ? WINDOW_LABELS_UR[windowIdx] : WINDOW_LABELS_EN[windowIdx];

        JSONObject chosen = selectEntry(prefs, globalSlot, manualOffset);

        if (chosen != null) {
            String category = chosen.optString("category", "tadabbur");
            String categoryDisplay = formatCategory(category, isUrdu);
            String title = chosen.optString("title", "Wa'i & Qana'ah");
            String body = chosen.optString("body", "");
            String takeaway = pickTakeaway(chosen);

            views.setTextViewText(R.id.widget_meta, categoryDisplay + " · " + windowLabel);
            views.setTextViewText(R.id.widget_title, title);
            views.setTextViewText(R.id.widget_body, body);

            if (takeaway.isEmpty()) {
                views.setViewVisibility(R.id.widget_takeaway, View.GONE);
            } else {
                views.setViewVisibility(R.id.widget_takeaway, View.VISIBLE);
                views.setTextViewText(R.id.widget_takeaway, takeaway);
            }
        } else {
            views.setTextViewText(
                R.id.widget_meta,
                (isUrdu ? "تدبرِ قرآن · تَدَبُّرٌ · " : "Tadabbur · تَدَبُّرٌ · ") + windowLabel
            );
            views.setTextViewText(
                R.id.widget_title,
                isUrdu
                    ? "مشکل کے ساتھ ہی آسانی بُنی ہوئی ہے"
                    : "Ease is woven inside the hardship, not only after it"
            );
            views.setTextViewText(
                R.id.widget_body,
                isUrdu
                    ? "سورۃ الشرح ۹۴:۵–۶ — ہر بھاری دن کے اندر اللہ کی پوشیدہ رحمتیں ساتھ چلتی ہیں۔"
                    : "Surah Ash-Sharh 94:5–6 — Even while inside a heavy day, hidden mercies are already accompanying you."
            );
            views.setViewVisibility(R.id.widget_takeaway, View.VISIBLE);
            views.setTextViewText(
                R.id.widget_takeaway,
                isUrdu
                    ? "اپنی تحریریں شامل کرنے کے لیے ٹیپ کریں۔"
                    : "Tap to open Wa'i & Qana'ah and add your own reflections."
            );
        }

        // Step to next reflection when tapping "Next ›"
        Intent nextIntent = new Intent(context, WaiWidgetProvider.class);
        nextIntent.setAction(ACTION_NEXT_REFLECTION);
        PendingIntent nextPendingIntent = PendingIntent.getBroadcast(
            context,
            1,
            nextIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_next_button, nextPendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    private static JSONObject selectEntry(
        SharedPreferences prefs,
        int globalSlot,
        int manualOffset
    ) {
        String entriesJson = prefs.getString(KEY_ENTRIES_JSON, "");
        if (entriesJson == null || entriesJson.isEmpty()) return null;

        try {
            JSONArray all = new JSONArray(entriesJson);
            Set<String> enabled = parseEnabledCategories(prefs.getString(KEY_ENABLED_CATEGORIES, ""));
            String pinnedId = prefs.getString(KEY_PINNED_ENTRY_ID, "");

            Map<String, List<JSONObject>> byCategory = new HashMap<>();
            List<String> categoryOrder = new ArrayList<>();
            JSONObject pinnedEntry = null;

            for (int i = 0; i < all.length(); i++) {
                JSONObject item = all.optJSONObject(i);
                if (item == null) continue;
                if (!item.optBoolean("includeInWidget", true)) continue;
                String cat = item.optString("category", "tadabbur");
                if (!enabled.isEmpty() && !enabled.contains(cat)) continue;

                if (pinnedId != null && !pinnedId.isEmpty() && pinnedId.equals(item.optString("id", ""))) {
                    pinnedEntry = item;
                }

                List<JSONObject> bucket = byCategory.get(cat);
                if (bucket == null) {
                    bucket = new ArrayList<>();
                    byCategory.put(cat, bucket);
                    categoryOrder.add(cat);
                }
                bucket.add(item);
            }

            if (pinnedEntry != null && manualOffset == 0) {
                return pinnedEntry;
            }

            if (categoryOrder.isEmpty()) return null;

            int effectiveSlot = globalSlot + manualOffset;
            int catCount = categoryOrder.size();
            int catIndex = ((effectiveSlot % catCount) + catCount) % catCount;
            String chosenCat = categoryOrder.get(catIndex);
            List<JSONObject> bucket = byCategory.get(chosenCat);
            if (bucket == null || bucket.isEmpty()) return null;

            int cycleRound = effectiveSlot / catCount;
            int hash = ((cycleRound * 31 + catIndex * 17) ^ 0x9e3779b9) & 0x7fffffff;
            return bucket.get(hash % bucket.size());
        } catch (Exception ignored) {
            return null;
        }
    }

    private static Set<String> parseEnabledCategories(String json) {
        Set<String> set = new HashSet<>();
        if (json == null || json.isEmpty()) return set;
        try {
            JSONArray arr = new JSONArray(json);
            for (int i = 0; i < arr.length(); i++) {
                String val = arr.optString(i, "");
                if (!val.isEmpty()) set.add(val);
            }
        } catch (Exception ignored) {
        }
        return set;
    }

    private static String formatCategory(String category, boolean isUrdu) {
        if (isUrdu) {
            switch (category) {
                case "tadabbur":
                    return "تدبرِ قرآن · تَدَبُّرٌ";
                case "world_lesson":
                    return "دنیا کے اسباق · عِبْرَةٌ";
                case "hardship":
                    return "مشکلات و حوصلہ · صَبْرٌ";
                case "good_deed":
                    return "نیک عمل · إِخْلَاصٌ";
                case "regret_deed":
                    return "محاسبہ و توبہ · تَوْبَةٌ";
                case "heart_to_allah":
                    return "دعا و مناجات · دُعَاءٌ";
                case "past_experience":
                    return "ماضی کی یاد · ذِكْرَىٰ";
                default:
                    return "وَعْيٌ وَقَنَاعَةٌ";
            }
        }
        switch (category) {
            case "tadabbur":
                return "Tadabbur · تَدَبُّرٌ";
            case "world_lesson":
                return "Life Lesson · عِبْرَةٌ";
            case "hardship":
                return "Hardship · صَبْرٌ وَقُوَّةٌ";
            case "good_deed":
                return "Good Deed · إِخْلَاصٌ";
            case "regret_deed":
                return "Muhasabah · تَوْبَةٌ";
            case "heart_to_allah":
                return "Du'a · مُنَاجَاةٌ وَدُعَاءٌ";
            case "past_experience":
                return "Past Memory · ذِكْرَىٰ";
            default:
                return "Wa'i & Qana'ah";
        }
    }

    private static String pickTakeaway(JSONObject item) {
        String dua = item.optString("duaText", "").trim();
        if (!dua.isEmpty()) return dua;
        String strength = item.optString("strengthGained", "").trim();
        if (!strength.isEmpty()) return strength;
        String lesson = item.optString("lessonLearned", "").trim();
        if (!lesson.isEmpty()) return lesson;
        String intention = item.optString("pureIntentionNote", "").trim();
        if (!intention.isEmpty()) return intention;
        return item.optString("surahReference", "").trim();
    }

    private static void scheduleThreeHourRefresh(Context context) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            if (!prefs.getBoolean(KEY_WIDGET_ENABLED, true)) {
                cancelScheduledRefresh(context);
                return;
            }
            int rotationHours = Math.max(1, Math.min(12, prefs.getInt(KEY_ROTATION_HOURS, 3)));
            long intervalMs = rotationHours * 60L * 60L * 1000L;

            Calendar nextBoundary = Calendar.getInstance();
            int currentHour = nextBoundary.get(Calendar.HOUR_OF_DAY);
            int nextHour = ((currentHour / rotationHours) + 1) * rotationHours;
            nextBoundary.set(Calendar.MINUTE, 0);
            nextBoundary.set(Calendar.SECOND, 5);
            nextBoundary.set(Calendar.MILLISECOND, 0);
            if (nextHour >= 24) {
                nextBoundary.add(Calendar.DAY_OF_YEAR, 1);
                nextBoundary.set(Calendar.HOUR_OF_DAY, nextHour % 24);
            } else {
                nextBoundary.set(Calendar.HOUR_OF_DAY, nextHour);
            }

            AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) return;

            Intent intent = new Intent(context, WaiWidgetProvider.class);
            intent.setAction(ACTION_SCHEDULED_REFRESH);
            PendingIntent pendingIntent = PendingIntent.getBroadcast(
                context,
                2,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            alarmManager.setInexactRepeating(
                AlarmManager.RTC,
                nextBoundary.getTimeInMillis(),
                intervalMs,
                pendingIntent
            );
        } catch (Exception ignored) {
        }
    }

    private static void cancelScheduledRefresh(Context context) {
        try {
            AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) return;

            Intent intent = new Intent(context, WaiWidgetProvider.class);
            intent.setAction(ACTION_SCHEDULED_REFRESH);
            PendingIntent pendingIntent = PendingIntent.getBroadcast(
                context,
                2,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            alarmManager.cancel(pendingIntent);
        } catch (Exception ignored) {
        }
    }
}
