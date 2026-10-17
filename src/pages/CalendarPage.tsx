import { useState, useMemo, useCallback } from "react";
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, X, Star, Globe } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  getBsYears,
  getBsDaysInMonth,
  bsToAd,
  adToBs,
  BS_MONTHS,
} from "@/lib/bs-date-utils";
import {
  getEvent,
  setEvent,
  deleteEvent,
  getDaysWithEvents,
  type CalendarEvent,
} from "@/lib/calendar-store";
import {
  getLocalizedWeekdays,
  getMonthName,
  localizedNumber,
  formatBsDate,
  formatAdDate,
  calendarT,
  BS_MONTHS_EN,
} from "@/lib/calendar-language";
import { useApp } from "@/contexts/AppContext";
import {
  getBsHolidaysForYear,
  hasBsHolidayForYear,
  getBsHolidayDaysInMonth,
  getAdHolidayForYear,
  getTithisForYear,
  isWeeklyHoliday,
} from "@/lib/calendar-data-loader";

type HolidayEntry = { title: string; description: string; holiday?: boolean };

export default function CalendarPage() {
  const { language } = useApp();
  const lang = language;

  const todayBs = useMemo(() => adToBs(new Date()), []);
  const bsYears = useMemo(() => getBsYears(), []);

  const [currentYear, setCurrentYear] = useState(todayBs?.year ?? bsYears[bsYears.length - 1]);
  const [currentMonth, setCurrentMonth] = useState(todayBs?.month ?? 1);
  const [selectedDay, setSelectedDay] = useState<number | null>(todayBs?.day ?? null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const monthNameKey = BS_MONTHS[currentMonth - 1];
  const localizedMonthName = getMonthName(currentMonth, lang);
  const daysInMonth = getBsDaysInMonth(currentYear, currentMonth);
  const weekdays = getLocalizedWeekdays(lang);

  const firstDayWeekday = useMemo(() => {
    const adDate = bsToAd(currentYear, currentMonth, 1);
    return adDate ? adDate.getDay() : 0;
  }, [currentYear, currentMonth]);

  const eventDays = useMemo(
    () => getDaysWithEvents(currentYear, monthNameKey),
    [currentYear, monthNameKey]
  );

  const holidayDays = useMemo(
    () => getBsHolidayDaysInMonth(currentYear, monthNameKey),
    [currentYear, monthNameKey]
  );

  const goMonth = useCallback(
    (delta: number) => {
      let newMonth = currentMonth + delta;
      let newYear = currentYear;
      if (newMonth < 1) { newMonth = 12; newYear--; }
      else if (newMonth > 12) { newMonth = 1; newYear++; }
      if (bsYears.includes(newYear)) {
        setCurrentYear(newYear);
        setCurrentMonth(newMonth);
        setSelectedDay(null);
        setIsEditing(false);
      }
    },
    [currentMonth, currentYear, bsYears]
  );

  const getAdForDay = useCallback(
    (day: number) => bsToAd(currentYear, currentMonth, day),
    [currentYear, currentMonth]
  );

  const isToday = useCallback(
    (day: number) =>
      todayBs !== null &&
      todayBs.year === currentYear &&
      todayBs.month === currentMonth &&
      todayBs.day === day,
    [todayBs, currentYear, currentMonth]
  );

  const selectedEvent = useMemo<CalendarEvent | null>(() => {
    if (selectedDay === null) return null;
    return getEvent(currentYear, monthNameKey, selectedDay);
  }, [selectedDay, currentYear, monthNameKey]);

  const selectedBsHolidays = useMemo(() => {
    if (selectedDay === null) return [];
    return getBsHolidaysForYear(currentYear, monthNameKey, selectedDay);
  }, [selectedDay, currentYear, monthNameKey]);

  const selectedTithis = useMemo(() => {
    if (selectedDay === null) return [];
    return getTithisForYear(currentYear, monthNameKey, selectedDay);
  }, [selectedDay, currentYear, monthNameKey]);

  const selectedAdHoliday = useMemo(() => {
    if (selectedDay === null) return null;
    const ad = bsToAd(currentYear, currentMonth, selectedDay);
    if (!ad) return null;
    return getAdHolidayForYear(currentYear, ad);
  }, [selectedDay, currentYear, currentMonth]);

  const handleSave = () => {
    if (selectedDay === null) return;
    setEvent(currentYear, monthNameKey, selectedDay, { title: editTitle, description: editDesc });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (selectedDay === null) return;
    deleteEvent(currentYear, monthNameKey, selectedDay);
    setIsEditing(false);
    setSelectedDay(null);
  };

  const startEdit = (event: CalendarEvent | null) => {
    setEditTitle(event?.title ?? "");
    setEditDesc(event?.description ?? "");
    setIsEditing(true);
  };

  const calendarCells = useMemo(() => {
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDayWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [firstDayWeekday, daysInMonth]);

  return (
    <div className="px-4 py-5 animate-page-enter">
      {/* Header */}
      <div className="mb-5">
       {/* <h1 className="text-xl font-bold text-foreground tracking-tight">{calendarT("calendar.title", lang)}</h1>*/}
        {todayBs && (
          <p className="text-[13px] text-muted-foreground mt-1">
            {calendarT("calendar.todayLabel", lang)}: <span className="text-foreground font-semibold">{formatBsDate(todayBs.year, todayBs.month, todayBs.day, lang)} {calendarT("calendar.bs", lang)}</span>
          </p>
        )}
      </div>

      <div className="space-y-3">
        {/* Header: Year selector + month nav */}
        <div className="  rounded-2xl    p-4 space-y-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2">
              <Select
                value={String(currentYear)}
                onValueChange={(v) => {
                  setCurrentYear(Number(v));
                  setSelectedDay(null);
                  setIsEditing(false);
                }}
              >
                <SelectTrigger className="w-28 bg-muted/40 border-border/30 rounded-xl text-sm font-medium">
                  <SelectValue>
                    {localizedNumber(currentYear, lang)} {calendarT("calendar.bs", lang)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-60 bg-popover rounded-xl">
                  {bsYears.map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {localizedNumber(y, lang)} {calendarT("calendar.bs", lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={String(currentMonth)}
                onValueChange={(v) => {
                  setCurrentMonth(Number(v));
                  setSelectedDay(null);
                  setIsEditing(false);
                }}
              >
                <SelectTrigger className="w-32 bg-muted/40 border-border/30 rounded-xl text-sm font-medium">
                  <SelectValue>
                    {localizedMonthName}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-60 bg-popover rounded-xl">
                  {BS_MONTHS_EN.map((_, index) => (
                    <SelectItem key={index} value={String(index + 1)}>
                      {getMonthName(index + 1, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {todayBs && (
              <button
                onClick={() => {
                  setCurrentYear(todayBs.year);
                  setCurrentMonth(todayBs.month);
                  setSelectedDay(todayBs.day);
                  setIsEditing(false);
                }}
                className="text-xs text-primary font-semibold px-3.5 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/18 active:scale-95 transition-all duration-200"
              >
                {calendarT("calendar.today", lang)}
              </button>
            )}
          </div>

          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={() => goMonth(-1)} className="h-9 w-9 rounded-xl hover:bg-muted/60">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="text-center">
              <h2 className="text-lg font-bold text-foreground tracking-tight">
                {localizedMonthName} {localizedNumber(currentYear, lang)}
              </h2>
              {(() => {
                const adStart = bsToAd(currentYear, currentMonth, 1);
                const adEnd = bsToAd(currentYear, currentMonth, daysInMonth);
                if (!adStart || !adEnd) return null;
                const startMonth = adStart.toLocaleString('en-US', { month: 'long' });
                const endMonth = adEnd.toLocaleString('en-US', { month: 'long' });
                const startYear = adStart.getFullYear();
                const endYear = adEnd.getFullYear();
                const label = startMonth === endMonth
                  ? `${startMonth} ${startYear}`
                  : startYear === endYear
                  ? `${startMonth}/${endMonth} ${startYear}`
                  : `${startMonth} ${startYear}/${endMonth} ${endYear}`;
                return <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">{label}</p>;
              })()}
            </div>
            <Button variant="ghost" size="icon" onClick={() => goMonth(1)} className="h-9 w-9 rounded-xl hover:bg-muted/60">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="  rounded-2xl border border-border/40 p-2.5 shadow-card">
          <div className="grid grid-cols-7 mb-1.5">
            {weekdays.map((wd, i) => (
              <div
                key={wd}
                className={`text-center text-[11px] font-bold py-1.5 uppercase tracking-wider ${
                  i === 6 ? "text-destructive" : "text-muted-foreground"
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} className="aspect-square" />;
              const today = isToday(day);
              const selected = selectedDay === day;
              const hasEvent = eventDays.has(day);
              const hasHoliday = hasBsHolidayForYear(currentYear, monthNameKey, day);
              const adDate = getAdForDay(day);
              const isWeekHoliday = isWeeklyHoliday(adDate, currentYear, currentMonth, day);
              const isRedDay = hasHoliday || isWeekHoliday;

              const baseBorder = today
                ? "border-primary bg-primary text-primary-foreground"
                : selected
                ? "border-primary/60 bg-primary/10 text-primary"
                : isRedDay
                ? "text-destructive border-border/50"
                : "border-border/50   text-foreground hover:border-primary/40";

              return (
                <button
                  key={day}
                  onClick={() => {
                    setSelectedDay(day === selectedDay ? null : day);
                    setIsEditing(false);
                  }}
                  className={`
                    relative aspect-square flex items-center justify-center
                    rounded-sm transition-all duration-150 active:scale-95 border
                    ${baseBorder}
                  `}
                >
                  {/* AD day — small badge top-right */}
                  {adDate && (
                    <span
                      className={`
                        absolute top-[3px] right-[4px]
                        text-[9px] leading-none font-semibold tabular-nums
                        ${today
                          ? "text-primary-foreground/85"
                          : selected
                          ? "text-primary/75"
                          : isRedDay
                          ? "text-destructive/75"
                          : "text-muted-foreground/75"}
                      `}
                    >
                      {adDate.getDate()}
                    </span>
                  )}

                  {/* BS day — large, centered, primary */}
                  <span className="text-[18px] leading-none font-bold tracking-tight">
                    {localizedNumber(day, lang)}
                  </span>

                  {/* Event/holiday dot — bottom-center */}
                  {(hasEvent || hasHoliday) && (
                    <span
                      className={`absolute bottom-[4px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                        today
                          ? "bg-primary-foreground"
                          : hasHoliday
                          ? "bg-destructive"
                          : "bg-primary"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Detail */}
        {selectedDay !== null && (
          <div className="  rounded-2xl    p-4 space-y-3 animate-fade-up shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-foreground tracking-tight">
                  {formatBsDate(currentYear, currentMonth, selectedDay, lang)}
                </h3>
                {(() => {
                  const ad = getAdForDay(selectedDay);
                  return ad ? (
                    <p className="text-xs text-muted-foreground font-medium mt-0.5">
                      {formatAdDate(ad, lang)}
                    </p>
                  ) : null;
                })()}
              </div>
              <div className="flex gap-1">
                {!isEditing && (
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl" onClick={() => startEdit(selectedEvent)}>
                    {selectedEvent ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </Button>
                )}
                {isEditing && (
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl" onClick={() => setIsEditing(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Tithi */}
            {selectedTithis.length > 0 && (
              <div className="px-1">
                <span className="text-[10px] font-bold text-primary/60 uppercase tracking-widest mr-2">तिथि:</span>
                <span className="text-sm text-foreground font-semibold">{selectedTithis.join(", ")}</span>
              </div>
            )}

            {/* BS Holidays/Events */}
            {selectedBsHolidays.map((entry, i) => (
              <div key={i} className={`${entry.holiday !== false ? "bg-destructive/6 border border-destructive/15" : "bg-muted/30   "} rounded-xl p-3.5 flex items-start gap-3`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${entry.holiday !== false ? "bg-destructive/12" : "bg-primary/8"}`}>
                  <Star className={`h-4 w-4 ${entry.holiday !== false ? "text-destructive" : "text-primary"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-bold text-sm ${entry.holiday !== false ? "text-destructive" : "text-foreground"}`}>{entry.title}</p>
                  {entry.description && <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{entry.description}</p>}
                  {entry.holiday !== false && (
                    <span className="inline-block mt-2 text-[9px] font-bold uppercase tracking-wider text-destructive/60 bg-destructive/8 px-2.5 py-0.5 rounded-full">Public Holiday</span>
                  )}
                </div>
              </div>
            ))}

            {/* AD Holiday */}
            {selectedAdHoliday && (
              <div className="bg-accent/6 border border-accent/15 rounded-xl p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                  <Globe className="h-4 w-4 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-sm">{selectedAdHoliday.title}</p>
                  {selectedAdHoliday.description && <p className="text-xs text-muted-foreground mt-0.5">{selectedAdHoliday.description}</p>}
                  <span className="inline-block mt-2 text-[9px] font-bold uppercase tracking-wider text-accent/60 bg-accent/8 px-2.5 py-0.5 rounded-full">International</span>
                </div>
              </div>
            )}

            {/* User Event Editor */}
            {isEditing ? (
              <div className="space-y-3">
                <Input placeholder={calendarT("calendar.eventTitle", lang)} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="rounded-xl" />
                <Textarea placeholder={calendarT("calendar.description", lang)} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={3} className="rounded-xl border-border/30 bg-muted/20" />
                <div className="flex gap-2">
                  <Button onClick={handleSave} className="flex-1 rounded-xl" size="sm">{calendarT("calendar.save", lang)}</Button>
                  {selectedEvent && (
                    <Button variant="destructive" size="sm" onClick={handleDelete} className="rounded-xl">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ) : selectedEvent && selectedEvent.title ? (
              <div className="bg-primary/5 rounded-xl p-3.5 space-y-1 border border-primary/10">
                <p className="font-semibold text-foreground text-sm">{selectedEvent.title}</p>
                {selectedEvent.description && (
                  <p className="text-xs text-muted-foreground leading-relaxed">{selectedEvent.description}</p>
                )}
              </div>
            ) : selectedBsHolidays.length === 0 && !selectedAdHoliday ? (
              <div className="bg-muted/30 rounded-xl p-5 text-center border border-border/20">
                <p className="text-sm text-muted-foreground">{calendarT("calendar.noData", lang)}</p>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
