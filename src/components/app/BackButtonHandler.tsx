import { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { App as CapacitorApp } from "@capacitor/app";
import { toast } from "@/components/ui/use-toast";
import { haptic } from "@/lib/haptics";

/**
 * Centralised hardware back-button handler.
 *
 * Registers a SINGLE Capacitor listener for the lifetime of the app and uses
 * refs for the current pathname / overlay state. This avoids the
 * tear-down-and-re-add-on-every-route-change pattern, which caused:
 *   - Lost back presses while the listener was being re-attached.
 *   - Double navigation when another listener (useBackButton) was also active.
 *   - Stale closures where the previous pathname was used to decide the action.
 */
export function BackButtonHandler({ isOverlayVisible }: { isOverlayVisible: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();

  const pathRef = useRef(location.pathname);
  const overlayRef = useRef(isOverlayVisible);
  const lastBackRef = useRef(0);
  const navigateRef = useRef(navigate);

  // Keep refs in sync without re-registering the native listener.
  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    overlayRef.current = isOverlayVisible;
  }, [isOverlayVisible]);

  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useEffect(() => {
    let handler: { remove: () => void } | null = null;
    let cancelled = false;

    (async () => {
      const h = await CapacitorApp.addListener("backButton", ({ canGoBack }) => {
        // Ignore presses while splash / onboarding overlay is on top.
        if (overlayRef.current) return;

        const path = pathRef.current;
        const isHome = path === "/" || path === "";

        if (!isHome) {
          // In-app navigation. Prefer browser history when available so the
          // user lands exactly where they came from; fall back to "/".
          haptic.light();
          if (canGoBack && window.history.length > 1) {
            navigateRef.current(-1);
          } else {
            navigateRef.current("/", { replace: true });
          }
          return;
        }

        // On home: double-press to exit.
        const now = Date.now();
        if (now - lastBackRef.current < 2000) {
          haptic.notification();
          CapacitorApp.exitApp();
        } else {
          lastBackRef.current = now;
          haptic.heavy();
          toast({ title: "Press back again to exit" });
        }
      });

      if (cancelled) {
        h.remove();
      } else {
        handler = h;
      }
    })();

    return () => {
      cancelled = true;
      if (handler) handler.remove();
    };
  }, []); // register exactly once

  return null;
}
