import { z } from "zod";

// ── Input Validators ──────────────────────────────────────────────

const DOMAIN_REGEX = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
const IP_V4_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;
const IP_V6_REGEX = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;

export const hostSchema = z.string()
  .trim()
  .min(1, "Host is required")
  .max(253, "Host too long")
  .transform(v => v.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "").toLowerCase())
  .refine(v => DOMAIN_REGEX.test(v) || IP_V4_REGEX.test(v) || IP_V6_REGEX.test(v), {
    message: "Enter a valid domain or IP address",
  });

export const domainSchema = z.string()
  .trim()
  .min(1, "Domain is required")
  .max(253, "Domain too long")
  .transform(v => v.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "").toLowerCase())
  .refine(v => DOMAIN_REGEX.test(v), {
    message: "Enter a valid domain name (e.g. example.com)",
  });

export const urlSchema = z.string()
  .trim()
  .min(1, "URL is required")
  .max(2048, "URL too long")
  .transform(v => v.startsWith("http") ? v : `https://${v}`)
  .refine(v => {
    try { new URL(v); return true; } catch { return false; }
  }, { message: "Enter a valid URL" });

export const portSchema = z.string()
  .optional()
  .refine(v => {
    if (!v || v === "") return true;
    const n = parseInt(v, 10);
    return !isNaN(n) && n >= 1 && n <= 65535;
  }, { message: "Port must be 1-65535" });

// ── Secure Fetch ──────────────────────────────────────────────────

const FETCH_TIMEOUT = 15_000;

interface SecureFetchOptions {
  method?: "GET" | "POST";
  body?: Record<string, unknown>;
  timeoutMs?: number;
}

export async function secureFetch<T = unknown>(
  url: string,
  options: SecureFetchOptions = {}
): Promise<T> {
  const { method = "POST", body, timeoutMs = FETCH_TIMEOUT } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method,
      headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error((errorData as { error?: string })?.error || `Request failed (${res.status})`);
    }

    const data = await res.json();
    if ((data as { error?: string })?.error) {
      throw new Error((data as { error: string }).error);
    }
    return data as T;
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

// ── Safe localStorage ─────────────────────────────────────────────

export function safeGetItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSetItem(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — fail silently
  }
}
