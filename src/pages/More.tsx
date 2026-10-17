import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { 
  Sun, Moon, Monitor, Globe, Info, Shield, 
  MessageCircle, ChevronRight, LogIn, LogOut, 
  Star, Share2, RefreshCw, Trash2, Mail, MessageSquarePlus, Heart 
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { FirebaseAuthentication } from "@capacitor-firebase/authentication";
import { toast } from "@/components/ui/use-toast";
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import { Device } from '@capacitor/device';
import { Preferences } from '@capacitor/preferences';
import { StickyCalendar } from "@/plugins/sticky-calendar";
import { LocalNotifications } from "@capacitor/local-notifications";
import { startStickyCalendarNotification, STICKY_PREF_KEY } from "@/lib/sticky-calendar-sync";

// Flag Icons CSS
import "flag-icons/css/flag-icons.min.css";

export default function More({ user, onLogin }: { user: { displayName?: string; email?: string; photoUrl?: string } | null; onLogin: () => void }) {
  const navigate = useNavigate();
  const { theme, setTheme, language, setLanguage, t } = useApp();

  const APP_ID = "com.saraldainiki"; 

  const [stickyEnabled, setStickyEnabled] = useState(false);
  const [stickyLoading, setStickyLoading] = useState(false);

  useEffect(() => {
    const loadSticky = async () => {
      const { value } = await Preferences.get({ key: STICKY_PREF_KEY });
      setStickyEnabled(value === "true");
    };
    loadSticky();
  }, []);

  const handleLogout = async () => {
    try {
      await FirebaseAuthentication.signOut();
      toast({ title: "Signed out successfully" });
    } catch (error) {
      toast({ title: "Logout failed", variant: "destructive" });
    }
  };

  const handleCheckUpdates = async () => {
    await Browser.open({ url: `https://play.google.com/store/apps/details?id=${APP_ID}` });
  };

  const handleRateUs = async () => {
    const info = await Device.getInfo();
    const playStoreUrl = `https://play.google.com/store/apps/details?id=${APP_ID}`;
    const marketUrl = `market://details?id=${APP_ID}`;
    try {
      if (info.platform === 'android') {
        await Browser.open({ url: marketUrl }).catch(async () => {
          await Browser.open({ url: playStoreUrl });
        });
      } else {
        await Browser.open({ url: playStoreUrl });
      }
    } catch {
      await Browser.open({ url: playStoreUrl });
    }
  };

  const handleShareApp = async () => {
    try {
      await Share.share({
        title: 'Saral Dainiki',
        text: 'Saral Dainiki — One App for Everyday Life. A premium toolkit for security, networking and daily life.',
        url: `https://play.google.com/store/apps/details?id=${APP_ID}`,
        dialogTitle: 'Share Saral Dainiki',
      });
    } catch (error) {
      console.error("Error sharing", error);
    }
  };

  const handleEmailSupport = async () => {
    const info = await Device.getInfo();
    const battery = await Device.getBatteryInfo();
    const email = "support@hemantaphuyal.com.np";
    const subject = encodeURIComponent("Support Request: Saral Dainiki");
    const body = encodeURIComponent(
      `Hi Support Team,\n\n[Describe your issue here]\n\n` + 
      `--- Device Info ---\n` +
      `Model: ${info.model}\n` +
      `OS: ${info.operatingSystem} ${info.osVersion}\n` +
      `Battery: ${Math.round((battery.batteryLevel || 0) * 100)}%\n` +
      `Version: 1.0.0`
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };

  const handleClearCache = async () => {
    const confirmClear = window.confirm("Reset all settings, theme, and language preferences?");
    if (confirmClear) {
      await Preferences.clear();
      toast({ title: "Cache cleared. Restarting..." });
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const handleStickyToggle = async () => {
    if (stickyLoading) return;

    const previousState = stickyEnabled;
    const newState = !stickyEnabled;

    setStickyEnabled(newState);
    setStickyLoading(true);

    try {
      const info = await Device.getInfo();
      if (info.platform !== "android") {
        setStickyEnabled(false);
        await Preferences.set({ key: STICKY_PREF_KEY, value: "false" });
        toast({ title: "Sticky Notification only works on Android device", variant: "destructive", duration: 1800 });
        return;
      }

      if (newState) {
        const currentPerm = await LocalNotifications.checkPermissions();
        const permission = currentPerm.display === "granted"
          ? currentPerm
          : await LocalNotifications.requestPermissions();

        if (permission.display !== "granted") {
          setStickyEnabled(false);
          await Preferences.set({ key: STICKY_PREF_KEY, value: "false" });
          toast({ title: "Notification permission denied", variant: "destructive", duration: 1800 });
          return;
        }

        await startStickyCalendarNotification();

        await Preferences.set({ key: STICKY_PREF_KEY, value: "true" });
        toast({ title: "Sticky Calendar Enabled", duration: 1600 });
      } else {
        await StickyCalendar.stop().catch(() => {});
        await Preferences.set({ key: STICKY_PREF_KEY, value: "false" });
        toast({ title: "Sticky Calendar Disabled", duration: 1600 });
      }
    } catch (err) {
      console.error("Sticky toggle error:", err);
      setStickyEnabled(previousState);
      await Preferences.set({ key: STICKY_PREF_KEY, value: previousState ? "true" : "false" });
      toast({ title: "Failed to update Sticky Calendar", variant: "destructive", duration: 1800 });
    } finally {
      setStickyLoading(false);
    }
  };

  const themeOptions = [
    { value: "system", icon: Monitor, label: t("theme.system") },
    { value: "light", icon: Sun, label: t("theme.light") },
    { value: "dark", icon: Moon, label: t("theme.dark") },
  ] as const;

  const languageOptions = [
    { value: "en", label: "English", country: "gb" },
    { value: "np", label: "नेपाली", country: "np" },
  ] as const;

  const Flag = ({ country, className }: { country: string; className?: string }) => (
    <span className={cn(`fi fi-${country.toLowerCase()} rounded-sm`, className)} />
  );

  return (
    <div className="px-4 py-5 animate-page-enter pb-20">

      {/* ── Profile Card ──────────────────────────────── */}
      <section className="mb-6">
        <div className="rounded-2xl p-5 shadow-card">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img 
                  src={user.photoUrl} 
                  alt="Profile" 
                  className="w-14 h-14 rounded-2xl object-cover   shadow-sm"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-accent border-2 border-card rounded-full" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-[15px] font-extrabold text-foreground truncate tracking-[-0.02em]">{user.displayName}</h2>
                <p className="text-[11px] text-muted-foreground/60 truncate mb-2.5">{user.email}</p>
                <button onClick={handleLogout} className="flex items-center gap-1.5 text-[11px] font-bold text-destructive px-3 py-1.5 bg-destructive/8 border border-destructive/15 rounded-lg active:scale-95 transition-transform">
                  <LogOut className="w-3 h-3" /> {t("more.signout")}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-muted/50   flex items-center justify-center shrink-0">
                <LogIn className="w-6 h-6 text-muted-foreground/60" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <h2 className="text-sm font-extrabold mb-0.5 text-foreground tracking-[-0.02em]">{t("more.signin")}</h2>
                <p className="text-[11px] text-muted-foreground/60 mb-2">Sign in to sync your data</p>
                <button onClick={onLogin} className="text-[12px] font-bold text-primary active:opacity-70 transition-opacity">
                  Continue with Google →
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Theme & Language ──────────────────────────── */}
      <section className="mb-6 space-y-4">
        <div>
          <SectionLabel label={t("more.theme")} />
          <div className="rounded-2xl p-1 flex gap-0.5 shadow-card">
            {themeOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={cn("flex-1 flex flex-col items-center gap-1.5 py-2.5 rounded-xl transition-all duration-200",
                  theme === opt.value ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground"
                )}
              >
                <opt.icon className="w-[17px] h-[17px]" />
                <span className="text-[10px] font-bold tracking-wide">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <SectionLabel label={t("more.language")} />
          <div className="rounded-2xl p-1 flex gap-0.5 shadow-card">
            {languageOptions.map((opt) => (
              <button 
                key={opt.value} 
                onClick={() => setLanguage(opt.value)} 
                className={cn(
                  "flex-1 flex items-center justify-center gap-2.5 py-2.5 rounded-xl transition-all duration-200", 
                  language === opt.value ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground"
                )}
              >
                <Flag country={opt.country} className="w-5 h-3.5 shadow-sm rounded-sm" />
                <span className="text-sm font-bold">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sticky Notification ────────────────────────── */}
      <section className="mb-6">
        <SectionLabel label="Sticky Notification" />
        <div className="  rounded-2xl   px-4 py-3.5 flex items-center justify-between shadow-card">
          <div>
            <p className="text-[13px] font-bold text-foreground tracking-[-0.01em]">Show BS Date in Status Bar</p>
            <p className="text-[10px] text-muted-foreground/60 mt-0.5">Always show today's Nepali date</p>
          </div>
          <div
            className={cn("w-11 h-6 rounded-full relative border transition-all duration-200", stickyEnabled ? "bg-primary border-primary shadow-md" : "bg-muted border-border", stickyLoading && "opacity-60")}
            onClick={handleStickyToggle}
          >
            <span
              className={cn("absolute top-0.5 w-[18px] h-[18px] bg-white rounded-full shadow-sm transition-transform duration-200", stickyEnabled ? "translate-x-[22px]" : "translate-x-0.5")}
            />
          </div>
        </div>
      </section>

      {/* ── App Actions ────────────────────────────────── */}
      <section className="mb-8">
        <SectionLabel label="App" />
        <div className="  rounded-2xl overflow-hidden   shadow-card divide-y divide-border/30">
          <MenuButton icon={RefreshCw} iconColor="text-emerald-500" bgColor="bg-emerald-500/10" label={t("more.checkforupdates")} subLabel="v1.0.0" onClick={handleCheckUpdates} />
          <MenuButton icon={Star} iconColor="text-amber-500" bgColor="bg-amber-500/10" label={t("more.rateapp")} onClick={handleRateUs} />
          <MenuButton icon={Share2} iconColor="text-sky-500" bgColor="bg-sky-500/10" label={t("more.shareapp")} onClick={handleShareApp} />
          <MenuButton icon={Mail} iconColor="text-violet-500" bgColor="bg-violet-500/10" label={t("more.help&support")} subLabel="Device info will be attached" onClick={handleEmailSupport} />
          <MenuButton icon={MessageSquarePlus} iconColor="text-teal-500" bgColor="bg-teal-500/10" label="Feedback & Requests" subLabel="Share ideas or request tools" onClick={() => navigate("/feedback")} />
          <MenuButton icon={Info} iconColor="text-primary" bgColor="bg-primary/10" label={t("more.about")} onClick={() => navigate("/about")} />
          <MenuButton icon={MessageCircle} iconColor="text-accent" bgColor="bg-accent/10" label={t("more.contact")} onClick={() => navigate("/contact")} />
          <MenuButton icon={Shield} iconColor="text-muted-foreground" bgColor="bg-muted/50" label={t("more.privacy")} onClick={() => navigate("/privacy")} />
          <MenuButton icon={Trash2} iconColor="text-destructive" bgColor="bg-destructive/10" label="Clear App Cache" subLabel="Reset preferences" onClick={handleClearCache} />
          <MenuButton icon={Heart} iconColor="text-pink-500" bgColor="bg-pink-500/10" label="Support Developer" subLabel="Buy Me a Momo · eSewa · Coffee" onClick={() => navigate("/support")} />
        </div>
      </section>

      <div className="text-center">
      {/*  <p className="text-[10px] text-muted-foreground/40 uppercase tracking-[0.25em]"><p className="text-[10px] text-muted-foreground/40 uppercase tracking-[0.25em]">© 2026 Heman Phuyal</p></p> */}
      </div>
    </div>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 mb-2.5 px-0.5">
      <p className="text-[10px] font-extrabold text-muted-foreground/45 uppercase tracking-[0.1em]">{label}</p>
      <div className="flex-1 h-px bg-border/30" />
    </div>
  );
}

function MenuButton({ icon: Icon, label, subLabel, onClick, iconColor, bgColor }: { icon: React.ElementType; label: string; subLabel?: string; onClick: () => void; iconColor?: string; bgColor?: string }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between px-4 py-3 transition-colors active:bg-muted/30 group">
      <div className="flex items-center gap-3">
        <div className={cn("w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 transition-transform group-active:scale-90", bgColor)}>
          <Icon className={cn(iconColor)} size={16} strokeWidth={2} />
        </div>
        <div className="flex flex-col items-start text-left">
          <span className="font-bold text-[13px] text-foreground tracking-[-0.01em]">{label}</span>
          {subLabel && <span className="text-[10px] text-muted-foreground/50 mt-0.5">{subLabel}</span>}
        </div>
      </div>
      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30" />
    </button>
  );
}
