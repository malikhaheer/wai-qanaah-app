package com.waiqanaah.journal;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WaiWidgetBridgePlugin.class);
        super.onCreate(savedInstanceState);

        SharedPreferences prefs = getSharedPreferences(
            WaiWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        String savedTheme = prefs.getString(WaiWidgetProvider.KEY_THEME, "");
        boolean isDark;
        if ("dark".equals(savedTheme)) {
            isDark = true;
        } else if ("light".equals(savedTheme)) {
            isDark = false;
        } else {
            int nightFlags =
                getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            isDark = nightFlags == Configuration.UI_MODE_NIGHT_YES;
        }

        View content = findViewById(android.R.id.content);
        if (content != null) {
            ViewCompat.setOnApplyWindowInsetsListener(content, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                Insets ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime());
                int bottomInset = Math.max(bars.bottom, ime.bottom);
                v.setPadding(bars.left, bars.top, bars.right, bottomInset);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(content);
        }

        applySystemBarTheme(this, isDark);
    }

    @Override
    public void onResume() {
        super.onResume();
        WaiWidgetProvider.updateAllWidgets(this);
    }

    public static void applySystemBarTheme(Activity activity, boolean isDark) {
        if (activity == null) return;
        Window window = activity.getWindow();
        if (window == null) return;

        int bgColor = isDark ? Color.parseColor("#111614") : Color.parseColor("#F7F6F2");

        View content = activity.findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(bgColor);
        }
        window.getDecorView().setBackgroundColor(bgColor);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            window.setStatusBarColor(bgColor);
            window.setNavigationBarColor(bgColor);
        }

        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(window, window.getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(!isDark);
            controller.setAppearanceLightNavigationBars(!isDark);
        }
    }
}
