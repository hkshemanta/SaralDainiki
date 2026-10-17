import { useLocation, useNavigate } from "react-router-dom";
import { Home, Wrench, MoreHorizontal, Calendar } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";

const navItems = [
  { path: "/", icon: Home, labelKey: "nav.home" },
  { path: "/calendar", icon: Calendar, labelKey: "nav.calendar" },
  { path: "/tools", icon: Wrench, labelKey: "nav.tools" },
  { path: "/more", icon: MoreHorizontal, labelKey: "nav.more" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useApp();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const handleNav = (path: string) => {
    haptic.light();
    navigate(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background shadow-md">
      <div className="max-w-md mx-auto">
        <div className="h-[58px] px-2 flex items-center justify-around">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={cn(
                  "flex flex-col items-center justify-center gap-[3px] min-w-[60px] py-1 px-3 rounded-2xl transition-all duration-200 relative",
                  "active:scale-90"
                )}
              >
                {active && (
                  <div className="absolute -top-[1px] w-6 h-[2.5px] rounded-full bg-accent" />
                )}

                {/* Removed active background here */}
                <div className="w-9 h-7 flex items-center justify-center transition-all duration-200">
                  <item.icon
                    className={cn(
                      "w-5 h-5 transition-all duration-200",
                      active ? "text-accent" : "text-muted-foreground"
                    )}
                    strokeWidth={active ? 2.2 : 1.6}
                  />
                </div>

                <span
                  className={cn(
                    "text-[10px] font-semibold transition-colors duration-200 leading-none tracking-[-0.01em]",
                    active ? "text-accent" : "text-muted-foreground"
                  )}
                >
                  {t(item.labelKey)}
                </span>
              </button>
            );
          })}
        </div>
        <div style={{ height: "env(safe-area-inset-bottom)" }} />
      </div>
    </nav>
  );
}
