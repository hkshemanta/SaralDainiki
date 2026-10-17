import { useEffect, useState } from "react";
import { Bell, Sparkles, Wrench, Info, CheckCheck, Loader2, ExternalLink } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import {
  fetchNotifications,
  subscribeNotifications,
  markAsRead,
  markAllRead,
  AppNotification,
} from "@/lib/notificationStore";
import { Browser } from "@capacitor/browser";

const iconMap = {
  update: Sparkles,
  "new-tool": Wrench,
  info: Info,
};

const colorMap = {
  update: "bg-primary/10 text-primary",
  "new-tool": "bg-accent/10 text-accent",
  info: "bg-muted text-muted-foreground",
};

export default function Notifications() {
  const { t } = useApp();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await fetchNotifications();
    setNotifications(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const unsub = subscribeNotifications(() => {
      // Re-read from cache on local updates (mark read)
      import("@/lib/notificationStore").then(m => setNotifications(m.getNotifications()));
    });
    return () => unsub();
  }, []);

  const handleClick = async (notification: AppNotification) => {
    markAsRead(notification.id);
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    
    if (notification.link) {
      try {
        await Browser.open({ url: notification.link });
      } catch {
        window.open(notification.link, "_blank");
      }
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="px-4 py-6 animate-page-enter">
      {notifications.length > 0 && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                {unreadCount} new
              </span>
            )}
          </div>
          <button onClick={() => { markAllRead(); setNotifications(prev => prev.map(n => ({ ...n, read: true }))); }}
            className="px-3 py-2 rounded-lg bg-surface border border-border text-xs font-medium text-foreground flex items-center gap-1 touch-feedback">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
          <p className="text-sm text-muted-foreground">Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
            <Bell className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-1">No Notifications</h3>
          <p className="text-sm text-muted-foreground text-center">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification, index) => {
            const Icon = iconMap[notification.type] || Info;
            return (
              <div
                key={notification.id}
                onClick={() => handleClick(notification)}
                className={`p-4 rounded-lg bg-card border border-border transition-all duration-300 cursor-pointer touch-feedback ${
                  !notification.read ? "border-l-2 border-l-primary" : ""
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorMap[notification.type] || "bg-muted"}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-sm font-medium ${!notification.read ? "text-foreground" : "text-muted-foreground"}`}>
                        {notification.title}
                      </h4>
                      {!notification.read && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notification.message}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-muted-foreground/60">{notification.time}</span>
                      {notification.link && (
                        <span className="text-[10px] text-primary flex items-center gap-0.5">
                          <ExternalLink className="w-3 h-3" /> Open
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
