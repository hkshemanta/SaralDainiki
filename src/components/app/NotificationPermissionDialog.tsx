import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { BellRing, Settings } from "lucide-react";
import { haptic } from "@/lib/haptics";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenSettings: () => void;
}

/**
 * Shown when the user tries to enable Sticky Calendar but
 * notification permission is permanently denied — guides them
 * to enable it from system Settings instead of silently failing.
 */
export function NotificationPermissionDialog({ open, onOpenChange, onOpenSettings }: Props) {
  const handleSettings = () => {
    haptic.medium();
    onOpenSettings();
    onOpenChange(false);
  };

  const handleCancel = () => {
    haptic.light();
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-[340px] rounded-3xl border border-border/40 p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-transparent px-6 pt-6 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 flex items-center justify-center mb-3">
            <BellRing className="w-6 h-6 text-amber-600 dark:text-amber-400" strokeWidth={2.4} />
          </div>
          <AlertDialogHeader className="text-left space-y-1.5">
            <AlertDialogTitle className="text-[18px] font-extrabold tracking-[-0.02em] text-foreground">
              Notifications Disabled
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] text-muted-foreground leading-relaxed">
              Sticky Calendar needs notification permission to show today's BS date in your status bar.
              Please enable notifications in your device Settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
        </div>

        <AlertDialogFooter className="flex-col gap-2 p-4 pt-2 sm:flex-col sm:space-x-0">
          <Button onClick={handleSettings} className="w-full h-11 rounded-xl font-bold text-[14px]">
            <Settings className="w-4 h-4" />
            Open Settings
          </Button>
          <Button
            onClick={handleCancel}
            variant="ghost"
            className="w-full h-10 rounded-xl font-semibold text-[13px] text-muted-foreground"
          >
            Not Now
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
