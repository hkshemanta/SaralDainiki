import { useEffect, useMemo, useState } from "react";

import { Capacitor } from "@capacitor/core";
import { CapacitorHttp } from "@capacitor/core";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  RefreshCw,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
  CheckCheck,
} from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { haptic } from "@/lib/haptics";

/**
 * IPO Result Checker (manual captcha, CDSC)
 *
 * How it works
 * ------------
 * 1) Loads the list of companies whose IPO results are published
 *    (`/result/companyShares/fileUploaded`).
 * 2) Loads a fresh captcha (`/result/captcha`) – the user reads the
 *    image and types the answer manually.
 * 3) Submits `{companyShareId, boid, userCaptcha, captchaIdentifier}`
 *    to `/result/result/check` and shows the result.
 *
 * BOIDs are saved locally so you don't retype them next time.
 *
 * Networking note: CDSC does not send CORS headers, so browser fetch
 * will be blocked in web preview. On Android/iOS (Capacitor native)
 * we use `CapacitorHttp` which bypasses CORS and works reliably.
 */

const BASE = "https://iporesult.cdsc.com.np";
const BOID_STORAGE_KEY = "ipo_saved_boids_v1";

type Company = {
  id: number;
  companyName?: string;
  scrip?: string;
  name?: string;
};

type SavedBoid = { label: string; boid: string };

type CheckResult =
  | { status: "success"; message: string; alloted: boolean; raw: any }
  | { status: "error"; message: string };

const isNative = () => Capacitor.isNativePlatform();

async function httpRequest<T = any>(opts: {
  method: "GET" | "POST";
  url: string;
  headers?: Record<string, string>;
  data?: any;
}): Promise<{ status: number; data: T; headers: Record<string, string> }> {
  if (isNative()) {
    const resp = await CapacitorHttp.request({
      method: opts.method,
      url: opts.url,
      headers: opts.headers,
      data: opts.data,
    });
    return {
      status: resp.status,
      data: resp.data as T,
      headers: (resp.headers as Record<string, string>) || {},
    };
  }
  const resp = await fetch(opts.url, {
    method: opts.method,
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/plain, */*",
      ...(opts.headers || {}),
    },
    body: opts.data ? JSON.stringify(opts.data) : undefined,
  });
  const headers: Record<string, string> = {};
  resp.headers.forEach((v, k) => (headers[k] = v));
  let data: any = null;
  const text = await resp.text();
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: resp.status, data, headers };
}

function normalizeCaptcha(resp: {
  data: any;
  headers: Record<string, string>;
}): { identifier: string; image: string } | null {
  const d = resp.data || {};
  const h = resp.headers || {};
  const identifier =
    d.captchaIdentifier ||
    d.captchaId ||
    d.id ||
    h["captcha-identifier"] ||
    h["Captcha-Identifier"];
  let image =
    d.data || d.captcha || d.image || d.captchaImage || d.captchaData;
  if (!identifier || !image) return null;
  if (typeof image === "string" && !image.startsWith("data:")) {
    image = `data:image/png;base64,${image}`;
  }
  return { identifier, image };
}

export function IpoResultChecker() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [companyId, setCompanyId] = useState<string>("");

  const [boid, setBoid] = useState("");
  const [savedBoids, setSavedBoids] = useState<SavedBoid[]>([]);
  const [newLabel, setNewLabel] = useState("");

  const [captchaImage, setCaptchaImage] = useState<string | null>(null);
  const [captchaId, setCaptchaId] = useState<string | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  // Load saved BOIDs
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOID_STORAGE_KEY);
      if (raw) setSavedBoids(JSON.parse(raw));
    } catch { }
  }, []);

  const persistBoids = (list: SavedBoid[]) => {
    setSavedBoids(list);
    localStorage.setItem(BOID_STORAGE_KEY, JSON.stringify(list));
  };

  // Load companies
  const loadCompanies = async () => {
    setCompaniesLoading(true);

    try {
      const resp = await httpRequest({
        method: "GET",
        url: `${BASE}/result/companyShares/fileUploaded`,
        headers: {
          Accept: "application/json, text/plain, */*",
          "Accept-Language": "en-US,en;q=0.9",
          Referer: "https://iporesult.cdsc.com.np/",
          Origin: "https://iporesult.cdsc.com.np",
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/138.0 Mobile Safari/537.36",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      console.log("========== CDSC RESPONSE ==========");
      console.log("Native:", Capacitor.isNativePlatform());
      console.log("Status:", resp.status);
      console.log("Headers:", JSON.stringify(resp.headers, null, 2));
      console.log("Data Type:", typeof resp.data);
      console.log("Data:", JSON.stringify(resp.data, null, 2));
      console.log("==================================");

      if (typeof resp.data === "string") {
        throw new Error("CDSC rejected the request.");
      }

      const list =
        resp.data.object ??
        resp.data.data ??
        resp.data.result ??
        resp.data.companyShares ??
        [];

      setCompanies(Array.isArray(list) ? list : []);
    } catch (e: any) {
      console.error(e);

      toast({
        title: "Unable to load companies",
        description: e.message,
        variant: "destructive",
      });
    } finally {
      setCompaniesLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
    loadCaptcha();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadCaptcha = async () => {
    setCaptchaLoading(true);
    setCaptchaAnswer("");
    setCaptchaImage(null);
    setCaptchaId(null);
    try {
      const resp = await httpRequest<any>({
        method: "GET",
        url: `${BASE}/result/captcha`,
      });
      const norm = normalizeCaptcha(resp);
      if (!norm) {
        throw new Error("Unexpected captcha response");
      }
      setCaptchaImage(norm.image);
      setCaptchaId(norm.identifier);
    } catch (e: any) {
      toast({
        title: "Couldn't load captcha",
        description: isNative()
          ? e?.message || "Network error"
          : "Web preview blocked by CORS — install the app to use this tool.",
        variant: "destructive",
      });
    } finally {
      setCaptchaLoading(false);
    }
  };

  const selectedCompany = useMemo(
    () => companies.find((c) => String(c.id) === companyId),
    [companies, companyId]
  );

  const canSubmit =
    !!companyId &&
    /^\d{16}$/.test(boid) &&
    captchaAnswer.trim().length > 0 &&
    !!captchaId &&
    !checking;

  const handleCheck = async () => {
    if (!canSubmit) return;
    setChecking(true);
    setResult(null);
    haptic.light();
    try {
      const resp = await httpRequest<any>({
        method: "POST",
        url: `${BASE}/result/result/check`,
        headers: {
          "content-type": "application/json",
          authorization: "null",
          "x-security-request": "required",
        },
        data: {
          companyShareId: Number(companyId),
          boid,
          userCaptcha: captchaAnswer.trim(),
          captchaIdentifier: captchaId,
        },
      });
      const d: any = resp.data || {};
      // CDSC responses vary: {message, alloted} or {message, success}
      if (resp.status >= 200 && resp.status < 300) {
        const message: string =
          d.message ||
          d.msg ||
          (typeof d === "string" ? d : "Result received");
        const alloted =
          d.alloted === true ||
          d.success === true ||
          /allot(ted|ed)|congrat/i.test(message);
        setResult({ status: "success", message, alloted, raw: d });
        haptic.success();
      } else {
        const message =
          d.message || d.error || `Request failed (${resp.status})`;
        setResult({ status: "error", message });
        haptic.error();
      }
    } catch (e: any) {
      setResult({
        status: "error",
        message: isNative()
          ? e?.message || "Network error"
          : "Web preview is blocked by CORS. Use the Android app.",
      });
      haptic.error();
    } finally {
      setChecking(false);
      // Captcha is single-use — always refresh
      loadCaptcha();
    }
  };

  const saveCurrentBoid = () => {
    if (!/^\d{16}$/.test(boid)) {
      toast({
        title: "Invalid BOID",
        description: "BOID must be exactly 16 digits.",
        variant: "destructive",
      });
      return;
    }
    if (savedBoids.some((b) => b.boid === boid)) {
      toast({ title: "Already saved" });
      return;
    }
    persistBoids([
      ...savedBoids,
      { label: newLabel.trim() || `BOID ${savedBoids.length + 1}`, boid },
    ]);
    setNewLabel("");
    toast({ title: "BOID saved" });
  };

  const removeSaved = (b: string) => {
    persistBoids(savedBoids.filter((x) => x.boid !== b));
  };

  return (
    <div className="space-y-4">
      {/* Header */}

      {/* Company */}
      <div className="space-y-2">
        <Label>Company</Label>
        <Select value={companyId} onValueChange={setCompanyId}>
          <SelectTrigger>
            <SelectValue
              placeholder={
                companiesLoading ? "Loading companies…" : "Select a company"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {companies.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.companyName || c.name || c.scrip || `#${c.id}`}
                {c.scrip ? ` (${c.scrip})` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* BOID */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>BOID (16 digits)</Label>
          {boid && !/^\d{16}$/.test(boid) && (
            <span className="text-[11px] text-destructive">
              Must be exactly 16 digits
            </span>
          )}
        </div>
        <Input
          value={boid}
          onChange={(e) => setBoid(e.target.value.replace(/\D/g, "").slice(0, 16))}
          inputMode="numeric"
          placeholder="1301120005873934"
        />

        {savedBoids.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {savedBoids.map((b) => (
              <Badge
                key={b.boid}
                variant="secondary"
                className="cursor-pointer gap-1.5 pr-1"
                onClick={() => setBoid(b.boid)}
              >
                <span className="text-xs">{b.label}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeSaved(b.boid);
                  }}
                  className="rounded-full hover:bg-destructive/20 p-0.5"
                  aria-label="Remove saved BOID"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <Input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value.slice(0, 30))}
            placeholder="Label (optional)"
            className="text-xs"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={saveCurrentBoid}
            className="shrink-0"
          >
            <Plus className="w-4 h-4 mr-1" />
            Save
          </Button>
        </div>
      </div>

      {/* Captcha */}
      <div className="space-y-2">
        <Label>Captcha</Label>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-14 rounded-lg border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
            {captchaLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            ) : captchaImage ? (
              <img
                src={captchaImage}
                alt="captcha"
                className="h-full w-auto object-contain"
              />
            ) : (
              <span className="text-xs text-muted-foreground">
                Captcha unavailable
              </span>
            )}
          </div>
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={loadCaptcha}
            disabled={captchaLoading}
            aria-label="Reload captcha"
          >
            <RefreshCw
              className={`w-4 h-4 ${captchaLoading ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
        <Input
          value={captchaAnswer}
          onChange={(e) => setCaptchaAnswer(e.target.value.slice(0, 12))}
          placeholder="Type what you see"
          inputMode="numeric"
        />
      </div>

      <Button
        onClick={handleCheck}
        disabled={!canSubmit}
        className="w-full"
        size="lg"
      >
        {checking ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Checking…
          </>
        ) : (
          <>
            <CheckCheck className="w-4 h-4 mr-2" />
            Check Result
          </>
        )}
      </Button>

      {/* Result */}
      {result && (
        <Card
          className={
            result.status === "success"
              ? result.alloted
                ? "border-success/40 bg-success/5"
                : "border-border"
              : "border-destructive/40 bg-destructive/5"
          }
        >
          <CardContent className="p-4 flex gap-3">
            {result.status === "success" ? (
              result.alloted ? (
                <CheckCircle2 className="w-6 h-6 text-success shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-muted-foreground shrink-0" />
              )
            ) : (
              <AlertTriangle className="w-6 h-6 text-destructive shrink-0" />
            )}
            <div className="text-sm space-y-1">
              {result.status === "success" && (
                <p className="font-semibold">
                  {selectedCompany?.companyName ||
                    selectedCompany?.name ||
                    "Result"}
                </p>
              )}
              <p className="text-foreground/90 whitespace-pre-wrap break-words">
                {result.message}
              </p>
              {result.status === "success" &&
                result.raw?.boid &&
                result.raw?.name && (
                  <p className="text-xs text-muted-foreground">
                    {result.raw.name} · BOID {result.raw.boid}
                  </p>
                )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
