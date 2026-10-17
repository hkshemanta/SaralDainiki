package com.saraldainiki;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Log;

/**
 * Receiver responsible for handling watchdog, midnight update,
 * and service self-recovery alarms.
 */
public class StickyCalendarReceiver extends BroadcastReceiver {
    private static final String TAG = "StickyCalendarReceiver";
    private static final String PREFS_NAME = "CalendarPrefs";
    private static final String KEY_STICKY_ENABLED = "sticky_enabled";

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent != null ? intent.getAction() : null;
        Log.d(TAG, "Alarm received with action: " + (action != null ? action : "DEFAULT"));

        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        boolean enabled = prefs.getBoolean(KEY_STICKY_ENABLED, false);
        if (!enabled) {
            Log.d(TAG, "Sticky is disabled, ignoring receiver action.");
            return;
        }

        Intent serviceIntent = new Intent(context, StickyCalendarService.class);

        if (action != null) {
            serviceIntent.setAction(action);
        }

        if (intent != null && intent.getExtras() != null) {
            serviceIntent.putExtras(intent);
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(serviceIntent);
            } else {
                context.startService(serviceIntent);
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to start StickyCalendarService: " + e.getMessage());
        }
    }
}
