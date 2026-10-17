import { useState } from "react";
import { Search, Globe, Copy, Check, Info, Loader2 } from "lucide-react";
import { domainSchema } from "@/lib/security";

const RECORD_TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA", "PTR"] as const;

interface DnsRecord {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

const typeNames: Record<number, string> = {
  1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 12: "PTR", 15: "MX", 16: "TXT", 28: "AAAA",
};

export function DnsLookup() {
  const [domain, setDomain] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["A", "MX", "NS", "TXT"]);
  const [results, setResults] = useState<{ type: string; records: DnsRecord[]; error?: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const toggleType = (t: string) => {
    setSelectedTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  };

  const lookup = async () => {
    const parsed = domainSchema.safeParse(domain);
    if (!parsed.success) return;
    const clean = parsed.data;
    setLoading(true);
    setResults([]);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    try {
      const all = await Promise.all(
        selectedTypes.map(async (type) => {
          try {
            const res = await fetch(
              `https://dns.google/resolve?name=${encodeURIComponent(clean)}&type=${type}`,
              { signal: controller.signal }
            );
            const data = await res.json();
            if (data.Answer) return { type, records: data.Answer as DnsRecord[] };
            if (data.Authority) return { type, records: data.Authority as DnsRecord[] };
            return { type, records: [], error: data.Comment || "No records found" };
          } catch {
            return { type, records: [], error: "Lookup failed" };
          }
        })
      );
      setResults(all);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl p-5 border border-border/40 shadow-sm space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 ml-1 block">Domain</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="example.com"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface border border-border/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              value={domain} onChange={e => setDomain(e.target.value)} onKeyDown={e => e.key === "Enter" && lookup()}
            />
          </div>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2 ml-1 block">Record Types</label>
          <div className="flex flex-wrap gap-2">
            {RECORD_TYPES.map(t => (
              <button key={t} onClick={() => toggleType(t)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                  selectedTypes.includes(t)
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground"
                }`}
              >{t}</button>
            ))}
          </div>
        </div>
        <button onClick={lookup} disabled={loading || !domain.trim()}
          className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          {loading ? "Looking up..." : "Lookup DNS"}
        </button>
      </div>

      {results.map((r, i) => (
        <div key={i} className="bg-card rounded-2xl border border-border/40 shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-muted/30 border-b border-border/30 flex items-center justify-between">
            <span className="text-[12px] font-bold text-primary">{r.type} Records</span>
            <span className="text-[10px] text-muted-foreground">{r.records.length} found</span>
          </div>
          {r.error && !r.records.length ? (
            <p className="px-4 py-4 text-sm text-muted-foreground">{r.error}</p>
          ) : (
            <div className="divide-y divide-border/30">
              {r.records.map((rec, j) => (
                <div key={j} className="px-4 py-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-muted-foreground mb-0.5">{typeNames[rec.type] || rec.type} · TTL {rec.TTL}s</p>
                    <p className="text-sm font-mono text-foreground break-all">{rec.data}</p>
                  </div>
                  <button onClick={() => copyText(rec.data)} className="p-1.5 rounded-lg hover:bg-muted flex-shrink-0 mt-1">
                    {copied === rec.data ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {!results.length && !loading && (
        <div className="bg-card rounded-2xl p-10 text-center border border-dashed border-border/40">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-bold text-foreground mb-2">DNS Lookup</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">Enter a domain to query DNS records using Google Public DNS.</p>
        </div>
      )}

      <div className="flex items-start gap-2 px-2 opacity-60">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] leading-relaxed">Results fetched from Google Public DNS (dns.google) for accurate, real-time resolution.</p>
      </div>
    </div>
  );
}
