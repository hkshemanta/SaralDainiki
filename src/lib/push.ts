import { PushNotifications } from "@capacitor/push-notifications";
import { LocalNotifications } from "@capacitor/local-notifications";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";
import { Capacitor } from "@capacitor/core";

const handleNotificationNavigation = (data: { route?: string; toolId?: string } | null | undefined) => {
  if (data?.route) {
    window.location.hash = data.route;
    return;
  }
  if (data?.toolId) {
    window.location.hash = `#/tool/${data.toolId}`;
    return;
  }
};

/**
 * START PUSH SERVICE
 * Push notifications only show in the phone notification tray.
 * The in-app Notification page pulls from a remote API separately.
 */
export const initPush = async () => {
  if (!Capacitor.isNativePlatform()) return;

  try {
    const permStatus = await PushNotifications.checkPermissions();

    // Firebase Foreground: show local notification in tray
    FirebaseMessaging.addListener("notificationReceived", (event) => {
      const { title, body, data } = event.notification;
      try {
        LocalNotifications.schedule({
          notifications: [{
            id: Math.floor(Math.random() * 1000000),
            title: title || "Saral Dainiki",
            body: body || "",
            extra: data || {},
            channelId: 'messages',
            smallIcon: "ic_notification",
            largeIcon: "res://ic_launcher",
            iconColor: "#16454a",
          }],
        });
      } catch (err) { console.error(err); }
    });

    // Capacitor push received (foreground)
    PushNotifications.addListener("pushNotificationReceived", async (notification) => {
      const title = notification.title || notification.data?.title || "";
      const body = notification.body || notification.data?.body || "";
      const data = (notification.data || {}) as Record<string, unknown>;

      try {
        await LocalNotifications.schedule({
          notifications: [{
            id: Math.floor(Math.random() * 1000000),
            title: title || "Saral Dainiki",
            body,
            extra: data,
            channelId: 'messages',
            smallIcon: "ic_notification",
            largeIcon: "res://ic_launcher",
            iconColor: "#16454a",
          }],
        });
      } catch (err) { console.error(err); }
    });

    // Tap action - navigate only
    PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
      handleNotificationNavigation(action.notification.data);
    });

    LocalNotifications.addListener("localNotificationActionPerformed", (event) => {
      handleNotificationNavigation(event.notification.extra || {});
    });

    if (permStatus.receive === 'granted') {
      await finishPushRegistration();
    }

  } catch (err) {
    console.error("❌ initPush error:", err);
  }
};

export const requestAndRegisterPush = async () => {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const result = await PushNotifications.requestPermissions();
    if (result.receive === 'granted') {
      await finishPushRegistration();
      return true;
    }
    return false;
  } catch (err) {
    console.error("Permission request failed", err);
    return false;
  }
};

async function finishPushRegistration() {
  await LocalNotifications.createChannel({
    id: 'messages',
    name: 'App Messages',
    importance: 5,
    visibility: 1,
    vibration: true,
  });

  await PushNotifications.register();

  try {
    await FirebaseMessaging.subscribeToTopic({ topic: "all" });
  } catch (err) {
    console.error("Topic subscribe failed:", err);
  }
}
