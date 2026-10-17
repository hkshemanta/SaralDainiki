import { useMemo, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { useRadio, radioLogo, type RadioStation } from "@/contexts/RadioContext";
import {
  Play,
  Pause,
  Search,
  Heart,
  Loader2,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  RadioTower,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PROVINCES: { id: number; en: string; np: string }[] = [
  { id: 1, en: "Koshi", np: "कोशी" },
  { id: 2, en: "Madhesh", np: "मधेश" },
  { id: 3, en: "Bagmati", np: "बागमती" },
  { id: 4, en: "Gandaki", np: "गण्डकी" },
  { id: 5, en: "Lumbini", np: "लुम्बिनी" },
  { id: 6, en: "Karnali", np: "कर्णाली" },
  { id: 7, en: "Sudurpaschim", np: "सुदूरपश्चिम" },
];

const PAGE = 40;

export default function RadioPage() {
  const { language } = useApp();
  const np = language === "np";
  const { stations, current, status, play, toggle, next, prev, volume, setVolume, favorites, toggleFavorite } =
    useRadio();

  const [query, setQuery] = useState("");
  const [province, setProvince] = useState<number | "all" | "fav">("all");
  const [limit, setLimit] = useState(PAGE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stations.filter((s) => {
      if (province === "fav" && !favorites.includes(s.id)) return false;
      if (typeof province === "number" && s.province !== province) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.address || "").toLowerCase().includes(q) ||
        String(s.frequency ?? "").includes(q)
      );
    });
  }, [stations, query, province, favorites]);

  const visible = filtered.slice(0, limit);
  const isPlaying = status === "playing";

  return (
    <div className="px-4 py-5 animate-page-enter">
      {/* Now playing */}
      {current && (
        <div className="mb-5 rounded-2xl p-4 shadow-card bg-gradient-to-br from-primary/12 via-primary/5 to-transparent border border-primary/20">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-muted shrink-0">
              <img
                src={radioLogo(current.id)}
                alt={current.name}
                className="w-full h-full object-cover"
                onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = "hidden")}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-extrabold tracking-[0.08em] uppercase text-primary/70">
                {np ? "अहिले बज्दै" : "Now Playing"}
              </p>
              <p className="text-[15px] font-bold text-foreground truncate tracking-[-0.01em]">
                {current.name}
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {status === "error"
                  ? np
                    ? "स्ट्रिम उपलब्ध छैन"
                    : "Stream unavailable"
                  : status === "loading"
                    ? np
                      ? "लोड हुँदै…"
                      : "Buffering…"
                    : current.frequency
                      ? `${current.frequency} MHz`
                      : "Live"}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-5">
            <button onClick={prev} aria-label="Previous" className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground active:scale-90">
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={toggle}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-card active:scale-90 transition-transform"
            >
              {status === "loading" ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 ml-0.5" />
              )}
            </button>
            <button onClick={next} aria-label="Next" className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground active:scale-90">
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <button onClick={() => setVolume(volume > 0 ? 0 : 1)} aria-label="Mute" className="text-muted-foreground active:scale-90">
              {volume > 0 ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="flex-1 h-1 accent-primary"
            />
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(PAGE);
          }}
          placeholder={np ? "रेडियो खोज्नुहोस्…" : "Search radio stations…"}
          className="w-full h-11 pl-9 pr-3 rounded-2xl bg-muted/50 border border-border/50 text-[13px] outline-none focus:border-primary/40"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-4 -mx-1 px-1">
        <Chip active={province === "all"} onClick={() => { setProvince("all"); setLimit(PAGE); }}>
          {np ? "सबै" : "All"}
        </Chip>
        <Chip active={province === "fav"} onClick={() => { setProvince("fav"); setLimit(PAGE); }}>
          {np ? "मनपर्ने" : "Favorites"}
        </Chip>
        {PROVINCES.map((p) => (
          <Chip key={p.id} active={province === p.id} onClick={() => { setProvince(p.id); setLimit(PAGE); }}>
            {np ? p.np : p.en}
          </Chip>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center text-muted-foreground">
          <RadioTower className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-[13px]">{np ? "कुनै रेडियो भेटिएन" : "No stations found"}</p>
        </div>
      )}

      <div className="space-y-2">
        {visible.map((s) => (
          <StationRow
            key={s.id}
            station={s}
            active={current?.id === s.id}
            playing={current?.id === s.id && isPlaying}
            loading={current?.id === s.id && status === "loading"}
            fav={favorites.includes(s.id)}
            onPlay={() => (current?.id === s.id ? toggle() : play(s))}
            onFav={() => toggleFavorite(s.id)}
          />
        ))}
      </div>

      {limit < filtered.length && (
        <button
          onClick={() => setLimit((l) => l + PAGE)}
          className="w-full mt-4 py-3 rounded-2xl bg-primary/10 text-primary text-[12px] font-bold active:scale-[0.98]"
        >
          {np ? "थप हेर्नुहोस्" : "Load more"} ({filtered.length - limit})
        </button>
      )}

      <div className="h-24" />
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all active:scale-95",
        active ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}

function StationRow({
  station,
  active,
  playing,
  loading,
  fav,
  onPlay,
  onFav,
}: {
  station: RadioStation;
  active: boolean;
  playing: boolean;
  loading: boolean;
  fav: boolean;
  onPlay: () => void;
  onFav: () => void;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl p-2.5 shadow-card transition-all",
        active && "bg-primary/8 border border-primary/25",
      )}
    >
      <button onClick={onPlay} className="flex items-center gap-3 flex-1 min-w-0 text-left active:scale-[0.98]">
        <div className="w-11 h-11 rounded-xl overflow-hidden bg-muted shrink-0">
          <img
            src={radioLogo(station.id)}
            alt={station.name}
            loading="lazy"
            className="w-full h-full object-cover"
            onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = "hidden")}
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-bold text-foreground truncate tracking-[-0.01em]">{station.name}</p>
          <p className="text-[10px] text-muted-foreground truncate">
            {station.frequency ? `${station.frequency} MHz` : "Online"}
            {station.address ? ` · ${station.address}` : ""}
          </p>
        </div>
      </button>

      <button onClick={onFav} aria-label="Favorite" className="w-8 h-8 flex items-center justify-center shrink-0 active:scale-90">
        <Heart className={cn("w-4 h-4", fav ? "text-destructive" : "text-muted-foreground/40")} fill={fav ? 1 : 0} />
      </button>

      <button
        onClick={onPlay}
        aria-label={playing ? "Pause" : "Play"}
        className={cn(
          "w-9 h-9 rounded-full flex items-center justify-center shrink-0 active:scale-90 transition-colors",
          active ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
        )}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : playing ? (
          <Pause className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4 ml-0.5" />
        )}
      </button>
    </div>
  );
}
