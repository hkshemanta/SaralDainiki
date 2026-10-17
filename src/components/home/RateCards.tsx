import { useNavigate } from "react-router-dom";
import { Coins, ChevronRight, RefreshCw, TrendingUp, TrendingDown, Fuel } from "lucide-react";
import { useGoldRates } from "@/pages/Gold";
import { useNprRates, foreignInNpr, HOME_CURRENCIES } from "@/pages/Currency";
import { useFuelRates, FUEL_PRODUCTS, formatFuelPrice } from "@/pages/Fuel";
import "flag-icons/css/flag-icons.min.css";

const fmt = (n: number | null | undefined, d = 2) =>
  n === null || n === undefined || !isFinite(n)
    ? "—"
    : new Intl.NumberFormat("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);

const fmt0 = (n: number | null | undefined) =>
  n === null || n === undefined || !n ? "—" : new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);

export function GoldCard() {
  const nav = useNavigate();
  const { data, loading } = useGoldRates();

  return (
    <button
      onClick={() => nav("/gold")}
      className="w-full text-left rounded-2xl p-4 shadow-card transition-all active:scale-[0.99] bg-gradient-to-br from-accent/12 via-accent/5 to-transparent border border-accent/20"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-xl bg-accent/15 flex items-center justify-center">
          <Coins className="w-4 h-4 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-bold text-foreground tracking-[-0.01em]">Today's Gold</p>
          <p className="text-[10px] text-muted-foreground">
            {data ? `Updated ${data.updated_at}` : loading ? "Loading…" : "Unavailable"}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
      </div>
      {loading && !data ? (
        <div className="flex items-center gap-2 text-muted-foreground text-xs py-2">
          <RefreshCw className="w-3 h-3 animate-spin" /> Fetching latest rates…
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          <MiniStat label="Fine" value={`रू ${fmt0(data?.today.fine_gold)}`} accent />
          <MiniStat label="Std" value={`रू ${fmt0(data?.today.std_gold)}`} />
          <MiniStat label="Silver" value={`रू ${fmt0(data?.today.silver)}`} />
        </div>
      )}
      <p className="text-[9px] text-muted-foreground/70 mt-2">Per tola · NPR</p>
    </button>
  );
}

function MiniStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="bg-background/60 rounded-xl px-2.5 py-2">
      <p className="text-[9px] font-bold uppercase text-muted-foreground tracking-wider">{label}</p>
      <p className={`text-[13px] font-extrabold tabular-nums leading-tight mt-0.5 ${accent ? "text-accent" : "text-foreground"}`}>
        {value}
      </p>
    </div>
  );
}

export function CurrencyCard() {
  const nav = useNavigate();
  const { data, history, loading } = useNprRates();
  const yesterday = history[1]?.data ?? null;

  return (
    <div className="rounded-2xl p-4 shadow-card bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center">
          <span className="text-[11px] font-extrabold text-primary">रू</span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-bold text-foreground tracking-[-0.01em]">
            Today's Currency
          </p>
          <p className="text-[10px] text-muted-foreground">
            Base NPR · Nepalese Rupee
          </p>
        </div>

        {/* NPR Badge */}
        <div className="flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 px-2.5 py-1">
          <span className="fi fi-np rounded-sm" style={{ width: 16, height: 12 }} />
          <span className="text-[10px] font-bold text-primary">NPR</span>
          <span className="text-[11px] font-extrabold text-primary">1</span>
        </div>

        <button
          onClick={() => nav("/currency")}
          className="text-[10px] font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full active:scale-95"
        >
          View all
        </button>
      </div>

      {loading && !data ? (
        <div className="flex items-center gap-2 text-muted-foreground text-xs py-2">
          <RefreshCw className="w-3 h-3 animate-spin" /> Fetching rates…
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-2">
          {HOME_CURRENCIES.slice(0, 5).map((c) => {
            const now = foreignInNpr(data, c.code);
            const prev = foreignInNpr(yesterday, c.code);
            const diff = now !== null && prev !== null ? now - prev : 0;
            const up = diff > 0;
            return (
              <button
                key={c.code}
                onClick={() => nav("/currency")}
                className="bg-background/60 rounded-xl px-1.5 py-2 flex flex-col items-center active:scale-95 transition"
              >
                <span className={`fi fi-${c.country} rounded-sm mb-1`} style={{ width: 20, height: 15 }} />
                <p className="text-[10px] font-bold text-muted-foreground">{c.code}</p>
                <p className="text-[11px] font-extrabold tabular-nums text-foreground leading-tight">
                  {fmt(now, 1)}
                </p>
                {prev !== null && diff !== 0 && (
                  <span className={`text-[9px] font-bold inline-flex items-center ${up ? "text-emerald-600" : "text-destructive"}`}>
                    {up ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

    </div>
  );
}

export function FuelCard() {
  const nav = useNavigate();
  const { data, loading } = useFuelRates();

  return (
    <button
      onClick={() => nav("/fuel")}
      className="w-full text-left rounded-2xl p-4 shadow-card transition-all active:scale-[0.99] bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-primary/15"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center">
          <Fuel className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-bold text-foreground tracking-[-0.01em]">Fuel Prices</p>
          <p className="text-[10px] text-muted-foreground">
            {data ? `Updated ${data.updated_at}` : loading ? "Loading…" : "Unavailable"}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
      </div>

      {loading && !data ? (
        <div className="flex items-center gap-2 text-muted-foreground text-xs py-2">
          <RefreshCw className="w-3 h-3 animate-spin" /> Fetching prices…
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {FUEL_PRODUCTS.map((product) => (
            <MiniStat
              key={product.key}
              label={product.shortLabel}
              value={formatFuelPrice(data?.today[product.key], product.unitShort)}
              accent={product.key === "petrol"}
            />
          ))}
        </div>
      )}
      <p className="text-[9px] text-muted-foreground/70 mt-2">Nepal Oil Corporation retail prices</p>
    </button>
  );
}
