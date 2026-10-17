import { useEffect, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Download, Clock } from "lucide-react";
import { haptic } from "@/lib/haptics";

/**
 * Listens for new service-worker versions and shows a friendly
 * "Update Now / Later" dialog when the user opens the app.
 */
export function UpdatePrompt() {
  const [open, setOpen] = useState(false);
  const [updateFn, setUpdateFn] = useState<((reload?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    const updateSW = registerSW({
      onNeedRefresh() {
        // Defer the prompt slightly so it doesn't collide with splash screen
        setTimeout(() => {
          haptic.medium();
          setUpdateFn(() => updateSW);
          setOpen(true);
        }, 1200);
      },
      onOfflineReady() {
        // App ready for offline use — no UI needed
      },
    });
  }, []);

  const handleUpdateNow = async () => {
    haptic.success();
    setOpen(false);
    if (updateFn) {
      await updateFn(true);
    }
  };

  const handleLater = () => {
    haptic.light();
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="max-w-[340px] rounded-3xl border border-border/40 p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-primary/15 via-primary/5 to-transparent px-6 pt-6 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center mb-3 shadow-md">
            <Download className="w-6 h-6 text-primary" strokeWidth={2.4} />
          </div>
          <AlertDialogHeader className="text-left space-y-1.5">
            <AlertDialogTitle className="text-[18px] font-extrabold tracking-[-0.02em] text-foreground">
              Update Available
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] text-muted-foreground leading-relaxed">
              A new version of Saral Dainiki is ready. Update now for the latest features and fixes.
            </AlertDialogDescription>
          </AlertDialogHeader>
        </div>

        <AlertDialogFooter className="flex-col gap-2 p-4 pt-2 sm:flex-col sm:space-x-0">
          <Button
            onClick={handleUpdateNow}
            className="w-full h-11 rounded-xl font-bold text-[14px]"
          >
            <Download className="w-4 h-4" />
            Update Now
          </Button>
          <Button
            onClick={handleLater}
            variant="ghost"
            className="w-full h-10 rounded-xl font-semibold text-[13px] text-muted-foreground"
          >
            <Clock className="w-3.5 h-3.5" />
            Update Later
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
