import { useState } from "react";
import { Globe, Search, Copy, Check, Info, Loader2, Calendar, Server, User, Building2 } from "lucide-react";
import { domainSchema, secureFetch } from "@/lib/security";

interface WhoisData {
  domainName?: string;
  registrar?: string;
  registrarUrl?: string;
  creationDate?: string;
  expirationDate?: string;
  updatedDate?: string;
  nameServers?: string[];
  status?: string[];
  registrant?: { organization?: string; country?: string; state?: string };
  raw?: string;
}

export function WhoisLookup() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WhoisData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const lookup = async () => {
    const parsed = domainSchema.safeParse(domain);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true); setError(null); setData(null);

    try {
      const json = await secureFetch<{ result: WhoisData }>(
        "https://api.hemantaphuyal.com/api/whois",
        { body: { domain: parsed.data } }
      );
      setData(json.result || (json as unknown as WhoisData));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "WHOIS lookup failed");
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 1500);
  };

  const InfoRow = ({ label, value }: { label: string; value?: string }) => {
    if (!value) return null;
    return (
      <div className="flex items-start justify-between gap-3 py-2.5 border-b border-border/20 last:border-0">
        <span className="text-[11px] text-muted-foreground flex-shrink-0">{label}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-foreground text-right break-all">{value}</span>
          <button onClick={() => copyText(value)} className="p-1 rounded hover:bg-muted flex-shrink-0">
            {copied === value ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl p-5 border border-border/40 shadow-sm space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 ml-1 block">Domain Name</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="example.com"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface border border-border/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              value={domain} onChange={e => setDomain(e.target.value)} onKeyDown={e => e.key === "Enter" && lookup()}
            />
          </div>
        </div>
        <button onClick={lookup} disabled={loading || !domain.trim()}
          className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          {loading ? "Looking up..." : "WHOIS Lookup"}
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 rounded-2xl p-4 flex items-center gap-3">
          <Globe className="w-5 h-5 text-destructive" />
          <span className="text-sm text-destructive font-medium">{error}</span>
        </div>
      )}

      {data && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
              <Server className="w-4 h-4 text-primary" />
              <h3 className="text-[12px] font-bold text-foreground uppercase tracking-wide">Domain Info</h3>
            </div>
            <InfoRow label="Domain" value={data.domainName} />
            <InfoRow label="Registrar" value={data.registrar} />
            <InfoRow label="Registrar URL" value={data.registrarUrl} />
          </div>

          <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-primary" />
              <h3 className="text-[12px] font-bold text-foreground uppercase tracking-wide">Dates</h3>
            </div>
            <InfoRow label="Created" value={data.creationDate} />
            <InfoRow label="Updated" value={data.updatedDate} />
            <InfoRow label="Expires" value={data.expirationDate} />
          </div>

          {data.nameServers && data.nameServers.length > 0 && (
            <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-primary" />
                <h3 className="text-[12px] font-bold text-foreground uppercase tracking-wide">Name Servers</h3>
              </div>
              <div className="space-y-1.5">
                {data.nameServers.map((ns, i) => (
                  <div key={i} className="flex items-center justify-between bg-muted/30 rounded-lg px-3 py-2">
                    <span className="text-sm font-mono text-foreground">{ns}</span>
                    <button onClick={() => copyText(ns)} className="p-1 rounded hover:bg-muted">
                      {copied === ns ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.status && data.status.length > 0 && (
            <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4">
              <h3 className="text-[12px] font-bold text-foreground uppercase tracking-wide mb-3">Status</h3>
              <div className="flex flex-wrap gap-2">
                {data.status.map((s, i) => (
                  <span key={i} className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-lg">{s}</span>
                ))}
              </div>
            </div>
          )}

          {data.raw && (
            <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4">
              <h3 className="text-[12px] font-bold text-foreground uppercase tracking-wide mb-3">Raw WHOIS</h3>
              <pre className="text-[10px] font-mono text-muted-foreground bg-muted/30 rounded-xl p-3 overflow-x-auto max-h-60 whitespace-pre-wrap">{data.raw}</pre>
            </div>
          )}
        </div>
      )}

      {!data && !error && !loading && (
        <div className="bg-card rounded-2xl p-10 text-center border border-dashed border-border/40">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Globe className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-bold text-foreground mb-2">WHOIS Lookup</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">Get domain registration details, registrar info, expiry dates and name servers.</p>
        </div>
      )}

      <div className="flex items-start gap-2 px-2 opacity-60">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] leading-relaxed">WHOIS data queried via hemantaphuyal.com cloud engine for accurate results.</p>
      </div>
    </div>
  );
}
