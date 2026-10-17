package com.saraldainiki;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;

import androidx.core.splashscreen.SplashScreen;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // 1. Install Splash Screen (Must be first)
        SplashScreen.installSplashScreen(this);

        // 2. Register Custom Plugins BEFORE super.onCreate
        registerPlugin(StickyCalendarPlugin.class);

        super.onCreate(savedInstanceState);

        // 3. Initialize Notification Channels
        createNotificationChannels();
    }

    /**
     * CRITICAL: This method catches the "route" extra when a user clicks the 
     * notification while the app is already running in the background.
     */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent); // Passes the new intent data to the Capacitor bridge
    }

    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager == null) return;

            // Updated Channel ID to 'sticky_calendar_channel_v3' to match StickyCalendarService
            NotificationChannel stickyChannel = new NotificationChannel(
                    "sticky_calendar_channel_v3",
                    "Dainiki Calendar Status",
                    NotificationManager.IMPORTANCE_HIGH
            );
            stickyChannel.setDescription("Shows today's BS date in the notification bar");
            stickyChannel.setShowBadge(false);
            stickyChannel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
            stickyChannel.setSound(null, null); // Keep it silent
            stickyChannel.enableVibration(false);

            // Default channel for standard push notifications
            NotificationChannel defaultChannel = new NotificationChannel(
                    "default",
                    "Default Notifications",
                    NotificationManager.IMPORTANCE_DEFAULT
            );

            manager.createNotificationChannel(stickyChannel);
            manager.createNotificationChannel(defaultChannel);
        }
    }
}