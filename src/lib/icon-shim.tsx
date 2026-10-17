import * as React from "react";

/**
 * Material Symbols icon component (Flutter-style icons).
 *
 * This module is the SOLE icon system for the app. The Vite alias
 * `lucide-react` → this file makes every existing `lucide-react` import
 * render Material Symbols. The actual `lucide-react` package is no longer
 * installed; nothing here touches it.
 *
 * Defaults are tuned for a clean, premium "Flutter / Material 3" feel:
 *  - Outlined Rounded variants (FILL = 0)        → no heavy/shadowed look
 *  - Regular weight (400)                         → crisp strokes
 *  - Slight negative grade (GRAD = -25)           → lighter on dark surfaces
 *  - Optical size matches the rendered px         → pixel-perfect strokes
 *
 * Pass `fill={1}` on a per-icon basis when you really want a filled glyph.
 */
type IconProps = React.HTMLAttributes<HTMLSpanElement> & {
  size?: number | string;
  color?: string;
  strokeWidth?: number;
  // Accept Lucide-style string fill ("currentColor", "red", …) too — any
  // truthy non-zero value flips the glyph to its filled variant.
  fill?: number | string;
  weight?: number; // 100..700
  grade?: number;
  opticalSize?: number;
  absoluteStrokeWidth?: boolean;
};

function makeIcon(symbolName: string) {
  const Comp = React.forwardRef<HTMLSpanElement, IconProps>(function MaterialIcon(
    {
      size = 22,
      color,
      strokeWidth,
      fill,
      weight,
      grade,
      opticalSize,
      className,
      style,
      absoluteStrokeWidth: _absoluteStrokeWidth,
      ...rest
    },
    ref,
  ) {
    const px = typeof size === "number" ? `${size}px` : size;
    const f = typeof fill === "number" ? fill : fill ? 1 : 0;
    // Slightly heavier when caller passed strokeWidth >= 2 (they wanted bold)
    const w = weight ?? (strokeWidth && strokeWidth >= 2.25 ? 500 : 400);
    const g = grade ?? -25;
    const op = opticalSize ?? (typeof size === "number" ? Math.min(48, Math.max(20, size)) : 24);

    const merged: React.CSSProperties = {
      fontFamily: "'Material Symbols Rounded'",
      fontWeight: "normal",
      fontStyle: "normal",
      fontSize: px,
      lineHeight: 1,
      letterSpacing: "normal",
      textTransform: "none",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: px,
      height: px,
      whiteSpace: "nowrap",
      wordWrap: "normal",
      direction: "ltr",
      WebkitFontFeatureSettings: "'liga'",
      WebkitFontSmoothing: "antialiased",
      MozOsxFontSmoothing: "grayscale",
      textRendering: "optimizeLegibility",
      fontVariationSettings: `'FILL' ${f}, 'wght' ${w}, 'GRAD' ${g}, 'opsz' ${op}`,
      ...(color ? { color } : null),
      flexShrink: 0,
      // Kill any inherited filter/text-shadow that made icons look "shadowed"
      filter: "none",
      textShadow: "none",
      ...style,
    };

    return (
      <span ref={ref} aria-hidden="true" className={`material-symbols-rounded${className ? ` ${className}` : ""}`} style={merged} {...rest}>
        {symbolName}
      </span>
    );
  });
  Comp.displayName = `Icon(${symbolName})`;
  return Comp;
}

// Map Lucide names → Material Symbols ligature names. All outlined by default.
export const Activity = makeIcon("monitor_heart");
export const AlertCircle = makeIcon("error");
export const AlertTriangle = makeIcon("warning");
export const ArrowDown = makeIcon("arrow_downward");
export const ArrowDownUp = makeIcon("swap_vert");
export const ArrowLeft = makeIcon("arrow_back");
export const ArrowRight = makeIcon("arrow_forward");
export const ArrowRightLeft = makeIcon("swap_horiz");
export const ArrowUp = makeIcon("arrow_upward");
export const Bell = makeIcon("notifications");
export const BellRing = makeIcon("notifications_active");
export const Building2 = makeIcon("apartment");
export const Cake = makeIcon("cake");
export const Calculator = makeIcon("calculate");
export const Calendar = makeIcon("calendar_month");
export const CalendarDays = makeIcon("calendar_month");
export const Camera = makeIcon("photo_camera");
export const Check = makeIcon("check");
export const CheckCheck = makeIcon("done_all");
export const CheckCircle = makeIcon("check_circle");
export const CheckCircle2 = makeIcon("check_circle");
export const ChevronDown = makeIcon("keyboard_arrow_down");
export const ChevronLeft = makeIcon("keyboard_arrow_left");
export const ChevronRight = makeIcon("keyboard_arrow_right");
export const ChevronUp = makeIcon("keyboard_arrow_up");
export const Circle = makeIcon("radio_button_unchecked");
export const Clock = makeIcon("schedule");
export const Coffee = makeIcon("coffee");
export const Copy = makeIcon("content_copy");
export const Dot = makeIcon("fiber_manual_record");
export const Download = makeIcon("download");
export const Droplets = makeIcon("local_drink");
export const ExternalLink = makeIcon("open_in_new");
export const Eye = makeIcon("visibility");
export const EyeOff = makeIcon("visibility_off");
export const FileCode = makeIcon("code_blocks");
export const FileText = makeIcon("description");
export const Fingerprint = makeIcon("fingerprint");
export const FolderOpen = makeIcon("folder_open");
export const Fuel = makeIcon("local_gas_station");
export const Globe = makeIcon("language");
export const GripVertical = makeIcon("drag_indicator");
export const Hash = makeIcon("tag");
export const Heart = makeIcon("favorite");
export const Home = makeIcon("home");
export const Info = makeIcon("info");
export const Key = makeIcon("key");
export const Loader2 = React.forwardRef<HTMLSpanElement, IconProps>(function Loader(props, ref) {
  const Inner = makeIcon("progress_activity");
  const { className = "", ...rest } = props;
  return <Inner ref={ref} className={`animate-spin ${className}`} {...rest} />;
}) as ReturnType<typeof makeIcon>;
export const Lock = makeIcon("lock");
export const Mail = makeIcon("mail");
export const MapPin = makeIcon("location_on");
export const Monitor = makeIcon("desktop_windows");
export const Moon = makeIcon("dark_mode");
export const MoreHorizontal = makeIcon("more_horiz");
export const Network = makeIcon("hub");
export const Palette = makeIcon("palette");
export const PanelLeft = makeIcon("dock_to_right");
export const Pause = makeIcon("pause");
export const Pencil = makeIcon("edit");
export const Percent = makeIcon("percent");
export const Pipette = makeIcon("colorize");
export const Play = makeIcon("play_arrow");
export const Plus = makeIcon("add");
export const QrCode = makeIcon("qr_code_2");
export const Radar = makeIcon("radar");
export const Radio = makeIcon("radio");
export const RadioTower = makeIcon("cell_tower");
export const SkipBack = makeIcon("skip_previous");
export const SkipForward = makeIcon("skip_next");
export const Volume2 = makeIcon("volume_up");
export const VolumeX = makeIcon("volume_off");

export const RefreshCw = makeIcon("refresh");
export const Route = makeIcon("route");
export const Save = makeIcon("save");
export const Search = makeIcon("search");
export const Send = makeIcon("send");
export const Server = makeIcon("dns");
export const Settings = makeIcon("settings");
export const Shield = makeIcon("shield");
export const ShieldCheck = makeIcon("verified_user");
export const ShieldX = makeIcon("gpp_bad");
export const Shuffle = makeIcon("shuffle");
export const Sparkles = makeIcon("auto_awesome");
export const Star = makeIcon("star");
export const Sun = makeIcon("light_mode");
export const Trash2 = makeIcon("delete");
export const TrendingUp = makeIcon("trending_up");
export const Trophy = makeIcon("trophy");
export const Upload = makeIcon("upload");
export const User = makeIcon("person");
export const UserCircle = makeIcon("account_circle");
export const Vote = makeIcon("how_to_vote");
export const Wifi = makeIcon("wifi");
export const WifiOff = makeIcon("wifi_off");
export const Wrench = makeIcon("build");
export const X = makeIcon("close");
export const XCircle = makeIcon("cancel");

// Additional aliases used across the app
export const BellOff = makeIcon("notifications_off");
export const TrendingDown = makeIcon("trending_down");
export const Image = makeIcon("image");
export const ImageIcon = makeIcon("image");
export const Zap = makeIcon("bolt");
export const ScanLine = makeIcon("qr_code_scanner");
export const RotateCcw = makeIcon("undo");
export const Link2 = makeIcon("link");
export const Layers = makeIcon("layers");
export const Binary = makeIcon("data_object");
export const FileCheck = makeIcon("task");
export const Coins = makeIcon("payments");
export const Ruler = makeIcon("straighten");
export const Languages = makeIcon("translate");
export const BarChart3 = makeIcon("bar_chart");
export const Users = makeIcon("group");
export const List = makeIcon("list");
export const MessageSquare = makeIcon("chat");
export const MessageCircle = makeIcon("chat_bubble");
export const MessageSquarePlus = makeIcon("rate_review");
export const LogIn = makeIcon("login");
export const LogOut = makeIcon("logout");
export const Share2 = makeIcon("share");
export const Bike = makeIcon("two_wheeler");
export const Car = makeIcon("directions_car");
export const Truck = makeIcon("local_shipping");

// Common type alias used throughout the codebase
export type LucideIcon = ReturnType<typeof makeIcon>;

// Generic fallback for any icon not listed above (keeps app from crashing
// if a new lucide import is added). Renders a neutral square icon.
export const __fallback = makeIcon("crop_square");

// Re-export common type
export type { IconProps as LucideProps };
