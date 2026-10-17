import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

type Period = "daily" | "weekly" | "monthly";

interface Sign {
  key: string;
  en: string;
  np: string;
  symbol: string;
}

const SIGNS: Sign[] = [
  { key: "Aries", en: "Aries", np: "मेष", symbol: "♈" },
  { key: "Taurus", en: "Taurus", np: "वृष", symbol: "♉" },
  { key: "Gemini", en: "Gemini", np: "मिथुन", symbol: "♊" },
  { key: "Cancer", en: "Cancer", np: "कर्कट", symbol: "♋" },
  { key: "Leo", en: "Leo", np: "सिंह", symbol: "♌" },
  { key: "Virgo", en: "Virgo", np: "कन्या", symbol: "♍" },
  { key: "Libra", en: "Libra", np: "तुला", symbol: "♎" },
  { key: "Scorpio", en: "Scorpio", np: "वृश्चिक", symbol: "♏" },
  { key: "Sagittarius", en: "Sagittarius", np: "धनु", symbol: "♐" },
  { key: "Capricorn", en: "Capricorn", np: "मकर", symbol: "♑" },
  { key: "Aquarius", en: "Aquarius", np: "कुम्भ", symbol: "♒" },
  { key: "Pisces", en: "Pisces", np: "मीन", symbol: "♓" },
];

const CACHE_KEY = "rashifal_cache_v2";
const TTL_MS = 6 * 60 * 60 * 1000;

interface HoroscopeItem {
  horoscope_data: string;
  date?: string;
  week?: string;
  month?: string;
}

interface SignHoroscope {
  daily: HoroscopeItem;
  weekly: HoroscopeItem;
  monthly: HoroscopeItem;
}

interface AllHoroscopes {
  [sign: string]: SignHoroscope;
}

interface CacheShape {
  fetchedAt: number;
  data: AllHoroscopes;
}

function readCache(): CacheShape | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);

    if (!raw) return null;

    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeCache(cache: CacheShape) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch { }
}

async function fetchHoroscopes(): Promise<AllHoroscopes> {
  const res = await fetch(
    "https://api.hemantaphuyal.com/api/rashifal.ts"
  );

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();

  return json.data;
}

export default function Rashifal() {
  const { language } = useApp();

  const np = language === "np";

  const [period, setPeriod] = useState<Period>("daily");
  const [signIdx, setSignIdx] = useState(0);

  const [text, setText] = useState("");
  const [when, setWhen] = useState<string>();

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const sign = SIGNS[signIdx];

  const load = useCallback(async (force = false) => {
    setError(null);

    let cache = readCache();

    if (
      !force &&
      cache &&
      Date.now() - cache.fetchedAt < TTL_MS
    ) {
      const item = cache.data?.[sign.key]?.[period];

      if (item) {
        setText(item.horoscope_data);
        setWhen(item.date ?? item.week ?? item.month);
        return;
      }
    }

    setLoading(true);

    try {
      const all = await fetchHoroscopes();

      cache = {
        fetchedAt: Date.now(),
        data: all,
      };

      writeCache(cache);

      const item = all?.[sign.key]?.[period];

      if (item) {
        setText(item.horoscope_data);
        setWhen(item.date ?? item.week ?? item.month);
      } else {
        setText("");
        setWhen(undefined);
      }
    } catch (e: any) {
      const cached = readCache();

      if (cached) {
        const item = cached.data?.[sign.key]?.[period];

        if (item) {
          setText(item.horoscope_data);
          setWhen(item.date ?? item.week ?? item.month);
        } else {
          setError(e.message ?? "Failed to load");
        }
      } else {
        setError(e.message ?? "Failed to load");
      }
    } finally {
      setLoading(false);
    }
  }, [sign.key, period]);
  useEffect(() => {
    load(false);
  }, [load]);

  useEffect(() => {
    const onPull = (event: Event) => {
      event.preventDefault();

      (
        event as CustomEvent<{ promises: Promise<unknown>[] }>
      ).detail?.promises.push(load(true));
    };

    window.addEventListener("app:pull-refresh", onPull);

    return () => {
      window.removeEventListener("app:pull-refresh", onPull);
    };
  }, [load]);

  const periods: {
    key: Period;
    en: string;
    np: string;
  }[] = [
      {
        key: "daily",
        en: "Daily",
        np: "दैनिक",
      },
      {
        key: "weekly",
        en: "Weekly",
        np: "साप्ताहिक",
      },
      {
        key: "monthly",
        en: "Monthly",
        np: "मासिक",
      },
    ];

  return (
    <div className="px-4 py-5 animate-page-enter space-y-5 pb-8">

      {/* Period Tabs */}

      <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-muted/40 border border-border/40">
        {periods.map((p) => {
          const active = p.key === period;

          return (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`py-2 rounded-xl text-[12px] font-bold transition-all ${active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground"
                }`}
            >
              {np ? p.np : p.en}
            </button>
          );
        })}
      </div>


      {/* Zodiac Grid */}

      <div className="grid grid-cols-4 gap-2">
        {SIGNS.map((s, i) => {
          const active = i === signIdx;

          return (
            <button
              key={s.key}
              onClick={() => setSignIdx(i)}
              className={`flex flex-col items-center gap-1 py-3 rounded-2xl border transition-all active:scale-[0.97] ${active
                  ? "bg-accent/15 border-accent/40 shadow-card"
                  : "bg-card border-border/40"
                }`}
            >
              <span
                className={`text-2xl leading-none ${active ? "text-accent" : "text-foreground"
                  }`}
              >
                {s.symbol}
              </span>

              {/* English Name */}
              <span
                className={`text-[10px] font-bold tracking-tight ${active ? "text-accent" : "text-muted-foreground"
                  }`}
              >
                {s.en}
              </span>

              {/* Nepali Name */}
              <span
                className={`text-[10px] font-medium tracking-tight ${active ? "text-accent" : "text-muted-foreground"
                  }`}
              >
                {s.np}
              </span>
            </button>
          );
        })}
      </div>


      {/* Horoscope Card */}

      <div className="rounded-2xl p-5 shadow-card bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20">

        <div className="flex items-start gap-3 mb-3">
          <span className="text-3xl leading-none text-primary">
            {sign.symbol}
          </span>

          <div className="flex flex-col gap-1">
            <p className="text-sm font-bold tracking-wide text-primary">
              {sign.en}
            </p>

            <p className="text-xs font-medium text-muted-foreground">
              {sign.np}
            </p>

            <p className="text-[11px] font-bold uppercase tracking-widest text-primary/80 mt-1">
              {np
                ? periods.find((p) => p.key === period)?.np
                : periods.find((p) => p.key === period)?.en}
            </p>
          </div>
        </div>

        {when && (
          <p className="text-[11px] text-muted-foreground mb-3">
            {when}
          </p>
        )}

        {loading && !text && (
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <RefreshCw className="w-4 h-4 animate-spin" />
            {np ? "लोड हुँदै…" : "Loading..."}
          </div>
        )}

        {text && (
          <p className="text-[14px] leading-relaxed text-foreground/90 whitespace-pre-wrap">
            {text}
          </p>
        )}

        {error && !text && (
          <p className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <p className="text-[10px] text-muted-foreground/70 text-center">
        {np
          ? "स्रोत: Horoscope API ·"
          : "Source: Horoscope API ·"}
      </p>

    </div>
  );
}