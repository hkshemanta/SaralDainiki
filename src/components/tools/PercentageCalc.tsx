import { useState } from "react";
import { Percent, ArrowRight } from "lucide-react";

type CalcMode = "whatPercent" | "percentOf" | "percentChange" | "addPercent" | "subtractPercent";

const modes: { id: CalcMode; label: string; description: string }[] = [
  { id: "percentOf", label: "X% of Y", description: "Find a percentage of a number" },
  { id: "whatPercent", label: "X is what % of Y", description: "Find what percent X is of Y" },
  { id: "percentChange", label: "% Change", description: "Percentage change from X to Y" },
  { id: "addPercent", label: "Add %", description: "Add a percentage to a number" },
  { id: "subtractPercent", label: "Subtract %", description: "Subtract a percentage from a number" },
];

export function PercentageCalc() {
  const [mode, setMode] = useState<CalcMode>("percentOf");
  const [val1, setVal1] = useState("");
  const [val2, setVal2] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [explanation, setExplanation] = useState("");

  const calculate = () => {
    const a = parseFloat(val1);
    const b = parseFloat(val2);
    if (isNaN(a) || isNaN(b)) { setResult("Enter valid numbers"); setExplanation(""); return; }

    let res: number;
    let exp: string;

    switch (mode) {
      case "percentOf":
        res = (a / 100) * b;
        exp = `${a}% of ${b} = ${res}`;
        break;
      case "whatPercent":
        res = (a / b) * 100;
        exp = `${a} is ${res.toFixed(2)}% of ${b}`;
        break;
      case "percentChange":
        res = ((b - a) / Math.abs(a)) * 100;
        exp = `Change from ${a} to ${b} = ${res > 0 ? "+" : ""}${res.toFixed(2)}%`;
        break;
      case "addPercent":
        res = a + (a * b) / 100;
        exp = `${a} + ${b}% = ${res}`;
        break;
      case "subtractPercent":
        res = a - (a * b) / 100;
        exp = `${a} - ${b}% = ${res}`;
        break;
      default:
        return;
    }

    setResult(Number.isInteger(res) ? String(res) : res.toFixed(4).replace(/\.?0+$/, ""));
    setExplanation(exp);
  };

  const getLabels = (): [string, string] => {
    switch (mode) {
      case "percentOf": return ["Percentage (%)", "Number"];
      case "whatPercent": return ["Value (X)", "Total (Y)"];
      case "percentChange": return ["From", "To"];
      case "addPercent": return ["Number", "Percentage (%)"];
      case "subtractPercent": return ["Number", "Percentage (%)"];
    }
  };

  const [label1, label2] = getLabels();

  return (
    <div className="space-y-4">
      {/* Mode Selection */}
      <div className="bg-card rounded-xl p-4">
        <label className="text-sm font-medium text-foreground mb-3 block">Calculation Type</label>
        <div className="space-y-2">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => { setMode(m.id); setResult(null); }}
              className={`w-full text-left p-3 rounded-lg transition-all border ${
                mode === m.id
                  ? "bg-primary/10 border-primary/30"
                  : "bg-surface border-border/30"
              }`}
            >
              <span className={`text-sm font-semibold block ${mode === m.id ? "text-primary" : "text-foreground"}`}>{m.label}</span>
              <span className="text-[11px] text-muted-foreground">{m.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="bg-card rounded-xl p-4 space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">{label1}</label>
          <input
            type="number"
            value={val1}
            onChange={(e) => setVal1(e.target.value)}
            placeholder="Enter value"
            className="w-full bg-surface rounded-lg p-3 text-sm text-foreground font-mono border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">{label2}</label>
          <input
            type="number"
            value={val2}
            onChange={(e) => setVal2(e.target.value)}
            placeholder="Enter value"
            className="w-full bg-surface rounded-lg p-3 text-sm text-foreground font-mono border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <button
          onClick={calculate}
          className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition-transform"
        >
          Calculate
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="bg-card rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <Percent className="w-5 h-5 text-accent" />
            </div>
            <span className="text-sm text-muted-foreground">Result</span>
          </div>
          <p className="text-3xl font-bold text-foreground font-mono">{result}</p>
          {explanation && <p className="text-sm text-muted-foreground mt-2">{explanation}</p>}
        </div>
      )}
    </div>
  );
}
