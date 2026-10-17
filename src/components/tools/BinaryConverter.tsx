import { useState } from "react";
import { ArrowRightLeft, Copy, Check } from "lucide-react";

type Base = "binary" | "decimal" | "hex" | "octal";

const bases: { id: Base; label: string; prefix: string; radix: number }[] = [
  { id: "binary", label: "Binary", prefix: "0b", radix: 2 },
  { id: "decimal", label: "Decimal", prefix: "", radix: 10 },
  { id: "hex", label: "Hexadecimal", prefix: "0x", radix: 16 },
  { id: "octal", label: "Octal", prefix: "0o", radix: 8 },
];

export function BinaryConverter() {
  const [inputBase, setInputBase] = useState<Base>("decimal");
  const [inputValue, setInputValue] = useState("");
  const [results, setResults] = useState<Record<Base, string>>({ binary: "", decimal: "", hex: "", octal: "" });
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState("");

  const convert = () => {
    setError("");
    if (!inputValue.trim()) { setError("Enter a value to convert"); return; }

    const base = bases.find((b) => b.id === inputBase)!;
    const cleaned = inputValue.trim().replace(/^(0b|0x|0o)/i, "");

    const parsed = parseInt(cleaned, base.radix);
    if (isNaN(parsed)) { setError(`Invalid ${base.label} value`); return; }

    setResults({
      binary: parsed.toString(2),
      decimal: parsed.toString(10),
      hex: parsed.toString(16).toUpperCase(),
      octal: parsed.toString(8),
    });
  };

  const copy = (val: string, field: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(field);
    setTimeout(() => setCopiedField(""), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Input */}
      <div className="bg-card rounded-xl p-4 space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Input Base</label>
          <div className="grid grid-cols-4 gap-1.5">
            {bases.map((b) => (
              <button
                key={b.id}
                onClick={() => { setInputBase(b.id); setResults({ binary: "", decimal: "", hex: "", octal: "" }); }}
                className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                  inputBase === b.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface text-muted-foreground border border-border/50"
                }`}
              >
                {b.label.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            Enter {bases.find((b) => b.id === inputBase)?.label} Value
          </label>
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={inputBase === "binary" ? "10110" : inputBase === "hex" ? "1A2F" : inputBase === "octal" ? "755" : "42"}
            className="w-full bg-surface rounded-lg p-3 text-sm text-foreground font-mono border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        <button
          onClick={convert}
          className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
        >
          <ArrowRightLeft className="w-4 h-4" />
          Convert
        </button>
      </div>

      {/* Results */}
      {results.decimal && (
        <div className="bg-card rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Results</h3>
          {bases.map((b) => (
            <div key={b.id} className="flex items-center justify-between bg-surface rounded-lg p-3">
              <div>
                <span className="text-xs text-muted-foreground block mb-0.5">{b.label}</span>
                <code className="text-sm font-mono text-foreground">
                  {b.prefix && <span className="text-muted-foreground">{b.prefix}</span>}
                  {results[b.id]}
                </code>
              </div>
              <button onClick={() => copy(b.prefix + results[b.id], b.id)} className="p-1.5 active:scale-95">
                {copiedField === b.id ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Quick Reference */}
      <div className="bg-card rounded-xl p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">Quick Reference</h3>
        <div className="grid grid-cols-4 gap-1 text-[10px] font-mono">
          <span className="text-muted-foreground font-semibold p-1.5">Dec</span>
          <span className="text-muted-foreground font-semibold p-1.5">Bin</span>
          <span className="text-muted-foreground font-semibold p-1.5">Hex</span>
          <span className="text-muted-foreground font-semibold p-1.5">Oct</span>
          {[0, 1, 2, 4, 8, 16, 32, 64, 128, 255].map((n) => (
            <div key={n} className="contents">
              <span className="text-foreground p-1.5 bg-surface rounded">{n}</span>
              <span className="text-foreground p-1.5 bg-surface rounded">{n.toString(2)}</span>
              <span className="text-foreground p-1.5 bg-surface rounded">{n.toString(16).toUpperCase()}</span>
              <span className="text-foreground p-1.5 bg-surface rounded">{n.toString(8)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
