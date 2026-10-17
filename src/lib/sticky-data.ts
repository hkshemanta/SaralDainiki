import { adToBs, BS_MONTHS } from "@/lib/bs-date-utils";
import {
  getBsHolidaysForYear,
  getAdHolidayForYear,
  getTithisForYear,
  isWeeklyHoliday,
} from "@/lib/calendar-data-loader";
import {
  BS_MONTHS_NP,
  WEEKDAYS_FULL_NP,
  toNepaliNumeral,
} from "@/lib/calendar-language";

export interface StickyPayload {
  title: string;
  content: string;
  tithi: string;
  holiday: string;
}

/**
 * Build sticky-notification payload for a given AD date, fully in Nepali.
 */
export function getStickyDataForDate(date: Date): StickyPayload {
  const bs = adToBs(date);
  if (!bs) {
    return { title: "पात्रो", content: "मिति उपलब्ध छैन", tithi: "", holiday: "" };
  }
  const { year, month, day } = bs;
  const monthKey = BS_MONTHS[month - 1];
  const monthNp = BS_MONTHS_NP[month - 1];

  const bsEntries = getBsHolidaysForYear(year, monthKey, day);
  const bsHoliday = bsEntries.find((h) => h.holiday !== false);
  const bsSpecial = bsEntries.find((h) => h.holiday === false);
  const adHoliday = getAdHolidayForYear(year, date);
  const weekly = isWeeklyHoliday(date, year, month, day);

  const specialDay =
    bsHoliday?.title ||
    adHoliday?.title ||
    bsSpecial?.title ||
    (weekly ? "साप्ताहिक बिदा" : "");

  const tithis = getTithisForYear(year, monthKey, day);
  const tithi = tithis.join(", ");

  const weekdayNp = WEEKDAYS_FULL_NP[date.getDay()];
  const title = `${toNepaliNumeral(year)} ${monthNp} ${toNepaliNumeral(day)}`;
  const content = specialDay ? `${weekdayNp} — ${specialDay}` : weekdayNp;
  const holiday = bsHoliday?.title || adHoliday?.title || (weekly ? "साप्ताहिक बिदा" : "");

  return { title, content, tithi, holiday };
}

export function getTodayStickyData(): StickyPayload {
  return getStickyDataForDate(new Date());
}

export function getTomorrowStickyData(): StickyPayload {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return getStickyDataForDate(t);
}
