/**
 * Tithi data loader — reads tithi from src/data/tithi/{year}.json
 * Each day can have 1 or 2 tithis (Nepali strings).
 */

// Import all tithi year files
const tithiModules = import.meta.glob<Record<string, Record<string, string[]>>>(
  "@/data/tithi/*.json",
  { eager: true, import: "default" }
);

// Build a map: year -> month -> day -> string[]
const tithiData: Record<number, Record<string, Record<string, string[]>>> = {};

for (const [path, data] of Object.entries(tithiModules)) {
  const match = path.match(/(\d+)\.json$/);
  if (match) {
    tithiData[Number(match[1])] = data as Record<string, Record<string, string[]>>;
  }
}

/** Get tithis for a specific BS date. Returns array of Nepali strings (0-2 items). */
export function getTithis(year: number, month: string, day: number): string[] {
  const yearData = tithiData[year];
  if (!yearData) return [];
  const monthData = yearData[month];
  if (!monthData) return [];
  return monthData[String(day)] || [];
}
