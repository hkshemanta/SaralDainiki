package com.saraldainiki;

import android.Manifest;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;
import androidx.core.content.ContextCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "StickyCalendar")
public class StickyCalendarPlugin extends Plugin {
    private static final String TAG = "StickyCalendarPlugin";
    public static final String ACTION_WATCHDOG_TICK = "ACTION_WATCHDOG_TICK";
    private static final String PREFS_NAME = "CalendarPrefs";
    private static final String KEY_STICKY_ENABLED = "sticky_enabled";

    @PluginMethod
    public void start(PluginCall call) {
        if (getActivity() == null) {
            call.reject("Activity context is null.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                call.reject("PERMISSION_DENIED");
                return;
            }
        }

        try {
            String title = call.getString("title", "Dainiki Calendar");
            String content = call.getString("content", "Refreshing...");
            String tithi = call.getString("tithi", "");
            String holiday = call.getString("holiday", "");

            // Pre-computed values for tomorrow — used by the service at the
            // midnight rollover to swap in fresh tithi/holiday without waiting
            // for the JS layer to refresh the sticky.
            String nextTitle = call.getString("nextTitle", "");
            String nextContent = call.getString("nextContent", "");
            String nextTithi = call.getString("nextTithi", "");
            String nextHoliday = call.getString("nextHoliday", "");

            SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit()
                .putBoolean(KEY_STICKY_ENABLED, true)
                .putString("last_title", title)
                .putString("last_content", content)
                .putString("last_tithi", tithi == null ? "" : tithi)
                .putString("last_holiday", holiday == null ? "" : holiday)
                .putString("next_title", nextTitle == null ? "" : nextTitle)
                .putString("next_content", nextContent == null ? "" : nextContent)
                .putString("next_tithi", nextTithi == null ? "" : nextTithi)
                .putString("next_holiday", nextHoliday == null ? "" : nextHoliday)
                .apply();

            Intent serviceIntent = new Intent(getContext(), StickyCalendarService.class);
            serviceIntent.putExtra("title", title);
            serviceIntent.putExtra("content", content);
            serviceIntent.putExtra("tithi", tithi);
            serviceIntent.putExtra("holiday", holiday);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(serviceIntent);
            } else {
                getContext().startService(serviceIntent);
            }

            scheduleWatchdog(title, content, tithi, holiday);
            call.resolve();
        } catch (Exception e) {
            Log.e(TAG, "Start failed: " + e.getLocalizedMessage());
            call.reject("START_FAILED", e.getLocalizedMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        try {
            SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putBoolean(KEY_STICKY_ENABLED, false).apply();

            Intent serviceIntent = new Intent(getContext(), StickyCalendarService.class);
            getContext().stopService(serviceIntent);

            cancelWatchdog();
            call.resolve();
        } catch (Exception e) {
            call.reject("STOP_FAILED", e.getLocalizedMessage());
        }
    }

    private void scheduleWatchdog(String title, String content, String tithi, String holiday) {
        Intent intent = new Intent(getContext(), StickyCalendarReceiver.class);
        intent.setAction(ACTION_WATCHDOG_TICK);
        intent.putExtra("title", title);
        intent.putExtra("content", content);
        intent.putExtra("tithi", tithi == null ? "" : tithi);
        intent.putExtra("holiday", holiday == null ? "" : holiday);

        PendingIntent pendingIntent = PendingIntent.getBroadcast(
                getContext(),
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        AlarmManager alarmManager = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        long firstTickDelay = 5 * 1000L;
        long interval = 60 * 1000L;

        if (alarmManager != null) {
            long firstRun = System.currentTimeMillis() + firstTickDelay;
            alarmManager.setInexactRepeating(
                    AlarmManager.RTC_WAKEUP,
                    firstRun,
                    interval,
                    pendingIntent
            );
        }
    }

    private void cancelWatchdog() {
        Intent intent = new Intent(getContext(), StickyCalendarReceiver.class);
        intent.setAction(ACTION_WATCHDOG_TICK);

        PendingIntent pendingIntent = PendingIntent.getBroadcast(
                getContext(),
                0,
                intent,
                PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE
        );

        if (pendingIntent != null) {
            AlarmManager alarmManager = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
            if (alarmManager != null) {
                alarmManager.cancel(pendingIntent);
            }
            pendingIntent.cancel();
        }
    }
}
