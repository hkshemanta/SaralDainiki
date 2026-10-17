import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Bell, UserCircle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { Logo } from "@/components/ui/Logo";
import { getNotifications, subscribeNotifications } from "@/lib/notificationStore";
import { haptic } from "@/lib/haptics";
import logo from "@/assets/logo.png";

export function Navbar({ user }: { user: any }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { language } = useApp();

  const [unreadCount, setUnreadCount] = useState(0);

  const checkUnread = () => {
    const list = getNotifications();
    const count = list.filter(n => !n.read).length;
    setUnreadCount(count);
  };

  useEffect(() => {
    checkUnread();
    const unsub = subscribeNotifications(() => checkUnread());
    return () => unsub();
  }, []);

  const isHome = location.pathname === "/";
  const isToolPage = location.pathname.startsWith("/tool/");
  const isCalendarPage = location.pathname === "/calendar";
  const isNotificationPage = location.pathname === "/notifications";
  const isMorePage = location.pathname === "/more";

  const getTitle = () => {
    if (isToolPage) return language === "en" ? "Tool" : "उपकरण";
    if (isCalendarPage) return language === "en" ? "Calendar" : "पात्रो";
    const title = pageTitles[location.pathname];
    return title ? title[language] : "";
  };

  const showNotificationBell = !isToolPage && !isNotificationPage;

  const handleBack = () => {
    haptic.light();
    navigate(-1);
  };

  const handleNotifications = () => {
    haptic.light();
    navigate("/notifications");
  };

  const handleProfileClick = () => {
    haptic.medium();
    navigate("/more");
  };

  return (
    <header className="relative z-50">
      {/* STATUS BAR SPACER */}
      <div className="w-full" style={{ height: 'env(safe-area-inset-top)' }} />

      <div className="max-w-md mx-auto relative">
        <nav className="h-14 px-4 flex items-center justify-between">

          {/* LEFT 
          <div className="flex-shrink-0 z-10 min-w-[40px]">
            {isHome ? (
              <Logo size="sm" />
            ) : (
              <button 
                onClick={handleBack}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-surface/60 border border-border/30 active:scale-90 transition-all duration-150 -ml-1"
                aria-label="Go back"
              >
                <ArrowLeft className="w-[18px] h-[18px] text-foreground" strokeWidth={2.2} />
              </button>
            )}
          </div> */}

          <div className="flex-shrink-0 z-10 min-w-[40px]">
            {isHome ? (
              <img
                src={logo}
                alt="Saral Dainiki logo"
                className="h-12 w-auto object-contain select-none"
              />
            ) : (
              <button
                onClick={handleBack}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-surface/60 border border-border/30 active:scale-90 transition-all duration-150 -ml-1"
                aria-label="Go back"
              >
                <ArrowLeft className="w-[18px] h-[18px] text-foreground" strokeWidth={2.2} />
              </button>
            )}
          </div>

          {/* CENTER */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-16">
            {!isHome && (
              <span className="text-[15px] font-bold tracking-[-0.02em] text-foreground truncate">
                {getTitle()}
              </span>
            )}
          </div>

          {/* RIGHT */}
          <div className="flex-shrink-0 z-10 min-w-[40px] flex items-center gap-1.5 justify-end">
            {showNotificationBell && (
              <button
                onClick={handleNotifications}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-surface/60 border border-border/30 active:scale-90 transition-all duration-150 relative"
                aria-label="View notifications"
              >
                <Bell className="w-[18px] h-[18px] text-muted-foreground" strokeWidth={1.8} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full animate-pulse border-[1.5px] border-card" />
                )}
              </button>
            )}

            {user && (
              <button
                onClick={handleProfileClick}
                className={`flex items-center justify-center rounded-full overflow-hidden border-2 transition-all duration-200 ${isMorePage ? "border-primary shadow-md" : "border-transparent"
                  }`}
              >
                {user.photoUrl || user.photoURL ? (
                  <img
                    src={user.photoUrl || user.photoURL}
                    alt="Profile"
                    className="w-7 h-7 object-cover bg-muted rounded-full"
                  />
                ) : (
                  <UserCircle className="w-7 h-7 text-muted-foreground" strokeWidth={1.8} />
                )}
              </button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

const pageTitles: Record<string, { en: string; np: string }> = {
  "/tools": { en: "Tools", np: "उपकरणहरू" },
  "/calender": { en: "Calendar", np: "पात्रो" },
  "/more": { en: "More", np: "थप" },
  "/about": { en: "About", np: "बारेमा" },
  "/contact": { en: "Contact", np: "सम्पर्क" },
  "/privacy": { en: "Privacy Policy", np: "गोपनीयता नीति" },
  "/notifications": { en: "Notifications", np: "सूचनाहरू" },
  "/feedback": { en: "Feedback & Request", np: "प्रतिक्रिया र अनुरोध" },
  "/nepalelection": { en: "Nepal Election", np: "नेपाल निर्वाचन" },
  "/support": { en: "Support Developer", np: "विकासकर्तालाई सहयोग" },
  "/gold": { en: "Today's Gold Rates", np: "आजको सुनको मूल्य" },
  "/currency": { en: "Currency Rates", np: "मुद्रा दर" },
  "/fuel": { en: "Fuel Prices", np: "इन्धन मूल्य" },
  "/kundali": { en: "Kundali", np: "कुण्डली" },
  "/rashifal": { en: "Rashifal", np: "राशिफल" },
  "/radio": { en: "Nepali Radio", np: "नेपाली रेडियो" },
};

