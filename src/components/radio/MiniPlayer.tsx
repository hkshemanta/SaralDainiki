import { useNavigate } from "react-router-dom";
import { Play, Pause, X, SkipForward, Loader2, Radio as RadioIcon } from "lucide-react";
import { useRadio, radioLogo } from "@/contexts/RadioContext";

export function MiniPlayer() {
  const { current, status, toggle, stop, next } = useRadio();
  const navigate = useNavigate();

  if (!current) return null;

  const isPlaying = status === "playing";
  const isLoading = status === "loading";

  return (
    <div className="fixed bottom-[58px] left-0 right-0 z-40 px-2 pb-1.5 pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto">
        <div className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-background to-background px-3 py-2 shadow-card backdrop-blur-md">
          <button
            onClick={() => navigate("/radio")}
            className="flex items-center gap-3 flex-1 min-w-0 text-left active:scale-[0.98] transition-transform"
          >
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-muted shrink-0 flex items-center justify-center">
              <img
                src={radioLogo(current.id)}
                alt={current.name}
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-bold text-foreground truncate tracking-[-0.01em]">
                {current.name}
              </p>
              <p className="text-[10px] text-muted-foreground truncate flex items-center gap-1">
                <RadioIcon className="w-3 h-3 text-primary" />
                {status === "error"
                  ? "Stream unavailable"
                  : isLoading
                    ? "Buffering…"
                    : current.frequency
                      ? `${current.frequency} MHz · Live`
                      : "Live"}
              </p>
            </div>
          </button>

          <button
            onClick={toggle}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 active:scale-90 transition-transform"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
          <button
            onClick={next}
            aria-label="Next station"
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground shrink-0 active:scale-90"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            onClick={stop}
            aria-label="Close player"
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground shrink-0 active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
