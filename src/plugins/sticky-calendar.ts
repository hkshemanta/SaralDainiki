import { registerPlugin } from '@capacitor/core';

interface StickyCalendarPlugin {
  /**
   * Show / refresh the persistent calendar notification.
   *
   * @param title       Big headline (e.g. "२०८२ फाल्गुण २५")
   * @param content     Single-line subtitle shown when notification is collapsed
   *                    (e.g. weekday name).
   * @param tithi       Optional Nepali tithi string(s) — comma-separated when
   *                    a day has more than one. Shown in the expanded view.
   * @param holiday     Optional holiday / festival title for the day. Shown in
   *                    the expanded view and used to colour the row.
   */
  start(options: {
    title: string;
    content: string;
    tithi?: string;
    holiday?: string;
    // Pre-computed values for tomorrow so the native midnight rollover can
    // swap in fresh tithi/holiday without needing the JS layer to run.
    nextTitle?: string;
    nextContent?: string;
    nextTithi?: string;
    nextHoliday?: string;
  }): Promise<void>;
  stop(): Promise<void>;
}

export const StickyCalendar = registerPlugin<StickyCalendarPlugin>(
  'StickyCalendar'
);
