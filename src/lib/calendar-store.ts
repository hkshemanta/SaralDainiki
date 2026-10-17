/**
 * Calendar Data Store — localStorage-based CRUD for BS calendar events.
 * Data structure mirrors the requested JSON format per fiscal year.
 */

import { BS_MONTHS } from "@/lib/bs-date-utils";

export interface CalendarEvent {
  title: string;
  description: string;
}

export interface MonthData {
  [day: string]: CalendarEvent;
}

export interface YearData {
  Year: number;
  [month: string]: MonthData | number; // months are MonthData, Year is number
}

const STORAGE_PREFIX = "bs_calendar_";

function getStorageKey(year: number): string {
  return `${STORAGE_PREFIX}${year}`;
}

/** Load a full year's data from localStorage */
export function loadYearData(year: number): YearData {
  const raw = localStorage.getItem(getStorageKey(year));
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // corrupted data, regenerate
    }
  }
  // Auto-generate empty year structure
  const data: YearData = { Year: year };
  for (const month of BS_MONTHS) {
    data[month] = {};
  }
  saveYearData(year, data);
  return data;
}

/** Save a full year's data */
function saveYearData(year: number, data: YearData): void {
  localStorage.setItem(getStorageKey(year), JSON.stringify(data));
}

/** Get event for a specific date */
export function getEvent(year: number, month: string, day: number): CalendarEvent | null {
  const data = loadYearData(year);
  const monthData = data[month] as MonthData | undefined;
  if (!monthData) return null;
  return monthData[String(day)] || null;
}

/** Set (add/edit) an event */
export function setEvent(year: number, month: string, day: number, event: CalendarEvent): void {
  const data = loadYearData(year);
  if (!data[month] || typeof data[month] === "number") {
    data[month] = {};
  }
  (data[month] as MonthData)[String(day)] = event;
  saveYearData(year, data);
}

/** Delete an event */
export function deleteEvent(year: number, month: string, day: number): void {
  const data = loadYearData(year);
  const monthData = data[month] as MonthData | undefined;
  if (monthData) {
    delete monthData[String(day)];
    saveYearData(year, data);
  }
}

/** Check which days in a month have events (for indicator dots) */
export function getDaysWithEvents(year: number, month: string): Set<number> {
  const data = loadYearData(year);
  const monthData = data[month] as MonthData | undefined;
  if (!monthData) return new Set();
  const days = new Set<number>();
  for (const [day, event] of Object.entries(monthData)) {
    if (event && (event.title || event.description)) {
      days.add(Number(day));
    }
  }
  return days;
}
