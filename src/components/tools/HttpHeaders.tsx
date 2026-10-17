import { useState } from "react";
import { FileCode, Globe, Loader2, Info, Copy, Check, ShieldCheck, ShieldX, AlertTriangle } from "lucide-react";
import { urlSchema, secureFetch } from "@/lib/security";

interface HeaderResult {
  url: string;
  statusCode: number;
  statusText: string;
  headers: Record<string, string>;
  securityHeaders: { name: string; present: boolean; value?: string; severity: "good" | "warning" | "bad" }[];
}

const SECURITY_HEADERS = [
  "strict-transport-security", "content-security-policy", "x-frame-options",
  "x-content-type-options", "x-xss-protection", "referrer-policy",
  "permissions-policy", "cross-origin-opener-policy",
];

export function HttpHeaders() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HeaderResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [tab, setTab] = useState<"all" | "security">("all");

  const check = async () => {
    const parsed = urlSchema.safeParse(url);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    const target = parsed.data;
    setLoading(true); setError(null); setResult(null);

    try {
      const json = await secureFetch<{ result?: { statusCode: number; statusText: string; headers: Record<string, string> }; headers?: Record<string, string>; statusCode?: number; statusText?: string }>(
        "https://api.hemantaphuyal.com/api/headers.ts",
        { body: { url: target } }
      );

      const headers = json.result?.headers || json.headers || {};
      const headerKeys = Object.keys(headers).map(k => k.toLowerCase());

      const securityHeaders = SECURITY_HEADERS.map(h => ({
        name: h,
        present: headerKeys.includes(h),
        value: headers[h] || headers[h.split("-").map((w, i) => i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)).join("-")],
        severity: headerKeys.includes(h) ? "good" as const : "bad" as const,
      }));

      setResult({
        url: target,
        statusCode: json.result?.statusCode || json.statusCode || 200,
        statusText: json.result?.statusText || json.statusText || "OK",
        headers,
        securityHeaders,
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to fetch headers");
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 1500);
  };

  const securityScore = result ? Math.round((result.securityHeaders.filter(h => h.present).length / result.securityHeaders.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl p-5 border border-border/40 shadow-sm space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 ml-1 block">Website URL</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="https://example.com"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface border border-border/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => e.key === "Enter" && check()}
            />
          </div>
        </div>
        <button onClick={check} disabled={loading || !url.trim()}
          className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileCode className="w-5 h-5" />}
          {loading ? "Checking..." : "Check Headers"}
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 rounded-2xl p-4 flex items-center gap-3">
          <FileCode className="w-5 h-5 text-destructive" />
          <span className="text-sm text-destructive font-medium">{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
          {/* Status */}
          <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              result.statusCode < 400 ? "bg-accent/10" : "bg-destructive/10"
            }`}>
              <span className={`text-lg font-black ${result.statusCode < 400 ? "text-accent" : "text-destructive"}`}>{result.statusCode}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground">{result.statusText}</p>
              <p className="text-[11px] text-muted-foreground truncate">{result.url}</p>
            </div>
            <div className="text-right">
              <p className={`text-lg font-black ${securityScore >= 75 ? "text-accent" : securityScore >= 50 ? "text-warning-foreground" : "text-destructive"}`}>{securityScore}%</p>
              <p className="text-[9px] text-muted-foreground">Security</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-1.5">
            <div className="grid grid-cols-2 gap-1">
              {(["all", "security"] as const).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`py-2 rounded-xl text-[12px] font-semibold transition-all ${
                    tab === t ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >{t === "all" ? "All Headers" : "Security Audit"}</button>
              ))}
            </div>
          </div>

          {tab === "all" ? (
            <div className="bg-card rounded-2xl border border-border/40 shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-muted/30 border-b border-border/30">
                <span className="text-[12px] font-bold text-foreground">{Object.keys(result.headers).length} Headers</span>
              </div>
              <div className="divide-y divide-border/30">
                {Object.entries(result.headers).map(([key, val]) => (
                  <div key={key} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-primary">{key}</p>
                        <p className="text-sm font-mono text-foreground break-all mt-0.5">{val}</p>
                      </div>
                      <button onClick={() => copyText(`${key}: ${val}`)} className="p-1.5 rounded hover:bg-muted flex-shrink-0">
                        {copied === `${key}: ${val}` ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-border/40 shadow-sm divide-y divide-border/30">
              {result.securityHeaders.map((h, i) => (
                <div key={i} className="px-4 py-3 flex items-center gap-3">
                  {h.present ? (
                    <ShieldCheck className="w-4 h-4 text-accent flex-shrink-0" />
                  ) : (
                    <ShieldX className="w-4 h-4 text-destructive flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-foreground">{h.name}</p>
                    {h.present && h.value && (
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">{h.value}</p>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    h.present ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                  }`}>{h.present ? "Present" : "Missing"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!result && !error && !loading && (
        <div className="bg-card rounded-2xl p-10 text-center border border-dashed border-border/40">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <FileCode className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-bold text-foreground mb-2">HTTP Headers Checker</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">Analyze HTTP response headers and security header audit for any website.</p>
        </div>
      )}

      <div className="flex items-start gap-2 px-2 opacity-60">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] leading-relaxed">Headers fetched via hemantaphuyal.com cloud engine. Security audit checks 8 critical headers.</p>
      </div>
    </div>
  );
}
