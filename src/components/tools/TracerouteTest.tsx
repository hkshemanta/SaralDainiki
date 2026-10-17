import { useState } from "react";
import { Route, Globe, Loader2, Info, MapPin } from "lucide-react";
import { hostSchema, secureFetch } from "@/lib/security";


interface Hop {
  hop: number;
  ip: string;
  hostname?: string;
  rtt1?: number;
  rtt2?: number;
  rtt3?: number;
  status: "success" | "timeout" | "*";
}

interface TracerouteResult {
  host: string;
  hops: Hop[];
}

export function TracerouteTest() {
  const [host, setHost] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TracerouteResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runTrace = async () => {
    const parsed = hostSchema.safeParse(host);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true); setError(null); setResult(null);

    try {
      const json = await secureFetch<{ result: TracerouteResult }>(
        "https://api.hemantaphuyal.com/api/traceroute.ts",
        { body: { host: parsed.data } }
      );
      setResult(json.result || (json as unknown as TracerouteResult));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Traceroute failed");
    } finally {
      setLoading(false);
    }
  };

  const getRttColor = (ms?: number) => {
    if (!ms) return "text-muted-foreground";
    if (ms < 30) return "text-accent";
    if (ms < 100) return "text-warning-foreground";
    return "text-destructive";
  };

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl p-5 border border-border/40 shadow-sm space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 ml-1 block">Destination Host</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="google.com or 8.8.8.8"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface border border-border/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              value={host} onChange={e => setHost(e.target.value)} onKeyDown={e => e.key === "Enter" && runTrace()}
            />
          </div>
        </div>
        <button onClick={runTrace} disabled={loading || !host.trim()}
          className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Route className="w-5 h-5" />}
          {loading ? "Tracing route..." : "Start Traceroute"}
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 rounded-2xl p-4 flex items-center gap-3">
          <Route className="w-5 h-5 text-destructive" />
          <span className="text-sm text-destructive font-medium">{error}</span>
        </div>
      )}

      {result && (
        <div className="bg-card rounded-2xl border border-border/40 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <div className="px-4 py-3 bg-muted/30 border-b border-border/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Route className="w-4 h-4 text-primary" />
              <span className="text-[12px] font-bold text-foreground">Route to {result.host}</span>
            </div>
            <span className="text-[10px] text-muted-foreground">{result.hops.length} hops</span>
          </div>
          <div className="divide-y divide-border/30">
            {result.hops.map((hop, i) => (
              <div key={i} className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex flex-col items-center">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      hop.status === "success" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}>{hop.hop}</div>
                    {i < result.hops.length - 1 && (
                      <div className="w-0.5 h-4 bg-border/50 mt-0.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {hop.status === "success" ? (
                      <>
                        <p className="text-sm font-mono text-foreground truncate">{hop.ip}</p>
                        {hop.hostname && hop.hostname !== hop.ip && (
                          <p className="text-[10px] text-muted-foreground truncate">{hop.hostname}</p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">* * * (Request timed out)</p>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {[hop.rtt1, hop.rtt2, hop.rtt3].map((rtt, j) => (
                      <span key={j} className={`text-[11px] font-bold tabular-nums ${getRttColor(rtt)}`}>
                        {rtt ? `${rtt}ms` : "*"}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {result.hops.length > 0 && (
            <div className="px-4 py-3 bg-muted/20 border-t border-border/30 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              <span className="text-[11px] text-muted-foreground">
                Destination reached in {result.hops.filter(h => h.status === "success").length} hops
              </span>
            </div>
          )}
        </div>
      )}

      {!result && !error && !loading && (
        <div className="bg-card rounded-2xl p-10 text-center border border-dashed border-border/40">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Route className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-bold text-foreground mb-2">Traceroute</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">Trace the network path and measure latency at each hop to any destination.</p>
        </div>
      )}

      <div className="flex items-start gap-2 px-2 opacity-60">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] leading-relaxed">Traceroute executed via hemantaphuyal.com cloud engine.</p>
      </div>
    </div>
  );
}
