import { useEffect, useState, useCallback } from "react";
import { useApp } from "@/contexts/AppContext";
import { bsToAd } from "@/lib/bs-date-utils";
import { Vote } from "lucide-react";

export default function NepalElection() {
  const { language } = useApp();
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  const calc = useCallback(() => {
    const ad = bsToAd(2082, 11, 21);
    if (!ad) return null;
    const today = new Date();
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const e = new Date(ad.getFullYear(), ad.getMonth(), ad.getDate());
    const diff = Math.ceil((e.getTime() - t.getTime()) / 86400000);
    return diff >= 0 ? diff : null;
  }, []);

  useEffect(() => {
    setDaysLeft(calc());
    const now = new Date();
    const ms = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
    const timeout = setTimeout(() => setDaysLeft(calc()), ms);
    return () => clearTimeout(timeout);
  }, [calc]);

  const electionAd = bsToAd(2082, 11, 21);
  const dateStr = electionAd
    ? electionAd.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "";

  return (
    <div className="h-full flex items-center justify-center px-6 overflow-hidden fixed inset-0 pt-navbar pb-bottom-nav bg-background">
      <div className="flex flex-col items-center text-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
          <Vote className="w-9 h-9 text-sky-400" strokeWidth={1.8} />
        </div>

        {daysLeft !== null ? (
          <>
            <div>
              <p className="text-6xl font-black text-foreground tracking-tight">{daysLeft}</p>
              <p className="text-lg font-semibold text-muted-foreground mt-1">
                {daysLeft === 0
                  ? (language === "np" ? "निर्वाचन आज!" : "Election is Today!")
                  : (language === "np" ? "दिन बाँकी" : "Days Left")}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-sm text-muted-foreground">
                {language === "np" ? "फागुन २१, २०८२" : "Falgun 21, 2082"}
              </p>
              <p className="text-xs text-muted-foreground/60">{dateStr}</p>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {language === "np" ? "निर्वाचन मिति उपलब्ध छैन" : "Election date unavailable"}
          </p>
        )}
      </div>
    </div>
  );
}
