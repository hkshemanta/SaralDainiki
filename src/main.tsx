import "./lib/firebase"; // Initialize Firebase before anything else
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerSW } from "virtual:pwa-register";

createRoot(document.getElementById("root")!).render(<App />);

// Register service worker with update prompt
const updateSW = registerSW({
  onNeedRefresh() {
    // Show a toast-like prompt at the bottom of the screen
    const container = document.createElement("div");
    container.id = "sw-update-toast";
    container.style.cssText =
      "position:fixed;bottom:80px;left:50%;transform:translateX(-50%);z-index:9999;" +
      "background:hsl(var(--primary));color:hsl(var(--primary-foreground));" +
      "padding:12px 20px;border-radius:12px;display:flex;align-items:center;gap:12px;" +
      "box-shadow:0 8px 32px rgba(0,0,0,0.3);font-size:14px;font-family:inherit;" +
      "animation:slideUp .3s cubic-bezier(0.22,1,0.36,1)";

    container.innerHTML = `
      <span>New version available!</span>
      <button id="sw-update-btn" style="background:hsl(var(--primary-foreground));color:hsl(var(--primary));
        border:none;padding:6px 14px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px">
        Update
      </button>
      <button id="sw-dismiss-btn" style="background:transparent;color:hsl(var(--primary-foreground));
        border:none;cursor:pointer;font-size:18px;line-height:1;padding:4px">✕</button>
    `;

    document.body.appendChild(container);

    document.getElementById("sw-update-btn")?.addEventListener("click", () => {
      updateSW(true);
    });
    document.getElementById("sw-dismiss-btn")?.addEventListener("click", () => {
      container.remove();
    });
  },
  onOfflineReady() {
    // App ready for offline use
  },
});
