import { useState } from "react";
import { Radar, Globe, Loader2, Info, Copy, Check, ExternalLink, CheckCircle2, XCircle } from "lucide-react";
import { domainSchema, secureFetch } from "@/lib/security";

interface SubdomainResult {
  subdomain: string;
  ip?: string;
  status: "found" | "not_found";
  statusCode?: number;
}

export function SubdomainScanner() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SubdomainResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const scan = async () => {
    const parsed = domainSchema.safeParse(domain);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true); setError(null); setResults([]);

    try {
      const json = await secureFetch<{ result?: { found?: any[] }; results?: any[]; }>(
        "https://api.hemantaphuyal.com/api/subdomain.ts",
        { body: { domain: parsed.data } }
      );
      const found = json.result?.found || json.results || [];
      const mapped: SubdomainResult[] = Array.isArray(found) ? found.map((f: any) => ({
        subdomain: String(f.subdomain || ""),
        ip: f.ip ? String(f.ip) : undefined,
        status: (f.found ? "found" : "not_found") as "found" | "not_found",
      })) : [];
      setResults(mapped);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Subdomain scan failed");
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 1500);
  };

  const found = results.filter(r => r.status === "found");

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl p-5 border border-border/40 shadow-sm space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 ml-1 block">Target Domain</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="example.com"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface border border-border/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              value={domain} onChange={e => setDomain(e.target.value)} onKeyDown={e => e.key === "Enter" && scan()}
            />
          </div>
        </div>
        <button onClick={scan} disabled={loading || !domain.trim()}
          className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Radar className="w-5 h-5" />}
          {loading ? "Scanning..." : "Scan Subdomains"}
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 rounded-2xl p-4 flex items-center gap-3">
          <Radar className="w-5 h-5 text-destructive" />
          <span className="text-sm text-destructive font-medium">{error}</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-foreground">{found.length} Subdomains Found</p>
              <p className="text-[11px] text-muted-foreground">{results.length} total checked</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-black text-primary">{found.length}</span>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border/40 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-muted/30 border-b border-border/30">
              <span className="text-[12px] font-bold text-foreground">Discovered Subdomains</span>
            </div>
            <div className="divide-y divide-border/30">
              {found.map((r, i) => (
                <div key={i} className="px-4 py-3 flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono text-foreground truncate">{r.subdomain}</p>
                    {r.ip && <p className="text-[10px] text-muted-foreground">{r.ip}</p>}
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={() => copyText(r.subdomain)} className="p-1.5 rounded hover:bg-muted">
                      {copied === r.subdomain ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                    </button>
                    <a href={`https://${r.subdomain}`} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-muted">
                      <ExternalLink className="w-3 h-3 text-muted-foreground" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!results.length && !error && !loading && (
        <div className="bg-card rounded-2xl p-10 text-center border border-dashed border-border/40">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Radar className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-bold text-foreground mb-2">Subdomain Scanner</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">Discover subdomains of any domain using brute-force enumeration.</p>
        </div>
      )}

      <div className="flex items-start gap-2 px-2 opacity-60">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] leading-relaxed">Subdomain enumeration via hemantaphuyal.com cloud engine.</p>
      </div>
    </div>
  );
}
