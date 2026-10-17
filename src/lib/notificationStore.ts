export type NotificationType = "update" | "new-tool" | "info";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  time: string;
  timestamp: number;
  read: boolean;
}

const READ_KEY = "notifications_read";
const CACHE_KEY = "notifications_cache";
const EVENT_NAME = "app-notifications-updated";

function safeParse<T>(value: string | null, fallback: T): T {
  try {
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

const getReadIds = (): Set<string> => {
  return new Set(safeParse<string[]>(localStorage.getItem(READ_KEY), []));
};

const saveReadIds = (ids: Set<string>) => {
  localStorage.setItem(READ_KEY, JSON.stringify([...ids]));
};

export const emitNotificationsUpdated = () => {
  window.dispatchEvent(new Event(EVENT_NAME));
};

export const subscribeNotifications = (callback: () => void) => {
  window.addEventListener(EVENT_NAME, callback);
  return () => window.removeEventListener(EVENT_NAME, callback);
};

export const fetchNotifications = async (): Promise<AppNotification[]> => {
  try {
    const res = await fetch("https://api.hemantaphuyal.com/api/notification.json", {
      cache: "no-cache",
    });
    if (!res.ok) throw new Error("Failed to fetch");
    const json = await res.json();
    const readIds = getReadIds();

    const notifications: AppNotification[] = (json.notifications || json || []).map((n: Record<string, unknown> & { id?: string; type?: string; title?: string; content?: string; message?: string; link?: string; date?: string; time?: string; timestamp?: number }) => ({
      id: n.id || String(Date.now() + Math.random()),
      type: n.type || "info",
      title: n.title || "",
      message: n.content || n.message || "",
      link: n.link || "",
      time: n.date || n.time || "",
      timestamp: n.timestamp || new Date(n.date || Date.now()).getTime(),
      read: readIds.has(n.id),
    }));

    notifications.sort((a, b) => b.timestamp - a.timestamp);
    localStorage.setItem(CACHE_KEY, JSON.stringify(notifications));
    return notifications;
  } catch {
    return safeParse<AppNotification[]>(localStorage.getItem(CACHE_KEY), []);
  }
};

export const getNotifications = (): AppNotification[] => {
  return safeParse<AppNotification[]>(localStorage.getItem(CACHE_KEY), []);
};

export const markAsRead = (id: string) => {
  const readIds = getReadIds();
  readIds.add(id);
  saveReadIds(readIds);

  const list = getNotifications().map((n) =>
    n.id === id ? { ...n, read: true } : n
  );
  localStorage.setItem(CACHE_KEY, JSON.stringify(list));
  emitNotificationsUpdated();
};

export const markAllRead = () => {
  const list = getNotifications();
  const readIds = getReadIds();
  list.forEach((n) => readIds.add(n.id));
  saveReadIds(readIds);

  const updated = list.map((n) => ({ ...n, read: true }));
  localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
  emitNotificationsUpdated();
};
