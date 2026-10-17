package com.saraldainiki;

import java.util.Calendar;
import java.util.HashMap;
import java.util.Map;

public class BsDateConverter {

    private static final int AD_REF_YEAR = 1943;
    private static final int AD_REF_MONTH = 3; // April = month 3 (0-indexed)
    private static final int AD_REF_DAY = 14;
    private static final int BS_REF_YEAR = 2000;

    public static final String[] BS_MONTHS = {
        "Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin",
        "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"
    };

    // Nepali month names
    public static final String[] BS_MONTHS_NP = {
        "बैशाख", "जेठ", "असार", "श्रावण", "भाद्र", "आश्विन",
        "कार्तिक", "मंसिर", "पौष", "माघ", "फाल्गुण", "चैत्र"
    };

    // Nepali weekday names
    public static final String[] WEEKDAYS_NP = {
        "", "आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहिबार", "शुक्रबार", "शनिबार"
    };

    // Nepali digit mapping
    private static final char[] NP_DIGITS = {'०', '१', '२', '३', '४', '५', '६', '७', '८', '९'};

    /** Convert an integer to Nepali numeral string */
    public static String toNepaliDigits(int num) {
        String s = String.valueOf(num);
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (c >= '0' && c <= '9') {
                sb.append(NP_DIGITS[c - '0']);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    /** Get Nepali weekday name for current day */
    public static String getNepaliWeekday() {
        int dow = Calendar.getInstance().get(Calendar.DAY_OF_WEEK);
        // Calendar.SUNDAY=1 .. Calendar.SATURDAY=7
        return WEEKDAYS_NP[dow];
    }

    // ── BS calendar data (2000–2100) ──
    private static final Map<Integer, int[]> BS_DATA = new HashMap<>();
    static {
        BS_DATA.put(2000, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2001, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2002, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2003, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2004, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2005, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2006, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2007, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2008, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31});
        BS_DATA.put(2009, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2010, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2011, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2012, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30});
        BS_DATA.put(2013, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2014, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2015, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2016, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30});
        BS_DATA.put(2017, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2018, new int[]{31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2019, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2020, new int[]{31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2021, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2022, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30});
        BS_DATA.put(2023, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2024, new int[]{31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2025, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2026, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2027, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2028, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2029, new int[]{31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2030, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2031, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2032, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2033, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2034, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2035, new int[]{30, 32, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31});
        BS_DATA.put(2036, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2037, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2038, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2039, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30});
        BS_DATA.put(2040, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2041, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2042, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2043, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30});
        BS_DATA.put(2044, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2045, new int[]{31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2046, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2047, new int[]{31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2048, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2049, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30});
        BS_DATA.put(2050, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2051, new int[]{31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2052, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2053, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30});
        BS_DATA.put(2054, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2055, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2056, new int[]{31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2057, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2058, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2059, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2060, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2061, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2062, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31});
        BS_DATA.put(2063, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2064, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2065, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2066, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31});
        BS_DATA.put(2067, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2068, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2069, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2070, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30});
        BS_DATA.put(2071, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2072, new int[]{31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2073, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2074, new int[]{31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2075, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2076, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30});
        BS_DATA.put(2077, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2078, new int[]{31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2079, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2080, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30});
        BS_DATA.put(2081, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2082, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2083, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2084, new int[]{31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30});
        BS_DATA.put(2085, new int[]{31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30});
        BS_DATA.put(2086, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 31});
        BS_DATA.put(2087, new int[]{30, 32, 31, 32, 31, 31, 30, 30, 30, 30, 30, 30});
        BS_DATA.put(2088, new int[]{30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30});
        BS_DATA.put(2089, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30});
        BS_DATA.put(2090, new int[]{30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30});
        BS_DATA.put(2091, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30});
        BS_DATA.put(2092, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2093, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2094, new int[]{31, 31, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31});
        BS_DATA.put(2095, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2096, new int[]{31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2097, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
        BS_DATA.put(2098, new int[]{31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30});
        BS_DATA.put(2099, new int[]{31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30});
        BS_DATA.put(2100, new int[]{31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31});
    }

    public static class BsDate {
        public final int year;
        public final int month; // 1-indexed
        public final int day;

        public BsDate(int year, int month, int day) {
            this.year = year;
            this.month = month;
            this.day = day;
        }

        public String getMonthName() {
            return BS_MONTHS[month - 1];
        }

        public String getMonthNameNp() {
            return BS_MONTHS_NP[month - 1];
        }

        /** Returns Nepali title: "२०८२ फाल्गुण २५" */
        public String toTitle() {
            return toNepaliDigits(year) + " " + getMonthNameNp() + " " + toNepaliDigits(day);
        }

        /** Returns English title: "2082 Falgun 25" */
        public String toTitleEn() {
            return year + " " + getMonthName() + " " + day;
        }
    }

    public static BsDate adToBs(int adYear, int adMonth, int adDay) {
        Calendar refCal = Calendar.getInstance();
        refCal.set(Calendar.YEAR, AD_REF_YEAR);
        refCal.set(Calendar.MONTH, AD_REF_MONTH);
        refCal.set(Calendar.DAY_OF_MONTH, AD_REF_DAY);
        refCal.set(Calendar.HOUR_OF_DAY, 0);
        refCal.set(Calendar.MINUTE, 0);
        refCal.set(Calendar.SECOND, 0);
        refCal.set(Calendar.MILLISECOND, 0);

        Calendar targetCal = Calendar.getInstance();
        targetCal.set(Calendar.YEAR, adYear);
        targetCal.set(Calendar.MONTH, adMonth);
        targetCal.set(Calendar.DAY_OF_MONTH, adDay);
        targetCal.set(Calendar.HOUR_OF_DAY, 0);
        targetCal.set(Calendar.MINUTE, 0);
        targetCal.set(Calendar.SECOND, 0);
        targetCal.set(Calendar.MILLISECOND, 0);

        long diffMillis = targetCal.getTimeInMillis() - refCal.getTimeInMillis();
        int totalDays = (int) Math.round(diffMillis / (double)(24 * 60 * 60 * 1000));
        if (totalDays < 0) return null;

        int bsYear = BS_REF_YEAR;
        int bsMonth = 1;
        int bsDay = 1;

        while (totalDays > 0) {
            int[] yearData = BS_DATA.get(bsYear);
            if (yearData == null) return null;
            int daysInYear = 0;
            for (int d : yearData) daysInYear += d;
            if (totalDays >= daysInYear) {
                totalDays -= daysInYear;
                bsYear++;
            } else {
                break;
            }
        }

        while (totalDays > 0) {
            int[] yearData = BS_DATA.get(bsYear);
            if (yearData == null) return null;
            int daysInMonth = yearData[bsMonth - 1];
            if (totalDays >= daysInMonth) {
                totalDays -= daysInMonth;
                bsMonth++;
                if (bsMonth > 12) {
                    bsMonth = 1;
                    bsYear++;
                    if (BS_DATA.get(bsYear) == null) return null;
                }
            } else {
                break;
            }
        }

        bsDay += totalDays;
        if (BS_DATA.get(bsYear) == null) return null;
        return new BsDate(bsYear, bsMonth, bsDay);
    }

    public static BsDate todayBs() {
        Calendar now = Calendar.getInstance();
        return adToBs(
            now.get(Calendar.YEAR),
            now.get(Calendar.MONTH),
            now.get(Calendar.DAY_OF_MONTH)
        );
    }
}
