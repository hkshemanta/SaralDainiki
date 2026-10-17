import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import rawRadioList from "@/data/radio-list.json";

export interface RadioStation {
  id: string;
  name: string;
  streamUrl: string;
  frequency: number | null;
  address?: string;
  province?: number;
}

export const RADIO_STATIONS: RadioStation[] = (rawRadioList as RadioStation[]).filter(
  (s) => !!s.streamUrl,
);

export const radioLogo = (id: string) => `/radio-logos/${id}.webp`;

const FAV_KEY = "radio_favorites";
const LAST_KEY = "radio_last_station";
const VOL_KEY = "radio_volume";

type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "error";

interface RadioContextValue {
  stations: RadioStation[];
  current: RadioStation | null;
  status: PlayerStatus;
  volume: number;
  favorites: string[];
  play: (station: RadioStation) => void;
  toggle: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  toggleFavorite: (id: string) => void;
}

const RadioContext = createContext<RadioContextValue | undefined>(undefined);

export function RadioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hlsRef = useRef<any>(null);
  const [current, setCurrent] = useState<RadioStation | null>(() => {
    try {
      const id = localStorage.getItem(LAST_KEY);
      return RADIO_STATIONS.find((s) => s.id === id) ?? null;
    } catch {
      return null;
    }
  });
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [volume, setVolumeState] = useState<number>(() => {
    const v = Number(localStorage.getItem(VOL_KEY));
    return Number.isFinite(v) && v > 0 ? Math.min(v, 1) : 1;
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    } catch {
      return [];
    }
  });

  // Lazily create the single shared audio element
  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = "none";
      el.crossOrigin = "anonymous";
      el.volume = volume;
      el.addEventListener("playing", () => setStatus("playing"));
      el.addEventListener("pause", () => setStatus((s) => (s === "idle" ? s : "paused")));
      el.addEventListener("waiting", () => setStatus("loading"));
      el.addEventListener("error", () => setStatus("error"));
      audioRef.current = el;
    }
    return audioRef.current;
  }, [volume]);

  const teardownHls = useCallback(() => {
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {
        /* noop */
      }
      hlsRef.current = null;
    }
  }, []);

  const play = useCallback(
    async (station: RadioStation) => {
      const audio = getAudio();
      setCurrent(station);
      setStatus("loading");
      try {
        localStorage.setItem(LAST_KEY, station.id);
      } catch {
        /* noop */
      }

      teardownHls();
      audio.pause();

      const isHls = /\.m3u8(\?|$)/i.test(station.streamUrl);
      const nativeHls = audio.canPlayType("application/vnd.apple.mpegurl") !== "";

      try {
        if (isHls && !nativeHls) {
          const { default: Hls } = await import("hls.js");
          if (Hls.isSupported()) {
            const hls = new Hls({ enableWorker: true, lowLatencyMode: false });
            hlsRef.current = hls;
            hls.loadSource(station.streamUrl);
            hls.attachMedia(audio);
            hls.on(Hls.Events.ERROR, (_e: unknown, data: any) => {
              if (data?.fatal) setStatus("error");
            });
          } else {
            audio.src = station.streamUrl;
          }
        } else {
          audio.src = station.streamUrl;
        }
        audio.load();
        await audio.play();
        setStatus("playing");
      } catch {
        setStatus("error");
      }
    },
    [getAudio, teardownHls],
  );

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!current) return;
    if (!audio || audio.paused) {
      if (audio && audio.src) {
        audio.play().then(() => setStatus("playing")).catch(() => setStatus("error"));
      } else {
        play(current);
      }
    } else {
      audio.pause();
      setStatus("paused");
    }
  }, [current, play]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    teardownHls();
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setStatus("idle");
    setCurrent(null);
    try {
      localStorage.removeItem(LAST_KEY);
    } catch {
      /* noop */
    }
  }, [teardownHls]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!current) return;
      const idx = RADIO_STATIONS.findIndex((s) => s.id === current.id);
      if (idx < 0) return;
      const nextIdx = (idx + dir + RADIO_STATIONS.length) % RADIO_STATIONS.length;
      play(RADIO_STATIONS[nextIdx]);
    },
    [current, play],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
    try {
      localStorage.setItem(VOL_KEY, String(clamped));
    } catch {
      /* noop */
    }
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const nextFavs = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(nextFavs));
      } catch {
        /* noop */
      }
      return nextFavs;
    });
  }, []);

  // Sticky media notification / lockscreen controls via MediaSession
  useEffect(() => {
    const ms = navigator.mediaSession;
    if (!ms) return;
    if (!current) {
      ms.metadata = null;
      ms.playbackState = "none";
      return;
    }
    const artwork = `${window.location.origin}${radioLogo(current.id)}`;
    try {
      ms.metadata = new MediaMetadata({
        title: current.name,
        artist: current.frequency ? `${current.frequency} MHz` : "Live Radio",
        album: "Saral Dainiki Radio",
        artwork: [
          { src: artwork, sizes: "128x128", type: "image/webp" },
          { src: artwork, sizes: "256x256", type: "image/webp" },
        ],
      });
    } catch {
      /* noop */
    }
    ms.playbackState = status === "playing" ? "playing" : "paused";
    const handlers: [MediaSessionAction, (() => void) | null][] = [
      ["play", () => toggle()],
      ["pause", () => toggle()],
      ["stop", () => stop()],
      ["nexttrack", () => next()],
      ["previoustrack", () => prev()],
      ["seekbackward", null],
      ["seekforward", null],
      ["seekto", null],
    ];
    handlers.forEach(([action, handler]) => {
      try {
        ms.setActionHandler(action, handler as any);
      } catch {
        /* unsupported action */
      }
    });
  }, [current, status, toggle, stop, next, prev]);

  useEffect(() => () => teardownHls(), [teardownHls]);

  const value = useMemo(
    () => ({
      stations: RADIO_STATIONS,
      current,
      status,
      volume,
      favorites,
      play,
      toggle,
      stop,
      next,
      prev,
      setVolume,
      toggleFavorite,
    }),
    [current, status, volume, favorites, play, toggle, stop, next, prev, setVolume, toggleFavorite],
  );

  return <RadioContext.Provider value={value}>{children}</RadioContext.Provider>;
}

export function useRadio() {
  const ctx = useContext(RadioContext);
  if (!ctx) throw new Error("useRadio must be used within RadioProvider");
  return ctx;
}
