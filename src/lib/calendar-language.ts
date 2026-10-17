/**
 * Calendar Language Support
 * Full bilingual (English / Nepali) strings, month names, weekdays, and numeral conversion.
 */

type Language = "en" | "np";

// Nepali digits mapping
const NEPALI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

/** Convert a number to Nepali numeral string */
export function toNepaliNumeral(num: number): string {
  return String(num)
    .split("")
    .map((ch) => (ch >= "0" && ch <= "9" ? NEPALI_DIGITS[Number(ch)] : ch))
    .join("");
}

/** Return number in the correct script for the given language */
export function localizedNumber(num: number, lang: Language): string {
  return lang === "np" ? toNepaliNumeral(num) : String(num);
}

// ── Month names ──────────────────────────────────────────────

export const BS_MONTHS_NP = [
  "बैशाख",
  "जेठ",
  "असार",
  "श्रावण",
  "भदौ",
  "असोज",
  "कार्तिक",
  "मंसिर",
  "पुष",
  "माघ",
  "फाल्गुन",
  "चैत",
];

export const BS_MONTHS_EN = [
  "Baisakh",
  "Jestha",
  "Ashadh",
  "Shrawan",
  "Bhadra",
  "Ashwin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
];

export function getLocalizedBsMonth(monthIndex: number, lang: Language): string {
  // monthIndex is 0-based (0 = Baisakh)
  return lang === "np" ? BS_MONTHS_NP[monthIndex] : BS_MONTHS_EN[monthIndex];
}

/** Get month name from 1-based month number */
export function getMonthName(month: number, lang: Language): string {
  return getLocalizedBsMonth(month - 1, lang);
}

// ── Weekday names ────────────────────────────────────────────

export const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEKDAYS_NP = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];

export function getLocalizedWeekdays(lang: Language): string[] {
  return lang === "np" ? WEEKDAYS_NP : WEEKDAYS_EN;
}

// ── Full weekday names ───────────────────────────────────────

export const WEEKDAYS_FULL_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const WEEKDAYS_FULL_NP = ["आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];

export function getLocalizedFullWeekday(dayIndex: number, lang: Language): string {
  return lang === "np" ? WEEKDAYS_FULL_NP[dayIndex] : WEEKDAYS_FULL_EN[dayIndex];
}

// ── UI Strings ───────────────────────────────────────────────

const calendarStrings: Record<string, Record<Language, string>> = {
  "calendar.title": { en: "Calendar", np: "पात्रो" },
  "calendar.today": { en: "Today", np: "आज" },
  "calendar.todayLabel": { en: "Today", np: "आज" },
  "calendar.bs": { en: "BS", np: "बि.सं." },
  "calendar.noData": { en: "No data available for this day.", np: "यस दिनको लागि कुनै डाटा उपलब्ध छैन।" },
  "calendar.eventTitle": { en: "Event title", np: "कार्यक्रमको शीर्षक" },
  "calendar.description": { en: "Description (optional)", np: "विवरण (ऐच्छिक)" },
  "calendar.save": { en: "Save", np: "सेभ गर्नुहोस्" },
};

export function calendarT(key: string, lang: Language): string {
  return calendarStrings[key]?.[lang] || key;
}

// ── Format a full BS date string ─────────────────────────────

export function formatBsDate(year: number, month: number, day: number, lang: Language): string {
  const monthName = getMonthName(month, lang);
  const y = localizedNumber(year, lang);
  const d = localizedNumber(day, lang);
  return `${d} ${monthName} ${y}`;
}

/** Format AD date in localized form */
export function formatAdDate(adDate: Date, lang: Language): string {
  if (lang === "np") {
    const weekday = getLocalizedFullWeekday(adDate.getDay(), lang);
    const day = toNepaliNumeral(adDate.getDate());
    const monthNames = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
    const month = monthNames[adDate.getMonth()];
    const year = toNepaliNumeral(adDate.getFullYear());
    return `${weekday}, ${month} ${day}, ${year}`;
  }
  return adDate.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
