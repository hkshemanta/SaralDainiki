import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppProvider } from "@/contexts/AppContext";
import { PermissionsProvider } from "@/contexts/PermissionsContext";
import { RadioProvider } from "@/contexts/RadioContext";

import { AppContent } from "@/components/app/AppContent";
import { initPush } from "@/lib/push";
import { App as CapacitorApp } from "@capacitor/app";
import { SplashScreen as NativeSplash } from "@capacitor/splash-screen";
import { toast } from "@/components/ui/use-toast";
import { haptic } from "@/lib/haptics";
import { FirebaseAuthentication } from "@capacitor-firebase/authentication";
import { refreshStickyCalendarIfEnabled } from "@/lib/sticky-calendar-sync";

const queryClient = new QueryClient();

const App = () => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const handleDeepLink = (url: string) => {
      if (url.includes('saraldainiki://calendar') || url.includes('/calendar')) {
        haptic.medium();
        window.location.hash = "#/calendar";
      }
    };

    const prepareApp = async () => {
      try {
        const { user: currentUser } = await FirebaseAuthentication.getCurrentUser().catch(() => ({ user: null }));
        if (currentUser) setUser(currentUser);
        await initPush().catch(() => {});
        await refreshStickyCalendarIfEnabled().catch(() => {});

        const launchUrl = await CapacitorApp.getLaunchUrl().catch(() => null);
        if (launchUrl?.url) handleDeepLink(launchUrl.url);

        CapacitorApp.addListener('appUrlOpen', (data: any) => {
          if (data.url) handleDeepLink(data.url);
        });

        setTimeout(async () => {
          await NativeSplash.hide({ fadeOutDuration: 400 }).catch(() => {});
        }, 600);
      } catch (e) {
        console.warn("App init error (expected in web preview):", e);
        try { await NativeSplash.hide(); } catch (_) {}
      }
    };

    prepareApp();

    let authListener: any = null;
    try {
      authListener = FirebaseAuthentication.addListener("authStateChange", (result) => {
        setUser(result.user);
        if (result.user) haptic.success();
      });
    } catch (e) {
      console.warn("Firebase auth listener not available in web preview");
    }

    return () => {
      if (authListener) authListener.then?.(l => l?.remove());
    };
  }, []);

  const handleLogin = async () => {
    try {
      haptic.medium();
      await FirebaseAuthentication.signInWithGoogle();
    } catch (error) {
      haptic.error();
      toast({ title: "Login Failed", variant: "destructive" });
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <PermissionsProvider>
            <RadioProvider>
              <Toaster />
              <Sonner />
              <AppContent user={user} handleLogin={handleLogin} />
            </RadioProvider>
          </PermissionsProvider>

        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
