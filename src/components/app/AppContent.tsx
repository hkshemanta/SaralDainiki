import { useState, useRef, lazy, Suspense } from "react";
import { Routes, Route, HashRouter, Navigate } from "react-router-dom";
import { usePermissions } from "@/contexts/PermissionsContext";
import { AppShell } from "@/components/layout/AppShell";
import { SplashScreen } from "@/components/SplashScreen";
import { Onboarding } from "@/components/Onboarding";
import { BackButtonHandler } from "./BackButtonHandler";
import { haptic } from "@/lib/haptics";

// Lazy-loaded pages for code splitting
const Index = lazy(() => import("@/pages/Index"));
const Tools = lazy(() => import("@/pages/Tools"));
const More = lazy(() => import("@/pages/More"));
const CalendarPage = lazy(() => import("@/pages/CalendarPage"));
const Election = lazy(() => import("@/pages/Election"));
const About = lazy(() => import("@/pages/About"));
const Contact = lazy(() => import("@/pages/Contact"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Feedback = lazy(() => import("@/pages/Feedback"));
const Notifications = lazy(() => import("@/pages/Notifications"));
const ToolPage = lazy(() => import("@/pages/ToolPage"));
const SupportDeveloper = lazy(() => import("@/pages/SupportDeveloper"));
const CalendarAdmin = lazy(() => import("@/pages/CalendarAdmin"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Currency = lazy(() => import("@/pages/Currency"));
const Gold = lazy(() => import("@/pages/Gold"));
const Fuel = lazy(() => import("@/pages/Fuel"));
const Kundali = lazy(() => import("@/pages/Kundali"));
const Rashifal = lazy(() => import("@/pages/Rashifal"));
const RadioPage = lazy(() => import("@/pages/Radio"));


function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex gap-1.5">
        <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
        <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
        <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
}

export function AppContent({ user, handleLogin }: { user: any; handleLogin: () => void }) {
  const { showPermissionDialog } = usePermissions();

  const [currentStep, setCurrentStep] = useState<"onboarding" | "main">(() => {
    return localStorage.getItem("onboarding_done") === "true" ? "main" : "onboarding";
  });

  const [isMainReady, setIsMainReady] = useState(false);
  const [isSplashDone, setIsSplashDone] = useState(() => !!sessionStorage.getItem("splashShown"));

  const handleFinishOnboarding = () => {
    localStorage.setItem("onboarding_done", "true");
    haptic.light();
    setCurrentStep("main");
  };

  const handleSplashComplete = () => {
    sessionStorage.setItem("splashShown", "true");
    setIsSplashDone(true);
  };

  if (currentStep === "onboarding") {
    return <Onboarding onFinish={handleFinishOnboarding} />;
  }

  return (
    <>
      {!isSplashDone && (
        <SplashScreen onComplete={handleSplashComplete} isReady={isMainReady} />
      )}

      <HashRouter>
        <BackButtonHandler isOverlayVisible={!isSplashDone} />
        <AppShell user={user}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Index user={user} onReady={() => setIsMainReady(true)} />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/more" element={<More user={user} onLogin={handleLogin} />} />
              <Route path="/about" element={<About />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/nepalelection" element={<Election />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/support" element={<SupportDeveloper />} />
              <Route path="/calendar-admin" element={<CalendarAdmin />} />
              <Route path="/currency" element={<Currency />} />
              <Route path="/gold" element={<Gold />} />
              <Route path="/fuel" element={<Fuel />} />
              <Route path="/kundali" element={<Kundali />} />
              <Route path="/rashifal" element={<Rashifal />} />
              <Route path="/radio" element={<RadioPage />} />
              <Route path="/tool/currency-converter" element={<Navigate to="/currency" replace />} />

              <Route path="/tool/:id" element={<ToolPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AppShell>
      </HashRouter>
    </>
  );
}
