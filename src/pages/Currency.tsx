import { useCallback, useEffect, useState } from "react";
import { RefreshCw, TrendingUp, TrendingDown } from "lucide-react";

import { CurrencyConverter } from "@/components/tools/CurrencyConverter";
import { pushDaily, readCache, isFreshForToday } from "@/lib/rates-cache";
import "flag-icons/css/flag-icons.min.css";

// NPR-based watchlist. Rates below are "1 unit of that foreign currency in NPR".
export const HOME_CURRENCIES: Array<{ code: string; country: string; label: string }> = [
  { code: "USD", country: "us", label: "US Dollar" },
  { code: "INR", country: "in", label: "Indian Rupee" },
  { code: "EUR", country: "eu", label: "Euro" },
  { code: "GBP", country: "gb", label: "British Pound" },
  { code: "JPY", country: "jp", label: "Japanese Yen" },
];

// Same primary/fallback endpoints as CurrencyConverter, but base=NPR.
const API_PRIMARY = "https://v6.exchangerate-api.com/v6/a73fa30241b22e67384caec2/latest/";
const API_FALLBACK = "https://api.exchangerateapi.net/v1/latest?base=";
const FALLBACK_KEY = "77f409fd-8a59-4478-b75e-7ee05ed5b1d8";

export const CURRENCY_CACHE_KEY = "npr_rates_v1";

export interface CurrencySnapshot {
  base: "NPR";
  // rates[X] = 1 NPR in X. To display "1 X = ? NPR" we invert.
  rates: Record<string, number>;
  fetched_at: string;
}

async function fetchNprRates(): Promise<CurrencySnapshot> {
  try {
    const res = await fetch(`${API_PRIMARY}NPR`);
    if (res.ok) {
      const data = await res.json();
      if (data.result === "success") {
        return { base: "NPR", rates: data.conversion_rates, fetched_at: new Date().toISOString() };
      }
    }
  } catch {}
  const res = await fetch(`${API_FALLBACK}NPR`, { headers: { apikey: FALLBACK_KEY } });
  const data = await res.json();
  return { base: "NPR", rates: data.rates, fetched_at: new Date().toISOString() };
}

export function useNprRates() {
  const [data, setData] = useState<CurrencySnapshot | null>(null);
  const [history, setHistory] = useState<Array<{ date: string; data: CurrencySnapshot }>>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (force = false) => {
    const cache = readCache<CurrencySnapshot>(CURRENCY_CACHE_KEY);
    if (cache?.today?.data) {
      setData(cache.today.data);
      setHistory(cache.history as any);
    }
    if (!force && isFreshForToday(cache)) {
      setLoading(false);
      return;
    }
    try {
      const fresh = await fetchNprRates();
      const next = pushDaily(CURRENCY_CACHE_KEY, fresh);
      setData(next.today.data as CurrencySnapshot);
      setHistory(next.history as any);
    } catch {
      // keep cached
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
    const onPullRefresh = (event: Event) => {
      event.preventDefault();
      (event as CustomEvent<{ promises: Promise<unknown>[] }>).detail?.promises.push(load(true));
    };
    window.addEventListener("app:pull-refresh", onPullRefresh);
    return () => window.removeEventListener("app:pull-refresh", onPullRefresh);
  }, [load]);

  return { data, history, loading, refresh: () => load(true) };
}

// 1 unit of `code` expressed in NPR.
export function foreignInNpr(snap: CurrencySnapshot | null, code: string): number | null {
  if (!snap) return null;
  const r = snap.rates[code];
  if (!r) return null;
  return 1 / r;
}

function fmt(n: number | null, digits = 2) {
  if (n === null || !isFinite(n)) return "—";
  return new Intl.NumberFormat("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

export default function Currency() {
  const { data, history, loading } = useNprRates();
  const yesterday = history[1]?.data ?? null;

  return (
    <div className="px-4 py-5 animate-page-enter space-y-5">
      {loading && !data && (
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <RefreshCw className="w-4 h-4 animate-spin" /> Loading…
        </div>
      )}

      {data && (
        <>
          <div className="rounded-2xl p-4 shadow-card bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary/80">Base: NPR — Nepalese Rupee</p>
              <p className="text-[10px] text-muted-foreground">Today</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-3 py-2 border-b border-border/30 bg-primary/5 -mx-2 px-2 rounded-lg">
                <span className="fi fi-np rounded-sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">NPR 1</p>
                  <p className="text-[11px] text-muted-foreground truncate">Nepalese Rupee · Base</p>
                </div>
                <p className="text-sm font-extrabold tabular-nums text-primary">रू 1.00</p>
              </div>
              {HOME_CURRENCIES.map((c) => {
                const now = foreignInNpr(data, c.code);
                const prev = foreignInNpr(yesterday, c.code);
                const diff = now !== null && prev !== null ? now - prev : 0;
                const up = diff > 0;
                return (
                  <div key={c.code} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                    <span className={`fi fi-${c.country} rounded-sm`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground">1 {c.code}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{c.label}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold tabular-nums">रू {fmt(now)}</p>
                      {prev !== null && diff !== 0 && (
                        <p className={`text-[10px] font-semibold inline-flex items-center gap-0.5 ${up ? "text-emerald-600" : "text-destructive"}`}>
                          {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {up ? "+" : ""}{fmt(diff, 3)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>


          <section>
            <h2 className="text-[11px] font-extrabold text-muted-foreground/60 tracking-[0.08em] uppercase mb-3">
              Last 7 Days · 1 USD in NPR
            </h2>
            <div className="rounded-2xl shadow-card overflow-hidden border border-border/40">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr>
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted-foreground">Date</th>
                    {HOME_CURRENCIES.map((c) => (
                      <th key={c.code} className="text-right px-3 py-2 text-[11px] font-bold uppercase text-muted-foreground">{c.code}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.date} className="border-t border-border/30">
                      <td className="px-3 py-2 font-medium text-foreground">{h.date}</td>
                      {HOME_CURRENCIES.map((c) => (
                        <td key={c.code} className="px-3 py-2 text-right tabular-nums">
                          {fmt(foreignInNpr(h.data, c.code))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <section>
        <h2 className="text-[11px] font-extrabold text-muted-foreground/60 tracking-[0.08em] uppercase mb-3">
          Converter
        </h2>
        <CurrencyConverter />
      </section>
    </div>
  );
}
