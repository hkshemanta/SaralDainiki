import { useState } from "react";
import { Key, Copy, Check, AlertTriangle, CheckCircle2 } from "lucide-react";

interface DecodedJwt {
  header: Record<string, any>;
  payload: Record<string, any>;
  signature: string;
}

export function JwtDecoder() {
  const [token, setToken] = useState("");
  const [decoded, setDecoded] = useState<DecodedJwt | null>(null);
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState("");

  const decodeToken = () => {
    setError("");
    setDecoded(null);
    if (!token.trim()) { setError("Please enter a JWT token"); return; }

    try {
      const parts = token.trim().split(".");
      if (parts.length !== 3) { setError("Invalid JWT: must have 3 parts (header.payload.signature)"); return; }

      const decodeBase64 = (str: string) => {
        const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
        const pad = base64.length % 4;
        const padded = pad ? base64 + "=".repeat(4 - pad) : base64;
        return JSON.parse(atob(padded));
      };

      const header = decodeBase64(parts[0]);
      const payload = decodeBase64(parts[1]);

      setDecoded({ header, payload, signature: parts[2] });
    } catch {
      setError("Failed to decode JWT. Please check the token format.");
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const formatTimestamp = (ts: number) => {
    const date = new Date(ts * 1000);
    return date.toLocaleString();
  };

  const isExpired = decoded?.payload?.exp ? decoded.payload.exp * 1000 < Date.now() : false;

  return (
    <div className="space-y-4">
      {/* Input */}
      <div className="bg-card rounded-xl p-4">
        <label className="text-sm font-medium text-foreground mb-2 block">JWT Token</label>
        <textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          className="w-full h-32 bg-surface rounded-lg p-3 text-sm text-foreground font-mono resize-none border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <button
          onClick={decodeToken}
          className="w-full mt-3 py-3 rounded-lg bg-primary text-primary-foreground font-semibold active:scale-[0.98] transition-transform"
        >
          Decode Token
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {decoded && (
        <>
          {/* Status */}
          <div className={`rounded-xl p-4 flex items-center gap-3 ${isExpired ? "bg-destructive/10 border border-destructive/20" : "bg-accent/10 border border-accent/20"}`}>
            {isExpired ? <AlertTriangle className="w-5 h-5 text-destructive" /> : <CheckCircle2 className="w-5 h-5 text-accent" />}
            <div>
              <p className={`text-sm font-semibold ${isExpired ? "text-destructive" : "text-accent"}`}>
                {isExpired ? "Token Expired" : "Token Valid (not expired)"}
              </p>
              {decoded.payload.exp && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isExpired ? "Expired" : "Expires"}: {formatTimestamp(decoded.payload.exp)}
                </p>
              )}
            </div>
          </div>

          {/* Header */}
          <div className="bg-card rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-foreground">Header</span>
              </div>
              <button onClick={() => copyToClipboard(JSON.stringify(decoded.header, null, 2), "header")} className="p-1.5 rounded-lg bg-surface active:scale-95">
                {copiedField === "header" ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
              </button>
            </div>
            <pre className="bg-surface rounded-lg p-3 text-xs font-mono text-foreground overflow-x-auto">
              {JSON.stringify(decoded.header, null, 2)}
            </pre>
          </div>

          {/* Payload */}
          <div className="bg-card rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-accent" />
                <span className="text-sm font-semibold text-foreground">Payload</span>
              </div>
              <button onClick={() => copyToClipboard(JSON.stringify(decoded.payload, null, 2), "payload")} className="p-1.5 rounded-lg bg-surface active:scale-95">
                {copiedField === "payload" ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
              </button>
            </div>
            <pre className="bg-surface rounded-lg p-3 text-xs font-mono text-foreground overflow-x-auto">
              {JSON.stringify(decoded.payload, null, 2)}
            </pre>
            {/* Key claims */}
            <div className="mt-3 space-y-2">
              {decoded.payload.iss && <div className="flex justify-between text-xs"><span className="text-muted-foreground">Issuer</span><span className="font-medium text-foreground">{decoded.payload.iss}</span></div>}
              {decoded.payload.sub && <div className="flex justify-between text-xs"><span className="text-muted-foreground">Subject</span><span className="font-medium text-foreground">{decoded.payload.sub}</span></div>}
              {decoded.payload.iat && <div className="flex justify-between text-xs"><span className="text-muted-foreground">Issued At</span><span className="font-medium text-foreground">{formatTimestamp(decoded.payload.iat)}</span></div>}
              {decoded.payload.exp && <div className="flex justify-between text-xs"><span className="text-muted-foreground">Expires</span><span className="font-medium text-foreground">{formatTimestamp(decoded.payload.exp)}</span></div>}
            </div>
          </div>

          {/* Signature */}
          <div className="bg-card rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-foreground">Signature</span>
              <button onClick={() => copyToClipboard(decoded.signature, "sig")} className="p-1.5 rounded-lg bg-surface active:scale-95">
                {copiedField === "sig" ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
              </button>
            </div>
            <p className="bg-surface rounded-lg p-3 text-xs font-mono text-foreground break-all">{decoded.signature}</p>
          </div>
        </>
      )}
    </div>
  );
}
