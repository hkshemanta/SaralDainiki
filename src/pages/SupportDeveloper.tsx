import { useState, useEffect, forwardRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Heart, Coffee, ExternalLink, Lock, Download, X, QrCode } from "lucide-react";
import { Browser } from "@capacitor/browser";
import { haptic } from "@/lib/haptics";
import { useApp } from "@/contexts/AppContext";
import esewaLogo from "@/assets/esewa-logo.jpg";
import KhaltiLogo from "@/assets/khalti-logo.png";
import esewaQr from "@/assets/esewa-qr.png";

const supportOptions = [
  {
    id: "buymemomo",
    name: "Buy Me a Momo",
    description: "Support with a momo 🥟",
    url: "https://buymemomo.com/hemantaphuyal",
    bgColor: "bg-[#FF6B35]/10",
    textColor: "text-[#FF6B35]",
    enabled: true,
    hasQr: false,
  },
  {
    id: "buymeacoffee",
    name: "Buy Me a Coffee",
    description: "Support with a coffee ☕",
    url: "https://buymeacoffee.com/hemantaphuyal",
    bgColor: "bg-[#FFDD00]",
    textColor: "text-[#000000]",
    enabled: true,
    hasQr: false,
  },
  {
    id: "esewa",
    name: "eSewa",
    description: "Pay via eSewa wallet",
    //esewaId: "esewa@hemantaphuyal.com",
    url: "",
    bgColor: "bg-[#60BB46]/10",
    textColor: "text-[#60BB46]",
    enabled: false,
    hasQr: true,
  },
  {
    id: "khalti",
    name: "Khalti",
    description: "Pay via Khalti wallet",
    url: "",
    bgColor: "bg-[#5C2D91]/10",
    textColor: "text-[#5C2D91]",
    enabled: false,
    hasQr: false,
  },
];

const SupportDeveloper = forwardRef<HTMLDivElement>(function SupportDeveloper(_, ref) {
  const navigate = useNavigate();
  const { t } = useApp();
  const [showEsewaQr, setShowEsewaQr] = useState(false);

  useEffect(() => {
    if (showEsewaQr) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [showEsewaQr]);

  const handleSupport = async (option: (typeof supportOptions)[0]) => {
    if (!option.enabled) return;
    haptic.medium();
    if (option.id === "esewa") {
      setShowEsewaQr(true);
      return;
    }
    await Browser.open({ url: option.url });
  };

  const downloadQr = () => {
    haptic.light();
    const link = document.createElement("a");
    link.href = esewaQr;
    link.download = "esewa-qr-hemantaphuyal.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div ref={ref}>
      <div className="px-4 py-5 animate-page-enter pb-24">

        {/* Hero Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-primary/20 via-accent/10 to-primary/5 rounded-3xl p-6 mb-6 border border-primary/20">
          <div className="absolute top-3 right-3 opacity-10">
            <Heart className="w-24 h-24 text-primary" fill="currentColor" />
          </div>
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center mb-4">
              <Coffee className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2 tracking-tight">
              Help Keep This App Free
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Saral Dainiki is built with love and dedication. Your support helps cover server costs, 
              add new features, and keep the app ad-free. Every contribution matters! 🙏
            </p>
          </div>
        </div>

        {/* Support Options */}
        <div className="space-y-3">
          {supportOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => handleSupport(option)}
              disabled={!option.enabled}
              className={`w-full relative overflow-hidden rounded-2xl border transition-all duration-200 ${
                option.enabled
                  ? "border-border/40 bg-card shadow-sm active:scale-[0.98]"
                  : "border-border/20 bg-card/50 opacity-60 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-4 p-4">
                <div className={`w-14 h-14 rounded-xl ${option.bgColor} flex items-center justify-center shrink-0 overflow-hidden`}>
                  {option.id === "buymemomo" && (
                    <span className="text-2xl">🥟</span>
                  )}
                  {option.id === "buymeacoffee" && (
                    <img src="https://cdn.buymeacoffee.com/buttons/bmc-new-btn-logo.svg" alt={option.name} className="w-7 h-7" />
                  )}
                  {option.id === "esewa" && (
                    <img src={esewaLogo} alt="eSewa" className="w-full h-full object-cover rounded-xl" />
                  )}
                  {option.id === "khalti" && (
                    <img src={KhaltiLogo} alt="eSewa" className="w-full object-cover rounded-xl" />
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[15px] text-foreground">{option.name}</span>
                    {!option.enabled && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        <Lock className="w-2.5 h-2.5" /> Coming Soon
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                  {option.id === "esewa" && (
                    <p className="text-[11px] text-muted-foreground/70 mt-0.5 font-mono"></p>
                  )}
                </div>
                {option.enabled && (
                  option.hasQr 
                    ? <QrCode className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                    : <ExternalLink className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                )}
              </div>
              {option.enabled && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-r-full" />
              )}
            </button>
          ))}
        </div>

        {/* Thank you note */}
        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground/50">
            Made with <Heart className="w-3 h-3 inline text-destructive" fill="currentColor" /> by Heman Phuyal
          </p>
        </div>
      </div>

      {/* eSewa QR Modal - OUTSIDE scrollable container for proper fixed centering */}
      {showEsewaQr && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in"
          style={{ touchAction: 'none' }}
          onClick={() => setShowEsewaQr(false)}
          onTouchMove={(e) => e.preventDefault()}
        >
          <div 
            className="bg-card rounded-3xl p-5 mx-5 max-w-[340px] w-full border border-border shadow-2xl animate-scale-in space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#60BB46]/10">
                  <img src={esewaLogo} alt="eSewa" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base tracking-tight">eSewa Payment</h3>
                  <p className="text-xs text-muted-foreground">Scan QR to pay</p>
                </div>
              </div>
              <button 
                onClick={() => setShowEsewaQr(false)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center active:scale-95 transition-transform"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="bg-white rounded-2xl p-3 flex items-center justify-center">
              <img src={esewaQr} alt="eSewa QR Code" className="w-48 h-48 object-contain qr-image" />
            </div>

            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">eSewa ID</p>
              <button
                onClick={() => {
                  navigator.clipboard.writeText("hp@hemantaphuyal.com");
                  haptic.light();
                  const el = document.getElementById("esewa-copy-label");
                  if (el) { el.textContent = "Copied!"; setTimeout(() => { el.textContent = "Tap to copy"; }, 1500); }
                }}
                className="w-full font-mono text-sm font-bold text-foreground bg-muted rounded-xl px-4 py-2 select-all active:scale-[0.98] transition-transform"
              >
                hp@hemantaphuyal.com
              </button>
              <p id="esewa-copy-label" className="text-[10px] text-muted-foreground/50 mt-1">Tap to copy</p>
            </div>

            <button
              onClick={downloadQr}
              className="w-full py-3 rounded-xl bg-[#60BB46] text-white font-bold flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform text-sm"
            >
              <Download className="w-4 h-4" /> Download QR Code
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

export default SupportDeveloper;
