package com.waiqanaah.journal;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import java.util.Calendar;
import java.util.Locale;

public class WaiNotificationScheduler {

    public static final String PREFS_NAME = "wai_notification_prefs";

    public static final String ACTION_DAILY_REPORT_ALARM =
        "com.waiqanaah.app.ACTION_DAILY_REPORT_ALARM";
    public static final String ACTION_KAHF_REMINDER_ALARM =
        "com.waiqanaah.app.ACTION_KAHF_REMINDER_ALARM";
    public static final String ACTION_ZIKR_REMINDER_ALARM =
        "com.waiqanaah.app.ACTION_ZIKR_REMINDER_ALARM";

    public static final String CHANNEL_DAILY_REPORT = "wai_daily_report";
    public static final String CHANNEL_KAHF = "wai_kahf_reminder";
    public static final String CHANNEL_ZIKR = "wai_zikr_reminder";

    private static final int REQ_DAILY_REPORT = 1001;
    private static final int REQ_KAHF = 1002;
    private static final int REQ_ZIKR = 1003;

    private static final int NOTIF_DAILY_REPORT = 2001;
    private static final int NOTIF_KAHF = 2002;
    private static final int NOTIF_ZIKR = 2003;

    private static final String KEY_LANGUAGE = "language";
    private static final String KEY_TODAY_DATE = "todayDateKey";
    private static final String KEY_TODAY_NAMAZ = "todayNamazDone";
    private static final String KEY_TODAY_ZIKR = "todayZikrTotal";
    private static final String KEY_DAILY_ENABLED = "dailyReportEnabled";
    private static final String KEY_DAILY_HOUR = "dailyReportHour";
    private static final String KEY_DAILY_MINUTE = "dailyReportMinute";
    private static final String KEY_KAHF_ENABLED = "kahfEnabled";
    private static final String KEY_KAHF_DONE = "kahfDoneThisFriday";
    private static final String KEY_KAHF_FRIDAY_KEY = "kahfFridayKey";
    private static final String KEY_ZIKR_ENABLED = "zikrReminderEnabled";
    private static final String KEY_ZIKR_INTERVAL_HRS = "zikrIntervalHours";
    private static final String KEY_ZIKR_LAST_AT = "zikrLastRemindedAt";

    public static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) {
            return;
        }

        NotificationChannel dailyChannel = new NotificationChannel(
            CHANNEL_DAILY_REPORT,
            "Daily Namaz & Azkar Report",
            NotificationManager.IMPORTANCE_HIGH
        );
        dailyChannel.setDescription(
            "Nightly summary of offered prayers and counted Azkar at 10:00 PM."
        );
        manager.createNotificationChannel(dailyChannel);

        NotificationChannel kahfChannel = new NotificationChannel(
            CHANNEL_KAHF,
            "Friday Surah Al-Kahf Reminder",
            NotificationManager.IMPORTANCE_HIGH
        );
        kahfChannel.setDescription(
            "Weekly reminder on Thursday evening and Friday morning to recite Surah Al-Kahf."
        );
        manager.createNotificationChannel(kahfChannel);

        NotificationChannel zikrChannel = new NotificationChannel(
            CHANNEL_ZIKR,
            "Zikr Reminder",
            NotificationManager.IMPORTANCE_DEFAULT
        );
        zikrChannel.setDescription(
            "Periodic reminders to pause for remembrance of Allah Ta'ala."
        );
        manager.createNotificationChannel(zikrChannel);
    }

    public static boolean hasNotificationPermission(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (
                ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.POST_NOTIFICATIONS
                ) != PackageManager.PERMISSION_GRANTED
            ) {
                return false;
            }
        }
        return NotificationManagerCompat.from(context).areNotificationsEnabled();
    }

    public static void saveConfigAndSchedule(
        Context context,
        String language,
        String todayDateKey,
        int todayNamazDone,
        int todayZikrTotal,
        boolean dailyReportEnabled,
        int dailyReportHour,
        int dailyReportMinute,
        boolean kahfEnabled,
        boolean kahfDoneThisFriday,
        String kahfFridayKey,
        boolean zikrReminderEnabled,
        int zikrIntervalHours,
        long zikrLastRemindedAt
    ) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit()
            .putString(KEY_LANGUAGE, language != null ? language : "en")
            .putString(KEY_TODAY_DATE, todayDateKey != null ? todayDateKey : formatLocalDateKey(Calendar.getInstance()))
            .putInt(KEY_TODAY_NAMAZ, Math.max(0, Math.min(5, todayNamazDone)))
            .putInt(KEY_TODAY_ZIKR, Math.max(0, todayZikrTotal))
            .putBoolean(KEY_DAILY_ENABLED, dailyReportEnabled)
            .putInt(KEY_DAILY_HOUR, Math.max(0, Math.min(23, dailyReportHour)))
            .putInt(KEY_DAILY_MINUTE, Math.max(0, Math.min(59, dailyReportMinute)))
            .putBoolean(KEY_KAHF_ENABLED, kahfEnabled)
            .putBoolean(KEY_KAHF_DONE, kahfDoneThisFriday)
            .putString(KEY_KAHF_FRIDAY_KEY, kahfFridayKey != null ? kahfFridayKey : "")
            .putBoolean(KEY_ZIKR_ENABLED, zikrReminderEnabled)
            .putInt(KEY_ZIKR_INTERVAL_HRS, Math.max(1, Math.min(12, zikrIntervalHours)))
            .putLong(
                KEY_ZIKR_LAST_AT,
                zikrLastRemindedAt > 0 ? zikrLastRemindedAt : System.currentTimeMillis()
            )
            .apply();

        rescheduleAll(context);
    }

    public static void rescheduleAll(Context context) {
        ensureChannels(context);
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) {
            return;
        }

        // 1. Daily Namaz & Azkar Report (default 22:00 / 10:00 PM)
        boolean dailyEnabled = prefs.getBoolean(KEY_DAILY_ENABLED, true);
        PendingIntent dailyPi = buildAlarmIntent(context, ACTION_DAILY_REPORT_ALARM, REQ_DAILY_REPORT);
        if (dailyEnabled) {
            int hour = prefs.getInt(KEY_DAILY_HOUR, 22);
            int minute = prefs.getInt(KEY_DAILY_MINUTE, 0);
            long nextDailyMs = computeNextDailyTriggerMillis(hour, minute);
            scheduleAlarm(alarmManager, nextDailyMs, dailyPi);
        } else {
            alarmManager.cancel(dailyPi);
        }

        // 2. Friday Surah Al-Kahf Reminder (Thu 19:00 & Fri 09:00)
        boolean kahfEnabled = prefs.getBoolean(KEY_KAHF_ENABLED, true);
        PendingIntent kahfPi = buildAlarmIntent(context, ACTION_KAHF_REMINDER_ALARM, REQ_KAHF);
        if (kahfEnabled) {
            boolean done = prefs.getBoolean(KEY_KAHF_DONE, false);
            String savedFridayKey = prefs.getString(KEY_KAHF_FRIDAY_KEY, "");
            long nextKahfMs = computeNextKahfTriggerMillis(done, savedFridayKey);
            scheduleAlarm(alarmManager, nextKahfMs, kahfPi);
        } else {
            alarmManager.cancel(kahfPi);
        }

        // 3. Zikr Interval Reminder
        boolean zikrEnabled = prefs.getBoolean(KEY_ZIKR_ENABLED, true);
        PendingIntent zikrPi = buildAlarmIntent(context, ACTION_ZIKR_REMINDER_ALARM, REQ_ZIKR);
        if (zikrEnabled) {
            int intervalHours = Math.max(1, Math.min(12, prefs.getInt(KEY_ZIKR_INTERVAL_HRS, 2)));
            long lastAt = prefs.getLong(KEY_ZIKR_LAST_AT, System.currentTimeMillis());
            long nextZikrMs = lastAt + intervalHours * 3600_000L;
            long minTrigger = System.currentTimeMillis() + 60_000L;
            if (nextZikrMs < minTrigger) {
                nextZikrMs = System.currentTimeMillis() + intervalHours * 3600_000L;
            }
            scheduleAlarm(alarmManager, nextZikrMs, zikrPi);
        } else {
            alarmManager.cancel(zikrPi);
        }
    }

    public static void handleAlarmAction(Context context, String action) {
        if (action == null) return;
        ensureChannels(context);
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

        if (ACTION_DAILY_REPORT_ALARM.equals(action)) {
            if (prefs.getBoolean(KEY_DAILY_ENABLED, true)) {
                sendDailyReportNotification(context, prefs);
            }
            rescheduleAll(context);
        } else if (ACTION_KAHF_REMINDER_ALARM.equals(action)) {
            if (prefs.getBoolean(KEY_KAHF_ENABLED, true)) {
                String currentFridayKey = getFridayKeyForCalendar(Calendar.getInstance());
                String savedFridayKey = prefs.getString(KEY_KAHF_FRIDAY_KEY, "");
                boolean done =
                    prefs.getBoolean(KEY_KAHF_DONE, false) &&
                    currentFridayKey.equals(savedFridayKey);
                if (!done) {
                    sendKahfNotification(context, prefs);
                }
            }
            rescheduleAll(context);
        } else if (ACTION_ZIKR_REMINDER_ALARM.equals(action)) {
            if (prefs.getBoolean(KEY_ZIKR_ENABLED, true)) {
                prefs.edit().putLong(KEY_ZIKR_LAST_AT, System.currentTimeMillis()).apply();
                sendZikrNotification(context, prefs);
            }
            rescheduleAll(context);
        }
    }

    public static boolean sendTestReportNotification(Context context) {
        ensureChannels(context);
        if (!hasNotificationPermission(context)) {
            return false;
        }
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        sendDailyReportNotification(context, prefs);
        return true;
    }

    private static void sendDailyReportNotification(Context context, SharedPreferences prefs) {
        if (!hasNotificationPermission(context)) return;

        String lang = prefs.getString(KEY_LANGUAGE, "en");
        boolean isUrdu = "ur".equals(lang);

        String todayKey = formatLocalDateKey(Calendar.getInstance());
        String savedDateKey = prefs.getString(KEY_TODAY_DATE, "");
        int namazDone = todayKey.equals(savedDateKey) ? prefs.getInt(KEY_TODAY_NAMAZ, 0) : 0;
        int zikrTotal = todayKey.equals(savedDateKey) ? prefs.getInt(KEY_TODAY_ZIKR, 0) : 0;

        String title;
        String body;
        if (isUrdu) {
            title = "آج کی عبادت کی رپورٹ — وَعْيٌ وَقَنَاعَةٌ";
            body =
                "آج آپ نے " +
                namazDone +
                "/5 نمازیں ادا کیں اور " +
                zikrTotal +
                " اذکار گنے۔";
            if (namazDone < 5) {
                body += " باقی نمازیں اور ذکر مکمل کر کے دن کا اختتام خیر پر کریں۔";
            } else {
                body += " ماشاءاللہ! اللہ تعالیٰ قبول فرمائے۔";
            }
        } else {
            title = "Tonight's Worship Report — Wa'i & Qana'ah";
            body =
                "You offered " +
                namazDone +
                "/5 prayers and counted " +
                zikrTotal +
                " azkar today.";
            if (namazDone < 5) {
                body += " Tap to update any remaining prayers or hand tasbih counts.";
            } else {
                body += " MashaAllah — all 5 prayers recorded!";
            }
        }

        dispatchNotification(context, CHANNEL_DAILY_REPORT, NOTIF_DAILY_REPORT, title, body);
    }

    private static void sendKahfNotification(Context context, SharedPreferences prefs) {
        if (!hasNotificationPermission(context)) return;

        String lang = prefs.getString(KEY_LANGUAGE, "en");
        boolean isUrdu = "ur".equals(lang);

        String title = isUrdu
            ? "جمعۃ المبارک — سورۃ الکہف کی تلاوت"
            : "Blessed Jumu'ah — Recite Surah Al-Kahf";
        String body = isUrdu
            ? "جو شخص جمعہ کے دن سورۃ الکہف پڑھتا ہے اس کے لیے دو جمعوں کے درمیان نور روشن ہو جاتا ہے۔"
            : "Whoever recites Surah Al-Kahf on Friday, a light shines for him between the two Fridays. Tap to mark read.";

        dispatchNotification(context, CHANNEL_KAHF, NOTIF_KAHF, title, body);
    }

    private static void sendZikrNotification(Context context, SharedPreferences prefs) {
        if (!hasNotificationPermission(context)) return;

        String lang = prefs.getString(KEY_LANGUAGE, "en");
        boolean isUrdu = "ur".equals(lang);

        String todayKey = formatLocalDateKey(Calendar.getInstance());
        String savedDateKey = prefs.getString(KEY_TODAY_DATE, "");
        int zikrTotal = todayKey.equals(savedDateKey) ? prefs.getInt(KEY_TODAY_ZIKR, 0) : 0;

        String title = isUrdu
            ? "ذکرِ الٰہی کا پُرسکون لمحہ"
            : "Time for a Quiet Moment of Zikr";
        String body = isUrdu
            ? "تھوڑا رک کر اللہ کی تسبیح پڑھ لیں — آج کا کل ذکر: " + zikrTotal + "۔"
            : "Pause for a minute and glorify Allah Ta'ala — today's azkar count: " +
              zikrTotal +
              ".";

        dispatchNotification(context, CHANNEL_ZIKR, NOTIF_ZIKR, title, body);
    }

    private static void dispatchNotification(
        Context context,
        String channelId,
        int notificationId,
        String title,
        String body
    ) {
        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK |
            Intent.FLAG_ACTIVITY_CLEAR_TOP |
            Intent.FLAG_ACTIVITY_SINGLE_TOP
        );

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            piFlags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent contentIntent = PendingIntent.getActivity(
            context,
            notificationId,
            launchIntent,
            piFlags
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_notification_crescent)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(contentIntent);

        NotificationManagerCompat.from(context).notify(notificationId, builder.build());
    }

    private static PendingIntent buildAlarmIntent(Context context, String action, int requestCode) {
        Intent intent = new Intent(context, WaiNotificationReceiver.class);
        intent.setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getBroadcast(context, requestCode, intent, flags);
    }

    private static void scheduleAlarm(
        AlarmManager alarmManager,
        long triggerAtMillis,
        PendingIntent pendingIntent
    ) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (alarmManager.canScheduleExactAlarms()) {
                    alarmManager.setExactAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        triggerAtMillis,
                        pendingIntent
                    );
                } else {
                    alarmManager.setAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        triggerAtMillis,
                        pendingIntent
                    );
                }
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setExactAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    triggerAtMillis,
                    pendingIntent
                );
            } else {
                alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAtMillis, pendingIntent);
            }
        } catch (SecurityException se) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    triggerAtMillis,
                    pendingIntent
                );
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAtMillis, pendingIntent);
            }
        }
    }

    private static long computeNextDailyTriggerMillis(int hour, int minute) {
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 5000L) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }
        return cal.getTimeInMillis();
    }

    private static long computeNextKahfTriggerMillis(boolean done, String savedFridayKey) {
        long nowMs = System.currentTimeMillis();
        Calendar base = Calendar.getInstance();
        for (int offset = 0; offset <= 14; offset++) {
            Calendar day = (Calendar) base.clone();
            day.add(Calendar.DAY_OF_YEAR, offset);
            int dow = day.get(Calendar.DAY_OF_WEEK);

            if (dow == Calendar.THURSDAY) {
                day.set(Calendar.HOUR_OF_DAY, 19);
                day.set(Calendar.MINUTE, 0);
                day.set(Calendar.SECOND, 0);
                day.set(Calendar.MILLISECOND, 0);
                if (day.getTimeInMillis() > nowMs + 5000L) {
                    String friKey = getFridayKeyForCalendar(day);
                    if (!(done && friKey.equals(savedFridayKey))) {
                        return day.getTimeInMillis();
                    }
                }
            } else if (dow == Calendar.FRIDAY) {
                day.set(Calendar.HOUR_OF_DAY, 9);
                day.set(Calendar.MINUTE, 0);
                day.set(Calendar.SECOND, 0);
                day.set(Calendar.MILLISECOND, 0);
                if (day.getTimeInMillis() > nowMs + 5000L) {
                    String friKey = getFridayKeyForCalendar(day);
                    if (!(done && friKey.equals(savedFridayKey))) {
                        return day.getTimeInMillis();
                    }
                }
            }
        }
        return nowMs + 7 * 24 * 3600_000L;
    }

    private static String getFridayKeyForCalendar(Calendar cal) {
        Calendar d = (Calendar) cal.clone();
        if (
            d.get(Calendar.DAY_OF_WEEK) == Calendar.THURSDAY &&
            d.get(Calendar.HOUR_OF_DAY) >= 18
        ) {
            d.add(Calendar.DAY_OF_YEAR, 1);
        }
        return formatLocalDateKey(d);
    }

    private static String formatLocalDateKey(Calendar cal) {
        int year = cal.get(Calendar.YEAR);
        int month = cal.get(Calendar.MONTH) + 1;
        int day = cal.get(Calendar.DAY_OF_MONTH);
        return String.format(Locale.US, "%04d-%02d-%02d", year, month, day);
    }
}
