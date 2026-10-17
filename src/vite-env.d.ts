/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

// `lucide-react` is no longer installed. The Vite alias rewrites every
// `lucide-react` import to `src/lib/icon-shim.tsx` (Material Symbols).
// Re-declare the module so TypeScript resolves it to the shim.
declare module "lucide-react" {
  export * from "@/lib/icon-shim";
  export type { LucideProps } from "@/lib/icon-shim";
}
