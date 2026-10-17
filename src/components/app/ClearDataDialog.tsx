import { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle } from "lucide-react";
import { Preferences } from "@capacitor/preferences";
import { StickyCalendar } from "@/plugins/sticky-calendar";
import { toast } from "@/components/ui/use-toast";
import { haptic } from "@/lib/haptics";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Hard-reset dialog: clears Capacitor Preferences, localStorage,
 * sessionStorage, and Cache Storage, then reloads the app.
 */
export function ClearDataDialog({ open, onOpenChange }: Props) {
  const [clearing, setClearing] = useState(false);

  const handleClear = async () => {
    setClearing(true);
    haptic.heavy();

    try {
      // Stop native services that hold persistent state
      try { await StickyCalendar.stop(); } catch {}

      // Clear Capacitor Preferences (native key-value)
      try { await Preferences.clear(); } catch {}

      // Clear web storage
      try { localStorage.clear(); } catch {}
      try { sessionStorage.clear(); } catch {}

      // Clear Cache Storage (service worker caches)
      if ("caches" in window) {
        try {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        } catch {}
      }

      // Unregister service workers so a fresh build is fetched
      if ("serviceWorker" in navigator) {
        try {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        } catch {}
      }

      toast({ title: "App data cleared", description: "Restarting…", duration: 1500 });
      setTimeout(() => window.location.reload(), 800);
    } catch (err) {
      console.error("Clear data error:", err);
      toast({ title: "Failed to clear data", variant: "destructive" });
      setClearing(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !clearing && onOpenChange(o)}>
      <AlertDialogContent className="max-w-[340px] rounded-3xl border border-border/40 p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-destructive/15 via-destructive/5 to-transparent px-6 pt-6 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-destructive/15 flex items-center justify-center mb-3">
            <AlertTriangle className="w-6 h-6 text-destructive" strokeWidth={2.4} />
          </div>
          <AlertDialogHeader className="text-left space-y-1.5">
            <AlertDialogTitle className="text-[18px] font-extrabold tracking-[-0.02em] text-foreground">
              Clear All App Data?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] text-muted-foreground leading-relaxed">
              This will permanently remove all your settings, preferences, cached data, and sign you out.
              The app will restart fresh. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
        </div>

        <AlertDialogFooter className="flex-col gap-2 p-4 pt-2 sm:flex-col sm:space-x-0">
          <Button
            onClick={handleClear}
            disabled={clearing}
            variant="destructive"
            className="w-full h-11 rounded-xl font-bold text-[14px]"
          >
            <Trash2 className="w-4 h-4" />
            {clearing ? "Clearing…" : "Yes, Clear Everything"}
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            disabled={clearing}
            variant="ghost"
            className="w-full h-10 rounded-xl font-semibold text-[13px] text-muted-foreground"
          >
            Cancel
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
