/**
 * api.hemantaphuyal.com/gahana.ts
 * ---------------------------------------------------------------
 * Returns today's gold + silver rates for Nepal plus a rolling
 * 7-day history table. Designed to be edited BY HAND daily:
 *
 *   1. Set `TODAY_UPDATED_AT` to the date you're pushing.
 *   2. Prepend a new entry to `HISTORY` for today (top of the array).
 *   3. The handler auto-trims to 7 entries — the 8th (oldest) is
 *      dropped automatically, so you never have to clean up.
 *
 * Deploy target: Vercel / Node serverless function.
 * Endpoint: GET https://api.hemantaphuyal.com/gahana.ts
 * Response: application/json (CORS-open)
 * ---------------------------------------------------------------
 */

// ─── Types ───────────────────────────────────────────────────────
export interface GoldRates {
  fine_gold: number;   // per tola (NPR) — 24k / Chokho Sun
  std_gold: number;    // per tola (NPR) — 22k / Tejabi
  silver: number;      // per tola (NPR)
}

export interface DailyEntry extends GoldRates {
  date: string;        // ISO YYYY-MM-DD
}

export interface GahanaResponse {
  updated_at: string;                 // date of `today`
  today: GoldRates;
  history: DailyEntry[];              // most recent first, max 7 entries
  source: string;
}

// ─── Configuration (edit daily) ─────────────────────────────────
const TODAY_UPDATED_AT = "2026-07-21";

/**
 * Prepend today's row here. The oldest row (index 7+) is dropped
 * automatically by the handler.
 *
 * Prices in NPR per tola (1 tola ≈ 11.664 g).
 */
const HISTORY: DailyEntry[] = [
  { date: "2026-07-21", fine_gold: 0,     std_gold: 0,     silver: 0     },
  { date: "2026-07-20", fine_gold: 0,     std_gold: 0,     silver: 0     },
  { date: "2026-07-19", fine_gold: 0,     std_gold: 0,     silver: 0     },
  { date: "2026-07-18", fine_gold: 0,     std_gold: 0,     silver: 0     },
  { date: "2026-07-17", fine_gold: 0,     std_gold: 0,     silver: 0     },
  { date: "2026-07-16", fine_gold: 0,     std_gold: 0,     silver: 0     },
  { date: "2026-07-15", fine_gold: 0,     std_gold: 0,     silver: 0     },
];

const MAX_HISTORY = 7;
const SOURCE = "Federation of Nepal Gold & Silver Dealers' Association (FENEGOSIDA)";

// ─── Handler ────────────────────────────────────────────────────
/** Vercel / Next.js API handler signature (framework-agnostic Request/Response). */
export default function handler(req: any, res: any) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "public, max-age=1800, s-maxage=1800");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const trimmed = HISTORY.slice(0, MAX_HISTORY);
  const today: GoldRates = trimmed[0]
    ? { fine_gold: trimmed[0].fine_gold, std_gold: trimmed[0].std_gold, silver: trimmed[0].silver }
    : { fine_gold: 0, std_gold: 0, silver: 0 };

  const body: GahanaResponse = {
    updated_at: TODAY_UPDATED_AT,
    today,
    history: trimmed,
    source: SOURCE,
  };

  return res.status(200).json(body);
}
