import { Device } from "@capacitor/device";
import { Preferences } from "@capacitor/preferences";
import { LocalNotifications } from "@capacitor/local-notifications";

import { StickyCalendar } from "@/plugins/sticky-calendar";
import { getTodayStickyData, getTomorrowStickyData } from "@/lib/sticky-data";

export const STICKY_PREF_KEY = "sticky_calendar_enabled";

export async function startStickyCalendarNotification() {
  const today = getTodayStickyData();
  const tomorrow = getTomorrowStickyData();

  await StickyCalendar.stop().catch(() => {});
  await StickyCalendar.start({
    ...today,
    nextTitle: tomorrow.title,
    nextContent: tomorrow.content,
    nextTithi: tomorrow.tithi,
    nextHoliday: tomorrow.holiday,
  });
}

export async function refreshStickyCalendarIfEnabled() {
  const info = await Device.getInfo().catch(() => null);
  if (info?.platform !== "android") return;

  const { value } = await Preferences.get({ key: STICKY_PREF_KEY });
  if (value !== "true") return;

  const permission = await LocalNotifications.checkPermissions().catch(() => null);
  if (permission?.display !== "granted") return;

  await startStickyCalendarNotification();
}