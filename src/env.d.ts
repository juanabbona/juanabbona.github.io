/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
/// <reference types="react" />
/// <reference types="react-dom" />

interface Window {
  waveTimeoutRef: ReturnType<typeof setTimeout> | null;
}
