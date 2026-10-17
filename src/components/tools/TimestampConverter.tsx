import { useState, useEffect } from "react";
import { Clock, Copy, Check, RefreshCw } from "lucide-react";

export function TimestampConverter() {
  const [mode, setMode] = useState<"to-date" | "to-timestamp">("to-date");
  const [timestamp, setTimestamp] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [timeInput, setTimeInput] = useState("");
  const [result, setResult] = useState<string[]>([]);
  const [liveTimestamp, setLiveTimestamp] = useState(Math.floor(Date.now() / 1000));
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const interval = setInterval(() => setLiveTimestamp(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(interval);
  }, []);

  const convertToDate = () => {
    if (!timestamp.trim()) return;
    const ts = Number(timestamp.trim());
    if (isNaN(ts)) { setResult(["Invalid timestamp"]); return; }

    // Auto-detect seconds vs milliseconds
    const ms = ts > 1e12 ? ts : ts * 1000;
    const date = new Date(ms);
    if (isNaN(date.getTime())) { setResult(["Invalid timestamp"]); return; }

    setResult([
      `UTC: ${date.toUTCString()}`,
      `Local: ${date.toLocaleString()}`,
      `ISO 8601: ${date.toISOString()}`,
      `Relative: ${getRelativeTime(date)}`,
      `Day of Week: ${date.toLocaleDateString("en", { weekday: "long" })}`,
      `Unix (s): ${Math.floor(ms / 1000)}`,
      `Unix (ms): ${ms}`,
    ]);
  };

  const convertToTimestamp = () => {
    if (!dateInput) return;
    const dateStr = timeInput ? `${dateInput}T${timeInput}` : dateInput;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) { setResult(["Invalid date"]); return; }

    const s = Math.floor(date.getTime() / 1000);
    setResult([
      `Unix (seconds): ${s}`,
      `Unix (milliseconds): ${date.getTime()}`,
      `ISO 8601: ${date.toISOString()}`,
      `UTC: ${date.toUTCString()}`,
    ]);
  };

  const getRelativeTime = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const abs = Math.abs(diff);
    const suffix = diff > 0 ? "ago" : "from now";
    if (abs < 60000) return `${Math.floor(abs / 1000)} seconds ${suffix}`;
    if (abs < 3600000) return `${Math.floor(abs / 60000)} minutes ${suffix}`;
    if (abs < 86400000) return `${Math.floor(abs / 3600000)} hours ${suffix}`;
    if (abs < 2592000000) return `${Math.floor(abs / 86400000)} days ${suffix}`;
    return `${Math.floor(abs / 2592000000)} months ${suffix}`;
  };

  const copy = (val: string, key: string) => {
    navigator.clipboard.writeText(val.split(": ").slice(1).join(": "));
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  };

  const useNow = () => {
    if (mode === "to-date") {
      setTimestamp(String(liveTimestamp));
    } else {
      const now = new Date();
      setDateInput(now.toISOString().split("T")[0]);
      setTimeInput(now.toTimeString().slice(0, 5));
    }
  };

  return (
    <div className="space-y-4">
      {/* Live Clock */}
      <div className="bg-card rounded-xl p-4 flex items-center justify-between">
        <div>
          <span className="text-xs text-muted-foreground block">Current Unix Timestamp</span>
          <span className="text-xl font-bold font-mono text-primary">{liveTimestamp}</span>
        </div>
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Clock className="w-5 h-5 text-primary animate-pulse" />
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="bg-card rounded-xl p-4 space-y-4">
        <div className="flex gap-2">
          {(["to-date", "to-timestamp"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setResult([]); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === m ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground border border-border/50"
              }`}
            >
              {m === "to-date" ? "Timestamp → Date" : "Date → Timestamp"}
            </button>
          ))}
        </div>

        {mode === "to-date" ? (
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Unix Timestamp</label>
            <input
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              placeholder="1700000000"
              className="w-full bg-surface rounded-lg p-3 text-sm text-foreground font-mono border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Date</label>
              <input type="date" value={dateInput} onChange={(e) => setDateInput(e.target.value)}
                className="w-full bg-surface rounded-lg p-3 text-sm text-foreground border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Time (optional)</label>
              <input type="time" value={timeInput} onChange={(e) => setTimeInput(e.target.value)}
                className="w-full bg-surface rounded-lg p-3 text-sm text-foreground border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={useNow} className="flex-1 py-3 rounded-lg bg-surface border border-border/50 text-foreground font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4" /> Use Now
          </button>
          <button
            onClick={mode === "to-date" ? convertToDate : convertToTimestamp}
            className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition-transform"
          >
            Convert
          </button>
        </div>
      </div>

      {/* Results */}
      {result.length > 0 && (
        <div className="bg-card rounded-xl p-4 space-y-2">
          <h3 className="text-sm font-semibold text-foreground mb-2">Results</h3>
          {result.map((line, i) => (
            <div key={i} className="flex items-center justify-between bg-surface rounded-lg p-3">
              <span className="text-xs text-foreground font-mono break-all">{line}</span>
              <button onClick={() => copy(line, String(i))} className="p-1.5 shrink-0 active:scale-95 ml-2">
                {copied === String(i) ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
