import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Sparkles,
  Globe,
  Sun,
  Moon,
  Monitor,
  Bell,
  BellOff,
  Check,
  Camera,
  FolderOpen,
  ShieldCheck,
  X,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { usePermissions } from "@/contexts/PermissionsContext";
import { cn } from "@/lib/utils";
import "flag-icons/css/flag-icons.min.css";
import { Preferences } from "@capacitor/preferences";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Device } from "@capacitor/device";
import { StickyCalendar } from "@/plugins/sticky-calendar";
import { requestAndRegisterPush } from "@/lib/push";
import { haptic } from "@/lib/haptics";
import { startStickyCalendarNotification, STICKY_PREF_KEY } from "@/lib/sticky-calendar-sync";
import logo from "@/assets/logo.svg";

const TOTAL_STEPS = 5;

/* ── Onboarding translations ── */
const ob: Record<string, { en: string; np: string }> = {
  welcome: { en: "Welcome to Saral Dainiki", np: "सरल दैनिकीमा स्वागत छ" },
  welcomeSub: { en: "One App for Everyday Life — security, networking, calendar and daily-life tools in one app.", np: "तपाईंको दैनिक आवश्यकतालाई जोड्दै — सुरक्षा, नेटवर्किङ, पात्रो र दैनिक जीवनका उपकरणहरू एकै ठाउँमा।" },
  getStarted: { en: "Get Started", np: "सुरु गर्नुहोस्" },
  continue: { en: "Continue", np: "जारी राख्नुहोस्" },
  skip: { en: "Skip", np: "छोड्नुहोस्" },
  stepOf: { en: "Step", np: "चरण" },
  of: { en: "of", np: "मा" },
  chooseLang: { en: "Choose Language", np: "भाषा छान्नुहोस्" },
  chooseLangSub: { en: "Select your preferred language.", np: "आफ्नो मनपर्ने भाषा छान्नुहोस्।" },
  pickTheme: { en: "Pick Your Theme", np: "थीम छान्नुहोस्" },
  pickThemeSub: { en: "Choose how the app looks.", np: "एप कस्तो देखिन्छ छान्नुहोस्।" },
  system: { en: "System", np: "प्रणाली" },
  followDevice: { en: "Follow device", np: "उपकरण अनुसार" },
  light: { en: "Light", np: "उज्यालो" },
  alwaysLight: { en: "Always light", np: "सधैं उज्यालो" },
  dark: { en: "Dark", np: "अँध्यारो" },
  alwaysDark: { en: "Always dark", np: "सधैं अँध्यारो" },
  stickyCalendar: { en: "Sticky Calendar", np: "स्टिकी पात्रो" },
  stickySub: { en: "Show today's Nepali date in your status bar.", np: "स्टेटस बारमा आजको नेपाली मिति देखाउनुहोस्।" },
  enable: { en: "Enable", np: "सक्रिय गर्नुहोस्" },
  enableSub: { en: "Always show BS date in status bar", np: "स्टेटस बारमा सधैं बि.सं. मिति देखाउनुहोस्" },
  notNow: { en: "Not Now", np: "अहिले होइन" },
  notNowSub: { en: "Enable later in Settings", np: "पछि सेटिङमा सक्रिय गर्नुहोस्" },
  appPermissions: { en: "App Permissions", np: "एप अनुमतिहरू" },
  appPermSub: { en: "Grant access for the best experience.", np: "उत्तम अनुभवको लागि पहुँच दिनुहोस्।" },
  allow: { en: "Allow", np: "अनुमति दिनुहोस्" },
  notifications: { en: "Notifications", np: "सूचनाहरू" },
  notifDesc: { en: "Get updates & alerts", np: "अपडेट र अलर्ट पाउनुहोस्" },
  camera: { en: "Camera", np: "क्यामेरा" },
  cameraDesc: { en: "QR code scanning", np: "QR कोड स्क्यान" },
  storage: { en: "Storage", np: "भण्डारण" },
  storageDesc: { en: "File uploads & exports", np: "फाइल अपलोड र निर्यात" },
  startUsing: { en: "Start Using Saral Dainiki", np: "सरल दैनिकी प्रयोग गर्नुहोस्" },
  completePerm: { en: "Complete permissions above", np: "माथिका अनुमतिहरू पूरा गर्नुहोस्" },
  skipAll: { en: "Skip All Permissions", np: "सबै अनुमतिहरू छोड्नुहोस्" },
};

/* ── Progress Bar ── */
function ProgressBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1 rounded-full",
            i + 1 === current
              ? "w-8 bg-primary"
              : i + 1 < current
              ? "w-3 bg-primary/40"
              : "w-3 bg-border"
          )}
        />
      ))}
    </div>
  );
}

/* ── Selection Card ── */
function SelectionCard({
  selected,
  onClick,
  icon,
  title,
  subtitle,
  flagClass,
}: {
  selected: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  title: string;
  subtitle: string;
  flagClass?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-2 active:scale-[0.97]",
        selected
          ? "border-primary bg-primary/8"
          : "border-border/40 bg-card hover:border-border/60"
      )}
    >
      {flagClass ? (
        <span className={cn("fi rounded-md shrink-0", flagClass)} style={{ width: 28, height: 20 }} />
      ) : (
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ",
            selected ? "bg-primary/15" : "bg-muted"
          )}
        >
          {icon}
        </div>
      )}
      <div className="flex flex-col items-start min-w-0">
        <span className="text-sm font-bold text-foreground">{title}</span>
        <span className="text-xs text-muted-foreground truncate">{subtitle}</span>
      </div>
      {selected && (
        <div className="ml-auto w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
          <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
        </div>
      )}
    </button>
  );
}


/* ── Permission Card ── */
function PermissionCard({
  icon: Icon,
  title,
  description,
  status,
  isActive,
  onAllow,
  onSkip,
  allowLabel = "Allow",
  skipLabel = "Skip",
}: {
  icon: any;
  title: string;
  description: string;
  status: "pending" | "granted" | "denied";
  isActive: boolean;
  onAllow: () => void;
  onSkip: () => void;
  allowLabel?: string;
  skipLabel?: string;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-2xl border-2 p-5 ",
        isActive
          ? "border-primary/40 bg-primary/5"
          : status === "granted"
          ? "border-primary/20 bg-primary/5"
          : status === "denied"
          ? "border-border/30 bg-muted/30 opacity-60"
          : "border-border/20 bg-card opacity-40"
      )}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
            status === "granted"
              ? "bg-primary/15"
              : isActive
              ? "bg-primary/15"
              : "bg-muted"
          )}
        >
          {status === "granted" ? (
            <Check className="w-5 h-5 text-primary" />
          ) : status === "denied" ? (
            <X className="w-5 h-5 text-muted-foreground" />
          ) : (
            <Icon
              className={cn(
                "w-5 h-5",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
              strokeWidth={1.75}
            />
          )}
        </div>
        <div className="flex flex-col items-start min-w-0">
          <span className="text-sm font-bold text-foreground">{title}</span>
          <span className="text-xs text-muted-foreground">{description}</span>
        </div>
      </div>
      {isActive && status === "pending" && (
        <div className="flex gap-2 mt-3">
          <Button
            size="sm"
            onClick={onAllow}
            className="flex-1 h-10 rounded-xl text-xs font-bold"
          >
            {allowLabel}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onSkip}
            className="h-10 rounded-xl text-xs font-bold text-muted-foreground"
          >
            {skipLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════
   MAIN ONBOARDING COMPONENT
   ════════════════════════════════════════════════ */
export function Onboarding({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(1);
  const { theme, setTheme, language, setLanguage } = useApp();
  const L = (key: string) => ob[key]?.[language] || key;
  const {
    requestCameraPermission,
    requestStoragePermission,
    completeFirstTimeSetup,
  } = usePermissions();
  const [stickyEnabled, setStickyEnabled] = useState(false);
  const [stickyLoading, setStickyLoading] = useState(false);

  // Permission state for step 5
  const [permStep, setPermStep] = useState(0);
  const [permStatuses, setPermStatuses] = useState({
    notifications: "pending" as "pending" | "granted" | "denied",
    camera: "pending" as "pending" | "granted" | "denied",
    storage: "pending" as "pending" | "granted" | "denied",
  });

  const goNext = () => {
    haptic.light();
    setStep((s) => s + 1);
  };

  const handleStickyToggle = async (enabled: boolean) => {
    setStickyLoading(true);
    setStickyEnabled(enabled);

    try {
      const info = await Device.getInfo();
      if (info.platform !== "android") {
        setStickyEnabled(false);
        await Preferences.set({ key: STICKY_PREF_KEY, value: "false" });
        setStickyLoading(false);
        return;
      }

      if (enabled) {
        const currentPerm = await LocalNotifications.checkPermissions();
        const permission = currentPerm.display === "granted"
          ? currentPerm
          : await LocalNotifications.requestPermissions();

        if (permission.display !== "granted") {
          setStickyEnabled(false);
          await Preferences.set({ key: STICKY_PREF_KEY, value: "false" });
          return;
        }

        await startStickyCalendarNotification();

        await Preferences.set({ key: STICKY_PREF_KEY, value: "true" });
      } else {
        await StickyCalendar.stop().catch(() => {});
        await Preferences.set({ key: STICKY_PREF_KEY, value: "false" });
      }
    } catch {
      setStickyEnabled(false);
      await Preferences.set({ key: STICKY_PREF_KEY, value: "false" });
    } finally {
      setStickyLoading(false);
    }
  };

  const permissionsConfig = [
    {
      id: "notifications" as const,
      icon: Bell,
      title: L("notifications"),
      description: L("notifDesc"),
      request: requestAndRegisterPush,
    },
    {
      id: "camera" as const,
      icon: Camera,
      title: L("camera"),
      description: L("cameraDesc"),
      request: requestCameraPermission,
    },
    {
      id: "storage" as const,
      icon: FolderOpen,
      title: L("storage"),
      description: L("storageDesc"),
      request: requestStoragePermission,
    },
  ];

  const handlePermAllow = async () => {
    const perm = permissionsConfig[permStep];
    haptic.medium();
    const granted = await perm.request();
    setPermStatuses((prev) => ({
      ...prev,
      [perm.id]: granted ? "granted" : "denied",
    }));
    if (granted) haptic.success();
    setTimeout(() => {
      if (permStep < permissionsConfig.length - 1) {
        setPermStep(permStep + 1);
      }
    }, 300);
  };

  const handlePermSkip = () => {
    haptic.light();
    const perm = permissionsConfig[permStep];
    setPermStatuses((prev) => ({ ...prev, [perm.id]: "denied" }));
    if (permStep < permissionsConfig.length - 1) {
      setPermStep(permStep + 1);
    }
  };

  const allPermsDone =
    permStatuses.notifications !== "pending" &&
    permStatuses.camera !== "pending" &&
    permStatuses.storage !== "pending";

  const handleFinish = () => {
    haptic.notification();
    completeFirstTimeSetup();
    onFinish();
  };

  const themeOptions = [
    { value: "system" as const, icon: Monitor, label: L("system"), sub: L("followDevice") },
    { value: "light" as const, icon: Sun, label: L("light"), sub: L("alwaysLight") },
    { value: "dark" as const, icon: Moon, label: L("dark"), sub: L("alwaysDark") },
  ];

  const languageOptions = [
    { value: "en" as const, flag: "fi-gb", label: "English", native: "English" },
    { value: "np" as const, flag: "fi-np", label: "Nepali", native: "नेपाली" },
  ];

  const stepLabel =
    step === 1
      ? null
      : `${L("stepOf")} ${step - 1} ${L("of")} ${TOTAL_STEPS - 1}`;

  return (
    <div className="fixed inset-0 z-[200] bg-background flex flex-col items-center justify-between px-6 py-14 pt-safe-top pb-safe-bottom">
      {/* ── Header: Logo + Progress ── */}
      <div className="flex flex-col items-center pt-4 gap-5">
        <div className="w-24 h-24 rounded-xl flex items-center justify-center overflow-hidden">
          <img src={logo} alt="Saral Dainiki"className="w-full h-full object-contain" />
        </div>
        <ProgressBar current={step} />
      </div>

      {/* ── Content ── */}
      <div className="w-full max-w-sm flex flex-col items-center text-center flex-1 justify-center overflow-y-auto py-4">
        {/* Step 1: Welcome */}
        {step === 1 && (
          <div className="w-full flex flex-col items-center">
            <div className="w-24 h-24 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/15 mb-8">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-black tracking-tight text-foreground mb-3">
              {L("welcome")}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed px-4">
              {L("welcomeSub")}
            </p>
          </div>
        )}

        {/* Step 2: Language */}
        {step === 2 && (
          <div className="w-full flex flex-col items-center">
            <div className="w-16 h-16 bg-card rounded-[1.5rem] flex items-center justify-center border border-border/40   mb-6">
              <Globe className="w-8 h-8 text-primary" strokeWidth={1.5} />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary mb-2">
              {stepLabel}
            </span>
            <h2 className="text-2xl font-black tracking-tight text-foreground mb-1.5">
              {L("chooseLang")}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {L("chooseLangSub")}
            </p>
            <div className="w-full flex flex-col gap-3">
              {languageOptions.map((opt) => (
                <SelectionCard
                  key={opt.value}
                  selected={language === opt.value}
                  onClick={() => setLanguage(opt.value)}
                  flagClass={opt.flag}
                  title={opt.label}
                  subtitle={opt.native}
                />
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Theme */}
        {step === 3 && (
          <div className="w-full flex flex-col items-center">
            <div className="w-16 h-16 bg-card rounded-[1.5rem] flex items-center justify-center mb-6">
              <Sun className="w-8 h-8 text-primary" strokeWidth={1.5} />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary mb-2">
              {stepLabel}
            </span>
            <h2 className="text-2xl font-black tracking-tight text-foreground mb-1.5">
              {L("pickTheme")}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {L("pickThemeSub")}
            </p>
            <div className="w-full flex flex-col gap-3">
              {themeOptions.map((opt) => (
                <SelectionCard
                  key={opt.value}
                  selected={theme === opt.value}
                  onClick={() => setTheme(opt.value)}
                  icon={
                    <opt.icon
                      className={cn(
                        "w-5 h-5",
                        theme === opt.value
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                      strokeWidth={1.75}
                    />
                  }
                  title={opt.label}
                  subtitle={opt.sub}
                />
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Sticky Calendar */}
        {step === 4 && (
          <div className="w-full flex flex-col items-center">
            <div className="w-16 h-16 bg-card rounded-[1.5rem] flex items-center justify-center mb-6">
              <Bell className="w-8 h-8 text-primary" strokeWidth={1.5} />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary mb-2">
              {stepLabel}
            </span>
            <h2 className="text-2xl font-black tracking-tight text-foreground mb-1.5">
              {L("stickyCalendar")}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {L("stickySub")}
            </p>
            <div className="w-full flex flex-col gap-3">
              <SelectionCard
                selected={stickyEnabled}
                onClick={() => !stickyLoading && handleStickyToggle(true)}
                icon={
                  <Bell
                    className={cn("w-5 h-5", stickyEnabled ? "text-primary" : "text-muted-foreground")}
                    strokeWidth={1.75}
                  />
                }
                title={L("enable")}
                subtitle={L("enableSub")}
              />
              <SelectionCard
                selected={!stickyEnabled}
                onClick={() => !stickyLoading && handleStickyToggle(false)}
                icon={
                  <BellOff
                    className={cn("w-5 h-5", !stickyEnabled ? "text-primary" : "text-muted-foreground")}
                    strokeWidth={1.75}
                  />
                }
                title={L("notNow")}
                subtitle={L("notNowSub")}
              />
            </div>
          </div>
        )}

        {/* Step 5: Permissions */}
        {step === 5 && (
          <div className="w-full flex flex-col items-center">
            <div className="w-16 h-16 bg-card rounded-[1.5rem] flex items-center justify-center mb-6 relative">
              <ShieldCheck className="w-8 h-8 text-primary" strokeWidth={1.5} />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary mb-2">
              {stepLabel}
            </span>
            <h2 className="text-2xl font-black tracking-tight text-foreground mb-1.5">
              {L("appPermissions")}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {L("appPermSub")}
            </p>
            <div className="w-full flex flex-col gap-3">
              {permissionsConfig.map((perm, i) => (
                <PermissionCard
                  key={perm.id}
                  icon={perm.icon}
                  title={perm.title}
                  description={perm.description}
                  status={permStatuses[perm.id]}
                  isActive={permStep === i}
                  onAllow={handlePermAllow}
                  onSkip={handlePermSkip}
                  allowLabel={L("allow")}
                  skipLabel={L("skip")}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom CTA ── */}
      <div className="w-full max-w-sm pt-2 pb-[calc(env(safe-area-inset-bottom)+12px)]">
        {step < TOTAL_STEPS ? (
          <>
            <Button
              className="w-full h-14 rounded-2xl font-bold text-base active:scale-[0.97]  flex items-center justify-center gap-2"
              onClick={goNext}
            >
              {step === 1 ? L("getStarted") : L("continue")}
              <ChevronRight className="w-4 h-4" />
            </Button>
            {step > 1 && (
              <button
                onClick={goNext}
                className="w-full text-center text-xs text-muted-foreground mt-3 active:opacity-60  py-2"
              >
                {L("skip")}
              </button>
            )}
          </>
        ) : (
          <>
            <Button
              className="w-full h-14 rounded-2xl font-bold text-base -lg  active:scale-[0.97] "
              onClick={handleFinish}
              disabled={stickyLoading || (!allPermsDone && step === 5)}
            >
              {allPermsDone
                ? L("startUsing")
                : L("completePerm")}
            </Button>
            {!allPermsDone && (
              <button
                onClick={() => {
                  haptic.heavy();
                  completeFirstTimeSetup();
                  onFinish();
                }}
                className="w-full text-center text-[10px] uppercase tracking-[0.15em] font-bold text-muted-foreground/40 mt-4 active:opacity-60  py-2 hover:text-primary"
              >
                {L("skipAll")}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
