// Shared local-storage cache + 7-day history helpers for Gold, Currency, Fuel.
// Pages decide their own freshness window: currency stays daily, while
// self-hosted feeds like gold/fuel can refresh hourly.

const todayKey = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

interface DayEntry<T> {
  date: string;
  data: T;
}

interface CachePayload<T> {
  today: DayEntry<T>;
  history: DayEntry<T>[]; // most recent first, max 7
  fetchedAt: number;
}

const MAX_HISTORY = 7;

export function readCache<T>(key: string): CachePayload<T> | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as CachePayload<T>;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, payload: CachePayload<T>) {
  try {
    localStorage.setItem(key, JSON.stringify(payload));
  } catch {}
}

export function isFreshForToday<T>(cache: CachePayload<T> | null): boolean {
  return !!cache && cache.today?.date === todayKey();
}

export function isFreshWithin<T>(cache: CachePayload<T> | null, maxAgeMs: number): boolean {
  if (!isFreshForToday(cache)) return false;
  const fetchedAt = Number(cache?.fetchedAt ?? 0);
  return fetchedAt > 0 && Date.now() - fetchedAt < maxAgeMs;
}

/**
 * Pushes today's fresh data into cache and rolls the 7-day history:
 * - Prepends today if it isn't already the first entry
 * - Trims history back to 7 entries (drops the oldest / 8th)
 */
export function pushDaily<T>(key: string, data: T): CachePayload<T> {
  const date = todayKey();
  const existing = readCache<T>(key);
  const history = existing?.history?.slice() ?? [];

  if (!history.length || history[0].date !== date) {
    history.unshift({ date, data });
  } else {
    history[0] = { date, data };
  }
  while (history.length > MAX_HISTORY) history.pop();

  const payload: CachePayload<T> = {
    today: { date, data },
    history,
    fetchedAt: Date.now(),
  };
  writeCache(key, payload);
  return payload;
}

export { todayKey, MAX_HISTORY };
export type { CachePayload, DayEntry };
