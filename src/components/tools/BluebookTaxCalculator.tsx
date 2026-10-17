import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bike, Car, Zap, Truck, Calculator as CalcIcon, RotateCcw } from "lucide-react";
import {
  adToBs,
  bsToAd,
  getBsYears,
  getBsDaysInMonth,
  BS_MONTHS,
} from "@/lib/bs-date-utils";

// ---------- Types ----------
type VehicleKey =
  | "motorcycle"
  | "ebike"
  | "three"
  | "car"
  | "ecar";

interface Slab {
  label: string;
  tax: number;
  insurance: number;
  renewal: number; // Nabikaran renewal charge — PER YEAR
}

interface VehicleType {
  key: VehicleKey;
  label: string;
  icon: typeof Bike;
  unit: string; // CC / W / KW
  slabs: Slab[];
}

// ---------- Data (FY 2082/083, Bagmati Province) ----------
// Source: thirdwheel.com.np/bluebook-tax-rates
// Tax and Insurance are published as two SEPARATE breakpoint tables
// (they don't share the same CC/W boundaries). Each slab below is the
// union of both tables so the tax value AND insurance value attached
// to a given engine size are both correct at the same time.
const VEHICLES: VehicleType[] = [
  {
    key: "motorcycle",
    label: "Motorcycle / Scooter (2W)",
    icon: Bike,
    unit: "CC",
    slabs: [
      { label: "Up to 125 CC", tax: 3000, insurance: 1715, renewal: 300 },
      { label: "126 - 149 CC", tax: 5000, insurance: 1715, renewal: 300 },
      { label: "150 CC", tax: 5000, insurance: 1941, renewal: 300 },
      { label: "151 - 225 CC", tax: 6500, insurance: 1941, renewal: 300 },
      { label: "226 - 250 CC", tax: 12000, insurance: 1941, renewal: 300 },
      { label: "251 - 400 CC", tax: 12000, insurance: 2167, renewal: 300 },
      { label: "401 - 650 CC", tax: 25000, insurance: 2167, renewal: 300 },
      { label: "651 CC and above", tax: 35000, insurance: 2167, renewal: 300 },
    ],
  },
  {
    key: "ebike",
    label: "Electric Bike / Scooter",
    icon: Zap,
    unit: "W",
    slabs: [
      // Electric two-wheelers use their own EV insurance table
      // (below 800W / 800-1199W / 1200W+), NOT the petrol-bike table.
      { label: "Up to 50 W", tax: 1000, insurance: 1715, renewal: 300 },
      { label: "51 - 350 W", tax: 1500, insurance: 1715, renewal: 300 },
      { label: "351 - 799 W", tax: 2000, insurance: 1715, renewal: 300 },
      { label: "800 - 1000 W", tax: 2000, insurance: 1945, renewal: 300 },
      { label: "1001 - 1199 W", tax: 2500, insurance: 1945, renewal: 300 },
      { label: "1200 - 1500 W", tax: 2500, insurance: 2167, renewal: 300 },
      { label: "1501 W and above", tax: 3000, insurance: 2167, renewal: 300 },
    ],
  },
  {
    key: "three",
    label: "Three-Wheeler (Auto / Rickshaw)",
    icon: Truck,
    unit: "CC",
    // NOTE: Three-wheelers are not listed on the official DoTM/Bagmati
    // rate page — these figures are carried over unverified. Confirm
    // with your Transport Office before relying on this category.
    slabs: [
      { label: "Below 350 CC", tax: 6000, insurance: 6235, renewal: 500 },
      { label: "Above 350 CC", tax: 6000, insurance: 7365, renewal: 500 },
    ],
  },
  {
    key: "car",
    label: "Car / Jeep / Van / Microbus (4W)",
    icon: Car,
    unit: "CC",
    slabs: [
      { label: "Up to 1000 CC", tax: 22000, insurance: 7365, renewal: 500 },
      { label: "1001 - 1500 CC", tax: 25000, insurance: 8495, renewal: 500 },
      { label: "1501 - 1600 CC", tax: 27000, insurance: 8495, renewal: 500 },
      { label: "1601 - 2000 CC", tax: 27000, insurance: 10747, renewal: 500 },
      { label: "2001 - 2500 CC", tax: 37000, insurance: 10747, renewal: 500 },
      { label: "2501 - 3000 CC", tax: 50000, insurance: 10747, renewal: 500 },
      { label: "3001 - 3500 CC", tax: 65000, insurance: 10747, renewal: 500 },
      { label: "3501 CC and above", tax: 70000, insurance: 10747, renewal: 500 },
    ],
  },
  {
    key: "ecar",
    label: "Electric Car",
    icon: Zap,
    unit: "KW",
    slabs: [
      { label: "Up to 20 KW", tax: 5000, insurance: 7365, renewal: 500 },
      { label: "21 - 50 KW", tax: 5000, insurance: 8495, renewal: 500 },
      { label: "51 - 125 KW", tax: 15000, insurance: 8495, renewal: 500 },
      { label: "126 - 200 KW", tax: 20000, insurance: 8495, renewal: 500 },
      { label: "201 KW and above", tax: 30000, insurance: 8495, renewal: 500 },
    ],
  },
];

// ---------- Fine logic ----------
// Fines apply only after 90 days from expiry.
// Brackets (on tax):
//   ≤30 days  → 5%
//   ≤45 days  → 10%
//   ≤365 days → 20% (within same fiscal year, 1 year owed)
//   >365 days → 32% per year owed
//
// DoTM amnesty (current, per official page): even if many years are
// pending, only the LAST 4 YEARS of tax/renewal/fine are ever charged.
// So "years owed" is capped at 4, not 5.
//
// Renewal charge is explicitly "added PER YEAR" per the official note,
// so it scales with years owed just like the tax does — it is not a
// flat one-time amount when multiple years are pending.
const MAX_YEARS = 4;

function computeFine(tax: number, renewalPerYear: number, daysLate: number) {
  if (daysLate <= 90) {
    return {
      taxAmount: tax,
      taxFine: 0,
      renewalAmount: renewalPerYear,
      renewalFine: 0,
      pct: 0,
      years: 1,
      note: "Within grace period (90 days).",
    };
  }

  let pct = 0;
  let years = 1;

  if (daysLate <= 30) pct = 5;
  else if (daysLate <= 45) pct = 10;
  else if (daysLate <= 365) pct = 20;
  else {
    years = Math.min(MAX_YEARS, Math.ceil(daysLate / 365));
    pct = 32 * years;
  }

  const taxAmount = tax * years;
  const renewalAmount = renewalPerYear * years;
  const taxFine = Math.round((taxAmount * pct) / 100);
  const renewalFine = renewalAmount; // 100% fine on the (multi-year) renewal charge

  return { taxAmount, taxFine, renewalAmount, renewalFine, pct, years, note: "" };
}

const FINE_RATES = [
  { sn: 1, days: "First 30 Days", pct: "5%" },
  { sn: 2, days: "Up to 45 Days", pct: "10%" },
  { sn: 3, days: "Up to same Fiscal Year", pct: "20%" },
  { sn: 4, days: "Beyond 1 Year (per year, capped at 4 yrs)", pct: "32%" },
  { sn: 5, days: "Renewal Charge Fine", pct: "100%" },
];

const fmt = (n: number) =>
  "Rs. " + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

type EntryMode = "days" | "bsdate";

export function BluebookTaxCalculator() {
  const [vehicleKey, setVehicleKey] = useState<VehicleKey>("motorcycle");
  const [slabIdx, setSlabIdx] = useState<number>(0);
  const [entryMode, setEntryMode] = useState<EntryMode>("days");
  const [daysLate, setDaysLate] = useState<string>("0");

  // BS expiry date pickers — default to today's BS date
  const todayBs = useMemo(() => adToBs(new Date()), []);
  const bsYearsList = useMemo(() => getBsYears(), []);
  const [bsYear, setBsYear] = useState<number>(todayBs?.year ?? 2082);
  const [bsMonth, setBsMonth] = useState<number>(todayBs?.month ?? 1);
  const [bsDay, setBsDay] = useState<number>(todayBs?.day ?? 1);

  const vehicle = useMemo(
    () => VEHICLES.find((v) => v.key === vehicleKey)!,
    [vehicleKey],
  );
  const slab = vehicle.slabs[Math.min(slabIdx, vehicle.slabs.length - 1)];

  const daysFromBs = useMemo(() => {
    if (entryMode !== "bsdate") return null;
    const expiryAd = bsToAd(bsYear, bsMonth, bsDay);
    if (!expiryAd) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiryAd.setHours(0, 0, 0, 0);
    const diff = Math.floor((today.getTime() - expiryAd.getTime()) / 86400000);
    return diff;
  }, [entryMode, bsYear, bsMonth, bsDay]);

  const daysNum =
    entryMode === "bsdate"
      ? Math.max(0, daysFromBs ?? 0)
      : Math.max(0, parseInt(daysLate || "0", 10) || 0);

  const fine = computeFine(slab.tax, slab.renewal, daysNum);
  // Insurance is a current, single-year premium — not multiplied by years owed.
  const total =
    fine.taxAmount + slab.insurance + fine.renewalAmount + fine.taxFine + fine.renewalFine;

  const daysInBsMonth = getBsDaysInMonth(bsYear, bsMonth) || 30;

  const reset = () => {
    setSlabIdx(0);
    setDaysLate("0");
    if (todayBs) {
      setBsYear(todayBs.year);
      setBsMonth(todayBs.month);
      setBsDay(todayBs.day);
    }
    setEntryMode("days");
  };

  return (
    <div className="space-y-4">
      {/* Vehicle type tabs */}
      <Tabs
        value={vehicleKey}
        onValueChange={(v) => {
          setVehicleKey(v as VehicleKey);
          setSlabIdx(0);
        }}
      >
        <TabsList className="grid grid-cols-5 w-full h-auto">
          {VEHICLES.map((v) => {
            const Icon = v.icon;
            return (
              <TabsTrigger
                key={v.key}
                value={v.key}
                className="flex flex-col gap-1 py-2 px-1 text-[10px]"
              >
                <Icon className="w-4 h-4" />
                <span className="leading-tight">
                  {v.key === "motorcycle" && "2W"}
                  {v.key === "ebike" && "E-2W"}
                  {v.key === "three" && "3W"}
                  {v.key === "car" && "4W"}
                  {v.key === "ecar" && "E-Car"}
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="space-y-2">
            <Label>Vehicle Category</Label>
            <p className="text-xs text-muted-foreground">{vehicle.label}</p>
          </div>

          <div className="space-y-2">
            <Label>Engine / Power ({vehicle.unit})</Label>
            <Select
              value={String(slabIdx)}
              onValueChange={(v) => setSlabIdx(parseInt(v, 10))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {vehicle.slabs.map((s, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Expiry Entry</Label>
            <Tabs
              value={entryMode}
              onValueChange={(v) => setEntryMode(v as EntryMode)}
            >
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="days">Days Late</TabsTrigger>
                <TabsTrigger value="bsdate">BS Expiry Date</TabsTrigger>
              </TabsList>
            </Tabs>

            {entryMode === "days" ? (
              <Input
                type="number"
                min={0}
                inputMode="numeric"
                value={daysLate}
                onChange={(e) => setDaysLate(e.target.value)}
                placeholder="0"
              />
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <Select value={String(bsYear)} onValueChange={(v) => setBsYear(parseInt(v, 10))}>
                  <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
                  <SelectContent className="max-h-60">
                    {bsYearsList.map((y) => (
                      <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={String(bsMonth)} onValueChange={(v) => {
                  const m = parseInt(v, 10);
                  setBsMonth(m);
                  const max = getBsDaysInMonth(bsYear, m) || 30;
                  if (bsDay > max) setBsDay(max);
                }}>
                  <SelectTrigger><SelectValue placeholder="Month" /></SelectTrigger>
                  <SelectContent className="max-h-60">
                    {BS_MONTHS.map((m, i) => (
                      <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={String(bsDay)} onValueChange={(v) => setBsDay(parseInt(v, 10))}>
                  <SelectTrigger><SelectValue placeholder="Day" /></SelectTrigger>
                  <SelectContent className="max-h-60">
                    {Array.from({ length: daysInBsMonth }, (_, i) => i + 1).map((d) => (
                      <SelectItem key={d} value={String(d)}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <p className="text-[11px] text-muted-foreground">
              {entryMode === "bsdate" && daysFromBs !== null
                ? daysFromBs < 0
                  ? `Expiry is ${Math.abs(daysFromBs)} days in the future — no fine.`
                  : `Days since expiry: ${daysFromBs}. Fines apply only after 90 days.`
                : "Fines apply only after 90 days from expiry (per DoTM rules)."}
            </p>
          </div>

          <Button variant="outline" size="sm" onClick={reset} className="w-full">
            <RotateCcw className="w-4 h-4 mr-2" /> Reset
          </Button>
        </CardContent>
      </Card>

      {/* Result */}
      <Card className="bg-primary/5">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <CalcIcon className="w-4 h-4" /> Breakdown
            {fine.years > 1 && (
              <span className="ml-auto text-[11px] font-normal text-muted-foreground">
                {fine.years} year{fine.years > 1 ? "s" : ""} owed
              </span>
            )}
          </div>

          <Row
            label={fine.years > 1 ? `Tax Rate (× ${fine.years} yrs)` : "Tax Rate"}
            value={fmt(fine.taxAmount)}
          />
          <Row label="Insurance (current year)" value={fmt(slab.insurance)} />
          <Row
            label={
              fine.years > 1
                ? `Renewal Charge (× ${fine.years} yrs)`
                : "Renewal Charge (Nabikaran)"
            }
            value={fmt(fine.renewalAmount)}
          />

          {fine.taxFine > 0 || fine.renewalFine > 0 ? (
            <>
              <div className="border-t border-border/40 pt-2" />
              <Row
                label={`Tax Fine (${fine.pct}%)`}
                value={fmt(fine.taxFine)}
                tone="warn"
              />
              <Row
                label="Renewal Fine (100%)"
                value={fmt(fine.renewalFine)}
                tone="warn"
              />
            </>
          ) : daysNum > 0 ? (
            <p className="text-xs text-muted-foreground">{fine.note}</p>
          ) : null}

          <div className="border-t border-border/40 pt-2" />
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Total Payable</span>
            <span className="text-xl font-bold text-primary">{fmt(total)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Fine Rates reference */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Fine Rates (2W &amp; 4W)
          </h3>
          <div className="rounded-xl overflow-hidden border border-border/40">
            <table className="w-full text-[12px]">
              <thead className="bg-muted/40">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-muted-foreground w-10">S.N.</th>
                  <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Days</th>
                  <th className="px-3 py-2 text-right font-semibold text-muted-foreground w-16">Fine</th>
                </tr>
              </thead>
              <tbody>
                {FINE_RATES.map((r) => (
                  <tr key={r.sn} className="border-t border-border/30">
                    <td className="px-3 py-2 text-muted-foreground">{r.sn}</td>
                    <td className="px-3 py-2 text-foreground">{r.days}</td>
                    <td className="px-3 py-2 text-right font-semibold text-destructive">{r.pct}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            * Fine charges apply only after <strong>90 days</strong> from the
            expiry date mentioned on bluebook.
          </p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            * DoTM amnesty offer: even if many years are pending, only the{" "}
            <strong>last 4 years</strong> of tax, renewal charge, and fine are
            charged — older years are waived.
          </p>
        </CardContent>
      </Card>

    </div>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn";
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={
          tone === "warn"
            ? "font-semibold text-destructive"
            : "font-semibold text-foreground"
        }
      >
        {value}
      </span>
    </div>
  );
}