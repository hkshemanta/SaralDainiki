import { useState } from "react";
import { FileText, Copy, Check, RefreshCw } from "lucide-react";

const WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
  "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum", "perspiciatis", "unde",
  "omnis", "iste", "natus", "error", "voluptatem", "accusantium", "doloremque",
  "laudantium", "totam", "rem", "aperiam", "eaque", "ipsa", "quae", "ab", "illo",
  "inventore", "veritatis", "quasi", "architecto", "beatae", "vitae", "dicta",
  "explicabo", "nemo", "ipsam", "quia", "voluptas", "aspernatur", "aut", "odit",
  "fugit", "consequuntur", "magni", "dolores", "eos", "ratione", "sequi", "nesciunt",
];

type GenType = "paragraphs" | "sentences" | "words";

export function LoremGenerator() {
  const [type, setType] = useState<GenType>("paragraphs");
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const randomWord = () => WORDS[Math.floor(Math.random() * WORDS.length)];

  const generateSentence = (start?: boolean) => {
    const len = 8 + Math.floor(Math.random() * 12);
    const words = Array.from({ length: len }, () => randomWord());
    if (start && startWithLorem) {
      words[0] = "Lorem";
      words[1] = "ipsum";
      words[2] = "dolor";
      words[3] = "sit";
      words[4] = "amet";
    } else {
      words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    }
    return words.join(" ") + ".";
  };

  const generateParagraph = (isFirst: boolean) => {
    const sentenceCount = 3 + Math.floor(Math.random() * 4);
    return Array.from({ length: sentenceCount }, (_, i) => generateSentence(isFirst && i === 0)).join(" ");
  };

  const generate = () => {
    let text = "";
    if (type === "paragraphs") {
      text = Array.from({ length: count }, (_, i) => generateParagraph(i === 0)).join("\n\n");
    } else if (type === "sentences") {
      text = Array.from({ length: count }, (_, i) => generateSentence(i === 0)).join(" ");
    } else {
      const words = Array.from({ length: count }, () => randomWord());
      if (startWithLorem && words.length >= 2) { words[0] = "lorem"; words[1] = "ipsum"; }
      text = words.join(" ");
    }
    setOutput(text);
  };

  const copyOutput = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = output ? output.split(/\s+/).filter(Boolean).length : 0;
  const charCount = output.length;

  return (
    <div className="space-y-4">
      {/* Settings */}
      <div className="bg-card rounded-xl p-4 space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Type</label>
          <div className="grid grid-cols-3 gap-1.5">
            {(["paragraphs", "sentences", "words"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`py-2.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  type === t ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground border border-border/50"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            Count: {count} {type}
          </label>
          <input
            type="range"
            min={1}
            max={type === "words" ? 200 : type === "sentences" ? 30 : 10}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <button
          onClick={() => setStartWithLorem(!startWithLorem)}
          className={`w-full py-2 rounded-lg text-xs font-semibold transition-all border ${
            startWithLorem ? "bg-primary/10 border-primary/30 text-primary" : "bg-surface border-border/50 text-muted-foreground"
          }`}
        >
          {startWithLorem ? "✓ " : ""}Start with "Lorem ipsum..."
        </button>

        <button
          onClick={generate}
          className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Generate
        </button>
      </div>

      {/* Output */}
      {output && (
        <div className="bg-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">Output</span>
              <span className="text-[10px] text-muted-foreground bg-surface px-2 py-0.5 rounded-full">
                {wordCount} words · {charCount} chars
              </span>
            </div>
            <button onClick={copyOutput} className="p-1.5 rounded-lg bg-surface active:scale-95">
              {copied ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
            </button>
          </div>
          <div className="bg-surface rounded-lg p-3 max-h-[400px] overflow-y-auto">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{output}</p>
          </div>
        </div>
      )}
    </div>
  );
}
