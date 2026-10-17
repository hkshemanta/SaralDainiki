/**
 * api.hemantaphuyal.com/fuel.ts
 * ---------------------------------------------------------------
 * Returns Nepal fuel prices plus a rolling 7-day history table.
 * Designed to be edited BY HAND whenever Nepal Oil Corporation
 * publishes new prices:
 *
 *   1. Set `TODAY_UPDATED_AT` to the date you're pushing.
 *   2. Update `EFFECTIVE_NOTE` with the small note you want shown.
 *   3. Prepend a new entry to `HISTORY` for today (top of the array).
 *   4. The handler auto-trims to 7 entries — the 8th oldest row is
 *      dropped automatically.
 *
 * Endpoint: GET https://api.hemantaphuyal.com/api/fuel
 * Response: application/json (CORS-open)
 * ---------------------------------------------------------------
 */

export interface FuelRates {
  petrol: number;    // NPR per litre
  diesel: number;    // NPR per litre
  kerosene: number;  // NPR per litre
  lpg: number;       // NPR per cylinder
}

export interface DailyFuelEntry extends FuelRates {
  date: string;      // ISO YYYY-MM-DD
}

export interface FuelResponse {
  updated_at: string;
  effective_note: string;
  today: FuelRates;
  history: DailyFuelEntry[];
  source: string;
}

const TODAY_UPDATED_AT = "2026-07-22";
const EFFECTIVE_NOTE = "Prices are shown as published by Nepal Oil Corporation.";

/**
 * Prices in NPR. Petrol/Diesel/Kerosene are per litre; LPG is per cylinder.
 * Keep newest row first. The response automatically returns only 7 rows.
 */
const HISTORY: DailyFuelEntry[] = [
  { date: "2026-07-15", petrol: 197, diesel: 195, kerosene: 195, lpg: 2060 },
  { date: "2026-06-30", petrol: 197, diesel: 195, kerosene: 195, lpg: 2060 },
  { date: "2026-06-15", petrol: 217, diesel: 225, kerosene: 225, lpg: 2160 },
  { date: "2026-05-31", petrol: 217, diesel: 225, kerosene: 225, lpg: 2160 },
  { date: "2026-04-30", petrol: 217, diesel: 225, kerosene: 225, lpg: 2160 },
  { date: "2026-04-15", petrol: 219, diesel: 237, kerosene: 327, lpg: 2010 },
  { date: "2026-04-10", petrol: 219, diesel: 207, kerosene: 207, lpg: 2010 },
];

const MAX_HISTORY = 7;
const SOURCE = "Nepal Oil Corporation";

export default function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const trimmed = HISTORY.slice(0, MAX_HISTORY);
  const today: FuelRates = trimmed[0]
    ? {
        petrol: trimmed[0].petrol,
        diesel: trimmed[0].diesel,
        kerosene: trimmed[0].kerosene,
        lpg: trimmed[0].lpg,
      }
    : { petrol: 0, diesel: 0, kerosene: 0, lpg: 0 };

  const body: FuelResponse = {
    updated_at: TODAY_UPDATED_AT,
    effective_note: EFFECTIVE_NOTE,
    today,
    history: trimmed,
    source: SOURCE,
  };

  return res.status(200).json(body);
}