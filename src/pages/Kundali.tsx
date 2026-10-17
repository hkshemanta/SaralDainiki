import { useMemo, useState } from "react";
import {
  Sparkles,
  Loader2,
  RotateCcw,
  Star,
  Sun as SunIcon,
  Moon as MoonIcon,
  MapPin as Compass,
  Info,
  Trophy as Award,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { NEPAL_LOCATIONS, NEPAL_TZ_OFFSET } from "@/lib/nepal-locations";

const API_URL = "https://api.kundalinepal.com/birth-chart";

interface RashiRef { num: number; name: string }
interface HouseInfo {
  rashi: RashiRef;
  lord: string;
  planets: string[];
  aspected_by: string[];
}
interface PlanetInfo {
  sign: string;
  sign_index: number;
  house: number;
  retrograde: boolean;
  dignity: string | null;
  aspects_houses: number[];
  degree_in_sign: number;
}
interface Yoga {
  name: string;
  name_ne?: string;
  strength: string;
  forming_planets: string[];
  description: string;
  description_ne?: string;
}
interface NativeAttribute { num?: number; name: string; name_ne?: string }
interface NativeAttrs {
  nakshatra: NativeAttribute;
  pada: number;
  akshar: NativeAttribute;
  gana: NativeAttribute;
  nadi: NativeAttribute;
  yoni: NativeAttribute;
  varna: NativeAttribute;
  vashya: NativeAttribute;
}
interface ReportPoint {
  point: string;
  strength?: string;
  weakness?: string;
}
interface DashaPeriod {
  lord: string;
  start: string;
  end: string;
  years: number;
  duration_str: string;
  antardashas?: DashaPeriod[];
  pratyantardashas?: DashaPeriod[];
}
interface BirthChartResponse {
  dob: string;
  time_of_birth: string;
  location: string;
  chart_data: {
    chart_data: {
      house_with_zodiac_sign: Record<string, HouseInfo>;
      planet_details: Record<string, PlanetInfo>;
      ascendant: { degree: number; rashi: RashiRef; lord: string };
      moon_sign: { degree: number; rashi: RashiRef };
      sun_sign: { degree: number; rashi: RashiRef };
      mangal_dosha: {
        present: boolean;
        cancelled: boolean;
        effective: boolean;
        cancellations: string[];
        note: string;
      };
      native_attributes: NativeAttrs;
      ashtakavarga: {
        sarvashtakavarga: Record<string, number>;
        sarva_total: number;
      };
      yogas: Yoga[];
      birth_chart: { url: string };
    };
    analysis: {
      report: {
        lucky_numbers: number[];
        lucky_colors: string[];
        personal_nature: ReportPoint[];
        hidden_pattern: ReportPoint[];
      };
    };
  };
  dasha_timeline: {
    mahadashas: DashaPeriod[];
  };
}

function iso(dateStr: string) {
  // ensure YYYY-MM-DD
  return dateStr;
}

export default function Kundali() {
  const { language } = useApp();
  const np = language === "np";

  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [time, setTime] = useState("");
  const [locIdx, setLocIdx] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BirthChartResponse | null>(null);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!dob || !time) {
      setError(np ? "मिति र समय आवश्यक छ।" : "Date and time are required.");
      return;
    }
    const loc = NEPAL_LOCATIONS[locIdx];
    setLoading(true);
    try {
      const isoDob = iso(dob);
      const [yStr, mStr, dStr] = isoDob.split("-");
      const [hStr, minStr] = (time.length === 5 ? `${time}:00` : time).split(":");
      const body = {
        year: Number(yStr),
        month: Number(mStr),
        day: Number(dStr),
        hour: Number(hStr),
        minute: Number(minStr),
        dob: isoDob,
        time_of_birth: time.length === 5 ? `${time}:00` : time,
        location: loc.name,
        latitude: loc.latitude,
        longitude: loc.longitude,
        timezone_offset: NEPAL_TZ_OFFSET,
        relationship_type: "SELF",
      };
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: BirthChartResponse = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to generate chart");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
  }

  if (result) {
    return (
      <div className="px-4 py-5 animate-page-enter space-y-5 pb-8">
        <ResultView data={result} name={name} np={np} onReset={reset} />
      </div>
    );
  }

  return (
    <div className="px-4 py-5 animate-page-enter space-y-5">
      {/* Hero */}
      <div className="rounded-2xl p-5 shadow-card bg-gradient-to-br from-primary/12 via-accent/10 to-transparent border border-primary/20">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <p className="text-[11px] font-bold uppercase tracking-widest text-accent/90">
            {np ? "वैदिक ज्योतिष" : "Vedic Astrology"}
          </p>
        </div>
        <h1 className="text-lg font-extrabold text-foreground tracking-[-0.01em]">
          {np ? "आफ्नो कुण्डली बनाउनुहोस्" : "Generate Your Kundali"}
        </h1>
        <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
          {np
            ? "जन्म मिति, समय र स्थान भर्नुहोस्। पूर्ण जन्म कुण्डली, ग्रह स्थिति, दशा र योगहरू प्राप्त गर्नुहोस्।"
            : "Enter your birth date, time and place to view your full birth chart, planetary positions, dashas and yogas."}
        </p>
      </div>

      <form onSubmit={generate} className="space-y-3">
        <Field label={np ? "नाम (वैकल्पिक)" : "Name (optional)"}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={np ? "पूरा नाम" : "Full name"}
            className="w-full bg-transparent outline-none text-[14px] font-medium text-foreground placeholder:text-muted-foreground/60"
          />
        </Field>
        <Field label={np ? "जन्म मिति (ई.सं.)" : "Date of Birth (AD)"}>
          <input
            type="date"
            required
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full bg-transparent outline-none text-[14px] font-medium text-foreground"
          />
        </Field>
        <Field label={np ? "जन्म समय (२४ घण्टा)" : "Time of Birth (24h)"}>
          <input
            type="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full bg-transparent outline-none text-[14px] font-medium text-foreground"
          />
        </Field>
        <Field label={np ? "जन्म स्थान" : "Birth Place"}>
          <select
            value={locIdx}
            onChange={(e) => setLocIdx(Number(e.target.value))}
            className="w-full bg-transparent outline-none text-[14px] font-medium text-foreground"
          >
            {NEPAL_LOCATIONS.map((l, i) => (
              <option key={l.name} value={i}>
                {np ? `${l.nameNp} — ${l.name}` : l.name}
              </option>
            ))}
          </select>
        </Field>

        {error && (
          <p className="text-[12px] text-destructive px-1">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-2xl bg-primary text-primary-foreground font-bold text-[14px] tracking-[-0.01em] shadow-card active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {np ? "बनाइँदै…" : "Generating…"}
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {np ? "कुण्डली हेर्नुहोस्" : "Generate Kundali"}
            </>
          )}
        </button>
        <p className="text-[10px] text-muted-foreground/70 text-center pt-1">
          {np
            ? "समय पत्ता नभएमा दिउँसो १२:०० प्रयोग गर्नुहोस् (सटीकता कम हुन्छ)।"
            : "If time is unknown, use 12:00 noon (accuracy reduced)."}
        </p>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block rounded-2xl px-4 py-2.5 bg-surface/60 border border-border/40 focus-within:border-primary/40 transition-colors">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function ResultView({
  data,
  name,
  np,
  onReset,
}: {
  data: BirthChartResponse;
  name: string;
  np: boolean;
  onReset: () => void;
}) {
  const c = data.chart_data.chart_data;
  const report = data.chart_data.analysis?.report;
  const planetOrder = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

  const currentMD = useMemo(() => {
    const now = new Date();
    return data.dasha_timeline.mahadashas.find(
      (m) => new Date(m.start) <= now && now < new Date(m.end),
    );
  }, [data]);

  const currentAD = useMemo(() => {
    if (!currentMD?.antardashas) return null;
    const now = new Date();
    return currentMD.antardashas.find(
      (a) => new Date(a.start) <= now && now < new Date(a.end),
    );
  }, [currentMD]);

  return (
    <>
      {/* Header */}
      <div className="rounded-2xl p-4 shadow-card bg-gradient-to-br from-primary/12 via-accent/8 to-transparent border border-primary/20">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-accent/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            {name && (
              <p className="text-[15px] font-extrabold text-foreground tracking-[-0.01em] truncate">
                {name}
              </p>
            )}
            <p className="text-[12px] text-muted-foreground mt-0.5">
              {data.dob} · {data.time_of_birth} · {data.location}
            </p>
          </div>
          <button
            onClick={onReset}
            className="w-9 h-9 rounded-full bg-surface/60 border border-border/40 flex items-center justify-center active:scale-90"
            aria-label={np ? "पुनः" : "Reset"}
          >
            <RotateCcw className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <BigStat
            icon={<Compass className="w-3.5 h-3.5" />}
            label={np ? "लग्न" : "Lagna"}
            value={c.ascendant.rashi.name}
          />
          <BigStat
            icon={<MoonIcon className="w-3.5 h-3.5" />}
            label={np ? "चन्द्र राशि" : "Moon"}
            value={c.moon_sign.rashi.name}
          />
          <BigStat
            icon={<SunIcon className="w-3.5 h-3.5" />}
            label={np ? "सूर्य राशि" : "Sun"}
            value={c.sun_sign.rashi.name}
          />
        </div>
      </div>

      {/* Birth chart image */}
      {c.birth_chart?.url && (
        <section>
          <SectionTitle icon={<Star className="w-3.5 h-3.5" />} title={np ? "जन्म कुण्डली" : "Birth Chart"} />
          <div className="rounded-2xl overflow-hidden bg-white border border-border/40 shadow-card">
            <img
              src={c.birth_chart.url}
              alt="Birth chart"
              className="w-full h-auto block"
              loading="lazy"
            />
          </div>
        </section>
      )}

      {/* Native attributes */}
      <section>
        <SectionTitle icon={<Info className="w-3.5 h-3.5" />} title={np ? "जन्म विवरण" : "Birth Attributes"} />
        <div className="grid grid-cols-2 gap-2">
          <AttrCell label={np ? "नक्षत्र" : "Nakshatra"} value={`${c.native_attributes.nakshatra.name} · ${np ? "पद" : "Pada"} ${c.native_attributes.pada}`} />
          <AttrCell label={np ? "अक्षर" : "Akshar"} value={np ? c.native_attributes.akshar.name_ne ?? c.native_attributes.akshar.name : c.native_attributes.akshar.name} />
          <AttrCell label={np ? "गण" : "Gana"} value={c.native_attributes.gana.name} />
          <AttrCell label={np ? "नाडी" : "Nadi"} value={c.native_attributes.nadi.name} />
          <AttrCell label={np ? "योनि" : "Yoni"} value={c.native_attributes.yoni.name} />
          <AttrCell label={np ? "वर्ण" : "Varna"} value={c.native_attributes.varna.name} />
          <AttrCell label={np ? "वश्य" : "Vashya"} value={c.native_attributes.vashya.name} />
          <AttrCell label={np ? "सर्वाष्टक कुल" : "Sarva Total"} value={String(c.ashtakavarga.sarva_total)} />
        </div>
      </section>

      {/* Planets */}
      <section>
        <SectionTitle icon={<Star className="w-3.5 h-3.5" />} title={np ? "ग्रह स्थिति" : "Planetary Positions"} />
        <div className="rounded-2xl shadow-card overflow-hidden border border-border/40">
          <table className="w-full text-[12px]">
            <thead className="bg-muted/40">
              <tr>
                <th className="text-left px-3 py-2 text-[10px] font-bold uppercase text-muted-foreground">Planet</th>
                <th className="text-left px-2 py-2 text-[10px] font-bold uppercase text-muted-foreground">Sign</th>
                <th className="text-right px-2 py-2 text-[10px] font-bold uppercase text-muted-foreground">House</th>
                <th className="text-right px-3 py-2 text-[10px] font-bold uppercase text-muted-foreground">Deg</th>
              </tr>
            </thead>
            <tbody>
              {planetOrder.map((p) => {
                const info = c.planet_details[p];
                if (!info) return null;
                return (
                  <tr key={p} className="border-t border-border/30">
                    <td className="px-3 py-2 font-semibold text-foreground">
                      {p}
                      {info.retrograde && <span className="ml-1 text-[10px] text-accent font-bold">℞</span>}
                    </td>
                    <td className="px-2 py-2 text-muted-foreground">{info.sign}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{info.house}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{info.degree_in_sign.toFixed(2)}°</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Houses */}
      <section>
        <SectionTitle icon={<Compass className="w-3.5 h-3.5" />} title={np ? "भाव र राशि" : "Houses & Signs"} />
        <div className="rounded-2xl overflow-hidden border border-border/40 shadow-card">
          <table className="w-full text-[12px]">
            <thead className="bg-muted/40">
              <tr>
                <th className="text-left px-3 py-2 text-[10px] font-bold uppercase text-muted-foreground w-14">House</th>
                <th className="text-left px-2 py-2 text-[10px] font-bold uppercase text-muted-foreground">Sign · Lord</th>
                <th className="text-left px-3 py-2 text-[10px] font-bold uppercase text-muted-foreground">Planets</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 12 }, (_, i) => {
                const h = c.house_with_zodiac_sign[String(i + 1)];
                return (
                  <tr key={i} className="border-t border-border/30">
                    <td className="px-3 py-2 font-bold text-primary tabular-nums">{i + 1}</td>
                    <td className="px-2 py-2 text-foreground">
                      {h.rashi.name}
                      <span className="text-muted-foreground"> · {h.lord}</span>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {h.planets.length ? h.planets.join(", ") : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Current Dasha */}
      {currentMD && (
        <section>
          <SectionTitle icon={<Award className="w-3.5 h-3.5" />} title={np ? "वर्तमान दशा" : "Current Dasha"} />
          <div className="rounded-2xl p-4 shadow-card border border-accent/20 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-accent tracking-widest">{np ? "महादशा" : "Mahadasha"}</p>
                <p className="text-[18px] font-extrabold text-foreground tracking-[-0.01em] mt-0.5">
                  {currentMD.lord}
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground text-right">
                {currentMD.start}<br/>→ {currentMD.end}
              </p>
            </div>
            {currentAD && (
              <div className="mt-3 pt-3 border-t border-accent/20 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">{np ? "अन्तर्दशा" : "Antardasha"}</p>
                  <p className="text-[14px] font-bold text-foreground mt-0.5">{currentAD.lord}</p>
                </div>
                <p className="text-[11px] text-muted-foreground text-right">
                  {currentAD.start}<br/>→ {currentAD.end}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Yogas */}
      {c.yogas?.length > 0 && (
        <section>
          <SectionTitle icon={<Sparkles className="w-3.5 h-3.5" />} title={np ? "योगहरू" : "Yogas"} />
          <div className="space-y-2">
            {c.yogas.map((y, i) => (
              <div key={i} className="rounded-xl p-3 border border-border/40 bg-surface/40 shadow-card">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-[13px] font-extrabold text-foreground tracking-[-0.01em]">
                    {np && y.name_ne ? y.name_ne : y.name}
                  </p>
                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    y.strength === "Strong" ? "bg-primary/15 text-primary" :
                    y.strength === "Moderate" ? "bg-accent/20 text-accent" :
                    "bg-muted text-muted-foreground"
                  }`}>{y.strength}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {np && y.description_ne ? y.description_ne : y.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mangal Dosha */}
      <section>
        <SectionTitle icon={<Info className="w-3.5 h-3.5" />} title={np ? "मंगल दोष" : "Mangal Dosha"} />
        <div className={`rounded-2xl p-4 border shadow-card ${
          c.mangal_dosha.effective
            ? "border-destructive/30 bg-destructive/5"
            : "border-primary/20 bg-primary/5"
        }`}>
          <p className="text-[13px] font-bold text-foreground">
            {c.mangal_dosha.effective
              ? (np ? "मंगल दोष प्रभावी छ" : "Mangal Dosha is effective")
              : c.mangal_dosha.present
                ? (np ? "मंगल दोष रद्द भएको" : "Present but cancelled")
                : (np ? "मंगल दोष छैन" : "No Mangal Dosha")}
          </p>
          {c.mangal_dosha.cancellations?.length > 0 && (
            <ul className="mt-2 space-y-1">
              {c.mangal_dosha.cancellations.map((x, i) => (
                <li key={i} className="text-[11px] text-muted-foreground">• {x}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Report */}
      {report && (
        <section>
          <SectionTitle icon={<Award className="w-3.5 h-3.5" />} title={np ? "व्यक्तिगत विश्लेषण" : "Personal Analysis"} />

          <div className="grid grid-cols-2 gap-2 mb-3">
            <AttrCell
              label={np ? "शुभ अङ्क" : "Lucky Numbers"}
              value={report.lucky_numbers?.join(", ") ?? "—"}
            />
            <AttrCell
              label={np ? "शुभ रङ्ग" : "Lucky Colors"}
              value={report.lucky_colors?.join(", ") ?? "—"}
            />
          </div>

          <div className="space-y-2">
            {report.personal_nature?.map((pt, i) => (
              <div key={i} className="rounded-xl p-3 border border-border/40 bg-surface/40 shadow-card">
                <p className="text-[13px] font-extrabold text-foreground tracking-[-0.01em] mb-1.5">
                  {pt.point}
                </p>
                {pt.strength && (
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    <span className="font-bold text-primary">＋ </span>
                    {pt.strength}
                  </p>
                )}
                {pt.weakness && (
                  <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
                    <span className="font-bold text-destructive">− </span>
                    {pt.weakness}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="text-[10px] text-muted-foreground/60 text-center pt-2">
        {np
          ? "स्रोत: kundalinepal.com · केवल मार्गदर्शनको लागि"
          : "Source: kundalinepal.com · For guidance only"}
      </p>
    </>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-2 px-0.5">
      <span className="text-accent">{icon}</span>
      <h2 className="text-[11px] font-extrabold text-muted-foreground/60 tracking-[0.08em] uppercase">
        {title}
      </h2>
      <div className="flex-1 h-px bg-border/40" />
    </div>
  );
}

function BigStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-background/60 border border-border/30 p-2.5">
      <div className="flex items-center gap-1 text-accent/90 mb-1">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-[13px] font-extrabold text-foreground tracking-[-0.01em] truncate">{value}</p>
    </div>
  );
}

function AttrCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface/50 border border-border/30 px-3 py-2">
      <p className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">{label}</p>
      <p className="text-[13px] font-bold text-foreground mt-0.5 truncate">{value}</p>
    </div>
  );
}
