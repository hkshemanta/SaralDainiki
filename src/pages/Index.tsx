import { useEffect, useMemo, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { tools, getAvailableTools } from "@/lib/tools-data";
import { useApp } from "@/contexts/AppContext";
import { ToolCard } from "@/components/tools/ToolCard";
import { GoldCard, CurrencyCard, FuelCard } from "@/components/home/RateCards";
import { TrendingUp, Trophy, Vote, ChevronRight, CalendarDays, Sparkles, Radio } from "lucide-react";
import { adToBs, BS_MONTHS } from "@/lib/bs-date-utils";
import {
  getBsHolidaysForYear,
  getAdHolidayForYear,
  getTithisForYear,
  isWeeklyHoliday,
} from "@/lib/calendar-data-loader";
import {
  formatBsDate,
  formatAdDate,
  getLocalizedFullWeekday,
  getLocalizedBsMonth,
  localizedNumber,
  WEEKDAYS_FULL_NP,
} from "@/lib/calendar-language";

interface IndexProps {
  user: { displayName?: string; email?: string; photoUrl?: string } | null;
  onReady?: () => void;
}

export default function Index({ user, onReady }: IndexProps) {
  const { language, t } = useApp();
  const navigate = useNavigate();


  useEffect(() => {
    if (onReady) {
      const handle = requestAnimationFrame(() => onReady());
      return () => cancelAnimationFrame(handle);
    }
  }, [onReady]);

  const availableTools = getAvailableTools();
  const topTools = availableTools.slice(0, 8);
  const comingSoonTools = tools.filter(t => t.status === "coming-soon");
  const firstName = user?.displayName ? user.displayName.split(" ")[0] : null;

  const quickServices = [
    { icon: Radio, label: "Nepali Radio", labelNp: "नेपाली रेडियो", subtitle: "Listen to 500+ live FM stations", subtitleNp: "५००+ प्रत्यक्ष एफएम स्टेसन सुन्नुहोस्", route: "/radio", color: "text-primary" },
    { icon: Sparkles, label: "Kundali (Birth Chart)", labelNp: "कुण्डली (जन्म पत्रिका)", subtitle: "Vedic birth chart, dashas, yogas & report", subtitleNp: "वैदिक जन्म कुण्डली, दशा, योग र विश्लेषण", route: "/kundali", color: "text-accent" },

    { icon: Sparkles, label: "Rashifal", labelNp: "राशिफल", subtitle: "Daily, weekly & monthly horoscope", subtitleNp: "दैनिक, साप्ताहिक र मासिक राशिफल", route: "/rashifal", color: "text-primary" },
    { icon: Vote, label: "Nepal Election 2082", labelNp: "नेपाल निर्वाचन २०८२", subtitle: "House of Representative Election 2082", subtitleNp: "प्रतिनिधि सभा निर्वाचन २०८२", route: "/nepalelection", color: "text-[#be995a]" },
  ];

  // Today's BS/AD info
  const todayInfo = useMemo(() => {
    const now = new Date();
    const bs = adToBs(now);
    if (!bs) return null;
    const monthKey = BS_MONTHS[bs.month - 1];
    const bsHolidays = getBsHolidaysForYear(bs.year, monthKey, bs.day);
    const adHoliday = getAdHolidayForYear(bs.year, now);
    const tithis = getTithisForYear(bs.year, monthKey, bs.day);
    const weeklyHoliday = isWeeklyHoliday(now, bs.year, bs.month, bs.day);
    const publicHoliday = bsHolidays.find(h => h.holiday !== false);
    const isHoliday = !!publicHoliday || weeklyHoliday;
    const weekday = getLocalizedFullWeekday(now.getDay(), language);
    let holidayLabel: string | null = null;
    if (publicHoliday) holidayLabel = publicHoliday.title;
    else if (weeklyHoliday) holidayLabel = language === "np" ? "साप्ताहिक बिदा" : "Weekly Holiday";
    return { bs, now, tithis, adHoliday, isHoliday, holidayLabel, weekday };
  }, [language]);

  return (
    <div className="px-4 py-5 animate-page-enter">

      {/* Welcome greeting */}
      {firstName && (
        <div className="mb-4 px-0.5">
          <p className="text-sm text-muted-foreground tracking-[-0.01em]">
            {t("index.welcome")},&nbsp;
            <span className="text-foreground font-bold">{firstName} 🙏</span>
          </p>
        </div>
      )}

      {/* Today card */}
      {todayInfo && (() => {
        const monthName = getLocalizedBsMonth(todayInfo.bs.month - 1, language);
        const dayBig = localizedNumber(todayInfo.bs.day, language);
        const yearStr = localizedNumber(todayInfo.bs.year, language);
        const weekdayNp = WEEKDAYS_FULL_NP[todayInfo.now.getDay()];
        const specialDay =
          todayInfo.holidayLabel ||
          (todayInfo.adHoliday ? todayInfo.adHoliday.title : null);
        const isHoliday = todayInfo.isHoliday;
        const accent = isHoliday ? "text-destructive" : "text-primary";
        const accentSoft = isHoliday ? "text-destructive/70" : "text-primary/70";
        const cardBg = isHoliday
          ? "bg-gradient-to-br from-destructive/10 via-destructive/5 to-transparent border-destructive/20"
          : "bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20";

        return (
          <button
            onClick={() => navigate("/calendar")}
            className={`w-full mb-6 text-left rounded-2xl p-5 shadow-card transition-all active:scale-[0.99] ${cardBg}`}
          >
            <div className="flex items-stretch gap-4">
              {/* Left: Tithi + AD date + special day */}
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div className="flex items-center gap-2">
                  <CalendarDays className={`w-4 h-4 ${accentSoft} shrink-0`} strokeWidth={2} />
                  <p className={`text-[14px] font-bold leading-normal tracking-[-0.01em] truncate ${accent}`}>
                    {todayInfo.tithis.length > 0
                      ? todayInfo.tithis.join(", ")
                      : (language === "np" ? "आजको दिन" : "Today")}
                  </p>
                </div>
                <p className="text-[12px] text-muted-foreground mt-2 truncate">
                  {formatAdDate(todayInfo.now, language)}
                </p>
                {specialDay && (
                  <div className={`mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full self-start ${
                    isHoliday ? "bg-destructive/15" : "bg-primary/15"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      isHoliday ? "bg-destructive/70" : "bg-primary/70"
                    }`} />
                    <span className={`text-[11px] font-semibold truncate max-w-[160px] ${accent}`}>
                      {specialDay}
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Weekday + Big BS Day + Month Year */}
              <div className={`flex flex-col items-end justify-center text-right pl-3 border-l ${
                isHoliday ? "border-destructive/20" : "border-primary/20"
              }`}>
                <p className={`text-[12px] font-semibold ${accentSoft}`}>
                  {weekdayNp}
                </p>
                <p className={`text-[44px] font-extrabold leading-none tracking-[-0.03em] mt-0.5 ${accent}`}>
                  {dayBig}
                </p>
                <p className={`text-[12px] font-semibold mt-1 ${accentSoft}`}>
                  {monthName} {yearStr}
                </p>
              </div>
            </div>
          </button>
        );
      })()}

      {/* ── Live Rates ─────────────────────────────────── */}
      <section className="mb-7 space-y-3">
        <SectionHeader title={language === "np" ? "आजको मूल्य" : "Today's Rates"} />
        <GoldCard />
        <CurrencyCard />
        <FuelCard />
      </section>

      {/* ── Quick Services ────────────────────────────── */}
      <section className="mb-7">
        <SectionHeader title={language === "np" ? "सेवाहरू" : "Quick Services"} />
        <div className="space-y-2.5 ">
          {quickServices.map((service) => (
            <div
              key={service.label}
              onClick={() => navigate(service.route)}
              className={`relative flex items-center gap-3 rounded-2xl p-3.5 overflow-hidden active:scale-[0.97] transition-all duration-150 cursor-pointer shadow-card `}
            >
              <div className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 `}>
                <service.icon className={`w-[18px] h-[18px] ${service.color}`} strokeWidth={2} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-bold text-foreground leading-normal truncate tracking-[-0.01em]">
                  {language === "np" ? service.labelNp : service.label}
                </p>
                <span className="text-[10px] text-muted-foreground leading-normal truncate block">
                  {language === "np" ? service.subtitleNp : service.subtitle}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground/30 shrink-0" />
            </div>
          ))}
        </div>
      </section>

      {/* ── Featured Tools ─────────────────────────────────── */}
      <section className="mb-7">
        <SectionHeader
          title={t("section.top")}
          action={
            <button
              onClick={() => navigate("/tools")}
              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full active:scale-95"
            >
              {language === "np" ? "सबै हेर्नुहोस्" : "View all"}
              <ChevronRight className="w-3 h-3" />
            </button>
          }
        />
        <div className="rounded-2xl p-3 shadow-card">
          <div className="grid grid-cols-4 gap-0 stagger-children">
            {topTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      </section>



      {/* Bottom breathing room */}
      <div className="h-2" />
    </div>
  );
}

function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-3 px-0.5">
      <h2 className="text-[11px] font-extrabold text-muted-foreground/50 tracking-[0.08em] uppercase">{title}</h2>
      <div className="flex-1 h-px bg-border/40" />
      {action}
    </div>
  );
}
