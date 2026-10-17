import { useState } from "react";
import { Fingerprint, Copy, Check, RefreshCw, Trash2 } from "lucide-react";

export function UuidGenerator() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [version, setVersion] = useState<"v4" | "v1-like">("v4");
  const [count, setCount] = useState(1);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [uppercase, setUppercase] = useState(false);
  const [noDashes, setNoDashes] = useState(false);

  const generateV4 = (): string => {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  const generateV1Like = (): string => {
    const now = Date.now();
    const hex = now.toString(16).padStart(12, "0");
    const timeLow = hex.slice(-8);
    const timeMid = hex.slice(-12, -8);
    const rand = () => Math.random().toString(16).slice(2, 6);
    return `${timeLow}-${timeMid}-1${rand().slice(0, 3)}-${((Math.random() * 4) | 8).toString(16)}${rand().slice(0, 3)}-${rand()}${rand()}${rand().slice(0, 4)}`;
  };

  const generate = () => {
    const newUuids: string[] = [];
    for (let i = 0; i < count; i++) {
      let uuid = version === "v4" ? generateV4() : generateV1Like();
      if (noDashes) uuid = uuid.replace(/-/g, "");
      if (uppercase) uuid = uuid.toUpperCase();
      newUuids.push(uuid);
    }
    setUuids(newUuids);
  };

  const copyUuid = (uuid: string, idx: number) => {
    navigator.clipboard.writeText(uuid);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const copyAll = () => {
    navigator.clipboard.writeText(uuids.join("\n"));
    setCopiedIdx(-1);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Settings */}
      <div className="bg-card rounded-xl p-4 space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Version</label>
          <div className="flex gap-2">
            {(["v4", "v1-like"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setVersion(v)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  version === v
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface text-muted-foreground border border-border/50"
                }`}
              >
                {v === "v4" ? "UUID v4 (Random)" : "UUID v1 (Time-based)"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Count: {count}</label>
          <input
            type="range"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>1</span><span>50</span>
          </div>
        </div>

        {/* Options */}
        <div className="flex gap-3">
          <button
            onClick={() => setUppercase(!uppercase)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all border ${
              uppercase ? "bg-primary/10 border-primary/30 text-primary" : "bg-surface border-border/50 text-muted-foreground"
            }`}
          >
            UPPERCASE
          </button>
          <button
            onClick={() => setNoDashes(!noDashes)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all border ${
              noDashes ? "bg-primary/10 border-primary/30 text-primary" : "bg-surface border-border/50 text-muted-foreground"
            }`}
          >
            No Dashes
          </button>
        </div>

        <button
          onClick={generate}
          className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Generate
        </button>
      </div>

      {/* Results */}
      {uuids.length > 0 && (
        <div className="bg-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-foreground">{uuids.length} UUID{uuids.length > 1 ? "s" : ""}</span>
            <div className="flex gap-2">
              {uuids.length > 1 && (
                <button onClick={copyAll} className="px-3 py-1.5 rounded-lg bg-surface text-xs font-medium active:scale-95 flex items-center gap-1">
                  {copiedIdx === -1 ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
                  Copy All
                </button>
              )}
              <button onClick={() => setUuids([])} className="p-1.5 rounded-lg bg-surface active:scale-95">
                <Trash2 className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {uuids.map((uuid, i) => (
              <div key={i} className="flex items-center gap-2 bg-surface rounded-lg p-2.5">
                <code className="flex-1 text-xs font-mono text-foreground break-all">{uuid}</code>
                <button onClick={() => copyUuid(uuid, i)} className="p-1.5 shrink-0 active:scale-95">
                  {copiedIdx === i ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
