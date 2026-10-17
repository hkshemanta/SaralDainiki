import { useState } from "react";
import { Activity, Globe, Loader2, Info, ArrowDown, ArrowUp, Clock } from "lucide-react";
import { hostSchema, secureFetch } from "@/lib/security";

interface PingResult {
  seq: number;
  time: number;
  ttl: number;
  status: "success" | "timeout";
}

interface PingStats {
  host: string;
  ip?: string;
  sent: number;
  received: number;
  lost: number;
  min: number;
  max: number;
  avg: number;
  results: PingResult[];
}

export function PingTest() {
  const [host, setHost] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<PingStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runPing = async () => {
    const parsed = hostSchema.safeParse(host);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true); setError(null); setStats(null);

    try {
      const json = await secureFetch<{ result: PingStats }>(
        "https://api.hemantaphuyal.com/api/ping.ts",
        { body: { host: parsed.data, count: 10 } }
      );
      setStats(json.result || (json as unknown as PingStats));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Ping failed");
    } finally {
      setLoading(false);
    }
  };

  const getLatencyColor = (ms: number) => {
    if (ms < 50) return "text-accent";
    if (ms < 150) return "text-warning-foreground";
    return "text-destructive";
  };

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl p-5 border border-border/40 shadow-sm space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1.5 ml-1 block">Host / IP Address</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="google.com or 8.8.8.8"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface border border-border/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              value={host} onChange={e => setHost(e.target.value)} onKeyDown={e => e.key === "Enter" && runPing()}
            />
          </div>
        </div>
        <button onClick={runPing} disabled={loading || !host.trim()}
          className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
          {loading ? "Pinging..." : "Start Ping Test"}
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 rounded-2xl p-4 flex items-center gap-3">
          <Activity className="w-5 h-5 text-destructive" />
          <span className="text-sm text-destructive font-medium">{error}</span>
        </div>
      )}

      {stats && (
        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
          {/* Summary Stats */}
          <div className="bg-card rounded-2xl border border-border/40 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-primary" />
              <h3 className="text-[12px] font-bold text-foreground uppercase tracking-wide">
                {stats.host} {stats.ip ? `(${stats.ip})` : ""}
              </h3>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Min", value: `${stats.min}ms`, icon: <ArrowDown className="w-3 h-3" />, color: "text-accent" },
                { label: "Avg", value: `${stats.avg}ms`, icon: <Clock className="w-3 h-3" />, color: getLatencyColor(stats.avg) },
                { label: "Max", value: `${stats.max}ms`, icon: <ArrowUp className="w-3 h-3" />, color: "text-destructive" },
                { label: "Loss", value: `${stats.lost}%`, icon: <Activity className="w-3 h-3" />, color: stats.lost > 0 ? "text-destructive" : "text-accent" },
              ].map((s, i) => (
                <div key={i} className="bg-background rounded-xl p-2.5 text-center">
                  <div className={`flex items-center justify-center gap-1 mb-1 ${s.color}`}>{s.icon}</div>
                  <p className={`text-base font-bold tabular-nums ${s.color}`}>{s.value}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Individual Results */}
          <div className="bg-card rounded-2xl border border-border/40 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-muted/30 border-b border-border/30 flex items-center justify-between">
              <span className="text-[12px] font-bold text-foreground">Ping Results</span>
              <span className="text-[10px] text-muted-foreground">{stats.received}/{stats.sent} received</span>
            </div>
            <div className="divide-y divide-border/30">
              {stats.results.map((r, i) => (
                <div key={i} className="px-4 py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-muted-foreground w-6">#{r.seq}</span>
                    <span className="text-[11px] text-muted-foreground">TTL {r.ttl}</span>
                  </div>
                  <span className={`text-sm font-bold tabular-nums ${r.status === "success" ? getLatencyColor(r.time) : "text-destructive"}`}>
                    {r.status === "success" ? `${r.time}ms` : "Timeout"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!stats && !error && !loading && (
        <div className="bg-card rounded-2xl p-10 text-center border border-dashed border-border/40">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Activity className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-bold text-foreground mb-2">Ping Test</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">Measure network latency and packet loss to any server or IP address.</p>
        </div>
      )}

      <div className="flex items-start gap-2 px-2 opacity-60">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] leading-relaxed">ICMP ping executed via hemantaphuyal.com cloud engine for real network measurements.</p>
      </div>
    </div>
  );
}
