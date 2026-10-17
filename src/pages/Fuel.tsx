import { useCallback, useEffect, useState } from "react";
import { Fuel as FuelIcon, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";

import { isFreshWithin, pushDaily, readCache } from "@/lib/rates-cache";

export type FuelKey = "petrol" | "diesel" | "kerosene" | "lpg";

export interface FuelRates {
  petrol: number;
  diesel: number;
  kerosene: number;
  lpg: number;
}

export interface FuelHistoryEntry extends FuelRates {
  date: string;
}

export interface FuelResponse {
  updated_at: string;
  effective_note: string;
  today: FuelRates;
  history: FuelHistoryEntry[];
  source: string;
}

export const FUEL_PRODUCTS: Array<{
  key: FuelKey;
  label: string;
  shortLabel: string;
  unit: string;
  unitShort: string;
}> = [
  { key: "petrol", label: "Petrol", shortLabel: "Petrol", unit: "per litre", unitShort: "/L" },
  { key: "diesel", label: "Diesel", shortLabel: "Diesel", unit: "per litre", unitShort: "/L" },
  { key: "kerosene", label: "Kerosene", shortLabel: "Keros.", unit: "per litre", unitShort: "/L" },
  { key: "lpg", label: "LPG Gas", shortLabel: "LPG", unit: "per cylinder", unitShort: "/C" },
];

const CACHE_KEY = "fuel_rates_v1";
const API_URL = "https://api.hemantaphuyal.com/api/fuel";
const ONE_HOUR_MS = 60 * 60 * 1000;

async function fetchFuel(): Promise<FuelResponse> {
  const res = await fetch(API_URL, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function formatFuelPrice(value: number | null | undefined, unitShort = ""): string {
  if (value === null || value === undefined || !isFinite(value)) return "—";
  return `रू ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value)}${unitShort}`;
}

export function useFuelRates() {
  const [data, setData] = useState<FuelResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (force = false) => {
    const cache = readCache<FuelResponse>(CACHE_KEY);
    if (cache?.today?.data) setData(cache.today.data);

    if (!force && isFreshWithin(cache, ONE_HOUR_MS)) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const fresh = await fetchFuel();
      const next = pushDaily(CACHE_KEY, fresh);
      setData(next.today.data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load");
      if (cache?.today?.data) setData(cache.today.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
    const interval = window.setInterval(() => load(false), ONE_HOUR_MS);
    const onPullRefresh = (event: Event) => {
      event.preventDefault();
      (event as CustomEvent<{ promises: Promise<unknown>[] }>).detail?.promises.push(load(true));
    };
    window.addEventListener("app:pull-refresh", onPullRefresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("app:pull-refresh", onPullRefresh);
    };
  }, [load]);

  return { data, loading, error, refresh: () => load(true) };
}

export default function Fuel() {
  const { data, loading, error } = useFuelRates();
  const history = data?.history ?? [];

  return (
    <div className="px-4 py-5 animate-page-enter space-y-5">
      {loading && !data && (
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <RefreshCw className="w-4 h-4 animate-spin" /> Loading…
        </div>
      )}

      {data && (
        <>
          <div className="rounded-2xl p-5 shadow-card bg-gradient-to-br from-primary/12 via-accent/5 to-transparent border border-primary/20">
            <div className="flex items-center gap-2 mb-3">
              <FuelIcon className="w-4 h-4 text-primary" />
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary/80">Retail Price · Nepal</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {FUEL_PRODUCTS.map((product) => (
                <div key={product.key} className="bg-background/60 rounded-xl p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">
                    {product.label}
                  </p>
                  <p className={`text-lg font-extrabold tabular-nums tracking-tight ${product.key === "petrol" ? "text-primary" : "text-foreground"}`}>
                    {formatFuelPrice(data.today[product.key])}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{product.unit}</p>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-muted-foreground mt-4">
              Updated: <span className="font-semibold text-foreground">{data.updated_at}</span>
            </p>
            {data.effective_note && (
              <p className="text-[10px] text-muted-foreground/70 mt-1">{data.effective_note}</p>
            )}
          </div>

          <section>
            <h2 className="text-[11px] font-extrabold text-muted-foreground/60 tracking-[0.08em] uppercase mb-3">
              Last 7 Days
            </h2>
            <div className="rounded-2xl shadow-card overflow-hidden border border-border/40">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr>
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted-foreground">Date</th>
                    {FUEL_PRODUCTS.map((product) => (
                      <th key={product.key} className="text-right px-3 py-2 text-[11px] font-bold uppercase text-muted-foreground">
                        {product.shortLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {history.map((row, index) => {
                    const prev = history[index + 1];
                    return (
                      <tr key={row.date} className="border-t border-border/30">
                        <td className="px-3 py-2 text-foreground font-medium">{row.date}</td>
                        {FUEL_PRODUCTS.map((product) => {
                          const diff = prev ? row[product.key] - prev[product.key] : 0;
                          const up = diff > 0;
                          return (
                            <td key={product.key} className="px-3 py-2 text-right tabular-nums">
                              {new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(row[product.key])}
                              {diff !== 0 && (
                                <span className={`ml-1 text-[10px] font-bold inline-flex items-center ${up ? "text-emerald-600" : "text-destructive"}`}>
                                  {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[10px] text-muted-foreground/70 mt-2 px-1">Source: {data.source}</p>
          </section>
        </>
      )}

      {error && !data && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}