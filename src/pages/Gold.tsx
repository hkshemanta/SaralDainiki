import { useCallback, useEffect, useState } from "react";
import { Coins, RefreshCw } from "lucide-react";

import { pushDaily, readCache } from "@/lib/rates-cache";

interface GoldRates { fine_gold: number; std_gold: number; silver: number; }
interface DailyEntry extends GoldRates { date: string; }
interface GahanaResponse {
  updated_at: string;
  today: GoldRates;
  history: DailyEntry[];
  source: string;
}

const CACHE_KEY = "gold_rates_v1";
const API_URL = "https://api.hemantaphuyal.com/api/gahana";
const RETRY_INTERVAL_MS = 30 * 60 * 1000; // recheck every 30 min if not yet updated today

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function fetchGold(): Promise<GahanaResponse> {
  const url = `${API_URL}?t=${Date.now()}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}

export function useGoldRates() {
  const [data, setData] = useState<GahanaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (force = false) => {
    const cache = readCache<GahanaResponse>(CACHE_KEY);
    const cached = cache?.today?.data as GahanaResponse | undefined;
    if (cached) setData(cached);

    // Skip fetch only if not forced AND cached data is already for today.
    if (!force && cached?.updated_at === todayIso()) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const fresh = await fetchGold();
      pushDaily(CACHE_KEY, fresh);
      setData(fresh);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load");
      if (cached) setData(cached);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);

    // Keep retrying until today's data is fetched; then idle until next mount/tomorrow.
    const interval = window.setInterval(() => {
      const cache = readCache<GahanaResponse>(CACHE_KEY);
      const cached = cache?.today?.data as GahanaResponse | undefined;
      if (cached?.updated_at !== todayIso()) load(false);
    }, RETRY_INTERVAL_MS);

    const onVisible = () => {
      if (document.visibilityState === "visible") load(false);
    };
    document.addEventListener("visibilitychange", onVisible);

    const onPullRefresh = (event: Event) => {
      event.preventDefault();
      (event as CustomEvent<{ promises: Promise<unknown>[] }>).detail?.promises.push(load(true));
    };
    window.addEventListener("app:pull-refresh", onPullRefresh);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("app:pull-refresh", onPullRefresh);
    };
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { data, loading, error, refresh };
}

function fmtNpr(n: number) {
  if (!n) return "—";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
}

export default function Gold() {
  const { data, loading, error } = useGoldRates();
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
          <div className="rounded-2xl p-5 shadow-card bg-gradient-to-br from-accent/15 via-accent/5 to-transparent border border-accent/20">
            <div className="flex items-center gap-2 mb-3">
              <Coins className="w-4 h-4 text-accent" />
              <p className="text-[11px] font-bold uppercase tracking-widest text-accent/80">Per Tola (NPR)</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <RateBlock label="Fine Gold" value={data.today.fine_gold} accent />
              <RateBlock label="Std Gold" value={data.today.std_gold} />
              <RateBlock label="Silver" value={data.today.silver} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-4">
              Updated: <span className="font-semibold text-foreground">{data.updated_at}</span>
            </p>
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
                    <th className="text-right px-3 py-2 text-[11px] font-bold uppercase text-muted-foreground">Fine</th>
                    <th className="text-right px-3 py-2 text-[11px] font-bold uppercase text-muted-foreground">Std</th>
                    <th className="text-right px-3 py-2 text-[11px] font-bold uppercase text-muted-foreground">Silver</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => {
                    const prev = history[i + 1];
                    const diff = prev ? h.fine_gold - prev.fine_gold : 0;
                    return (
                      <tr key={h.date} className="border-t border-border/30">
                        <td className="px-3 py-2 text-foreground font-medium">{h.date}</td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {fmtNpr(h.fine_gold)}
                          {diff !== 0 && (
                            <span
                              className={`ml-1 text-[10px] font-bold ${diff > 0
                                  ? "text-emerald-600"
                                  : diff < 0
                                    ? "text-destructive"
                                    : "text-gray-400"
                                }`}
                            >
                              {diff > 0 ? "▲" : diff < 0 ? "▼" : "—"}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{fmtNpr(h.std_gold)}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{fmtNpr(h.silver)}</td>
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

      {error && !data && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}

function RateBlock({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">{label}</p>
      <p className={`text-lg font-extrabold tabular-nums tracking-tight ${accent ? "text-accent" : "text-foreground"}`}>
        {fmtNpr(value)}
      </p>
    </div>
  );
}
