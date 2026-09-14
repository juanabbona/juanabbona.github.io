import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Power } from "lucide-react";
import { useLocale } from "../../os/i18n";

type Phase =
  | "shutdown-loading"
  | "bsod"
  | "tv-off"
  | "off"
  | "reboot-loading"
  | "reboot-off"
  | "booting";

type Props = {
  mode?: "shutdown" | "reboot";
  onRestart: () => void;
};

const HOLD_MS = 1800;
const BOOT_MS = 3000;
const SHUTDOWN_LOAD_MS = 1000;
const REBOOT_LOAD_MS = 1000;
const REBOOT_OFF_MS = 1000;
const TV_OFF_MS = 900;
const RING_R = 18;
const RING_C = 2 * Math.PI * RING_R;

/**
 * Shutdown: spinner → BSOD → hold power to CRT-off → click power to boot.
 * Reboot: spinner → black screen → boot spinner → desktop.
 */
export function ShutdownOverlay({ mode = "shutdown", onRestart }: Props) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<Phase>(
    mode === "reboot" ? "reboot-loading" : "shutdown-loading",
  );
  const [progress, setProgress] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const holdingRef = useRef(false);
  const holdStartRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const quickClickRef = useRef(true);

  const stopHoldLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tickHold = useCallback(() => {
    if (!holdingRef.current || holdStartRef.current == null) return;
    const elapsed = performance.now() - holdStartRef.current;
    if (elapsed > 160) quickClickRef.current = false;
    const next = Math.min(1, elapsed / HOLD_MS);
    progressRef.current = next;
    setProgress(next);
    if (next >= 1) {
      holdingRef.current = false;
      stopHoldLoop();
      setPhase("tv-off");
      return;
    }
    rafRef.current = requestAnimationFrame(tickHold);
  }, [stopHoldLoop]);

  const onPowerDown = useCallback(
    (e: ReactPointerEvent) => {
      e.preventDefault();
      if (
        phase === "tv-off" ||
        phase === "booting" ||
        phase === "shutdown-loading" ||
        phase === "reboot-loading" ||
        phase === "reboot-off"
      ) {
        return;
      }

      if (phase === "off") {
        setPhase("booting");
        return;
      }

      quickClickRef.current = true;
      holdingRef.current = true;
      holdStartRef.current = performance.now() - progressRef.current * HOLD_MS;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      stopHoldLoop();
      rafRef.current = requestAnimationFrame(tickHold);
    },
    [phase, stopHoldLoop, tickHold],
  );

  const onPowerUp = useCallback(
    (e: ReactPointerEvent) => {
      if (phase !== "bsod") return;
      holdingRef.current = false;
      stopHoldLoop();
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }

      if (progressRef.current >= 1) return;

      if (quickClickRef.current) {
        setShowHint(true);
      }
      progressRef.current = 0;
      setProgress(0);
      holdStartRef.current = null;
    },
    [phase, stopHoldLoop],
  );

  useEffect(() => {
    if (phase !== "shutdown-loading") return;
    const timer = window.setTimeout(() => setPhase("bsod"), SHUTDOWN_LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "tv-off") return;
    const timer = window.setTimeout(() => setPhase("off"), TV_OFF_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "reboot-loading") return;
    const timer = window.setTimeout(() => setPhase("reboot-off"), REBOOT_LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "reboot-off") return;
    const timer = window.setTimeout(() => setPhase("booting"), REBOOT_OFF_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "booting") return;
    const timer = window.setTimeout(() => onRestart(), BOOT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, onRestart]);

  useEffect(() => () => stopHoldLoop(), [stopHoldLoop]);

  const powerButton = (
    <button
      type="button"
      className="os-shutdown-power relative flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      aria-label={
        phase === "off" || phase === "booting"
          ? t("shutdown.powerOnAria")
          : t("shutdown.powerOffAria")
      }
      onPointerDown={onPowerDown}
      onPointerUp={onPowerUp}
      onPointerCancel={onPowerUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {phase === "bsod" && (
        <svg
          className="pointer-events-none absolute inset-[-4px] h-[40px] w-[40px] -rotate-90"
          viewBox="0 0 40 40"
          aria-hidden
        >
          <circle
            cx="20"
            cy="20"
            r={RING_R}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2.5"
          />
          <circle
            cx="20"
            cy="20"
            r={RING_R}
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            strokeDashoffset={RING_C * (1 - progress)}
          />
        </svg>
      )}
      <Power className="h-4 w-4" strokeWidth={2.25} aria-hidden />
    </button>
  );

  const showSpinner =
    phase === "booting" ||
    phase === "reboot-loading" ||
    phase === "shutdown-loading";

  return (
    <div
      className="os-shutdown-root absolute inset-0 z-[20000] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={
        mode === "reboot" ? t("shutdown.rebooting") : t("shutdown.bsodTitle")
      }
    >
      {(phase === "bsod" || phase === "tv-off") && (
        <div
          className={`os-shutdown-bsod flex h-full w-full flex-col px-[8%] py-[7%] font-mono text-white ${
            phase === "tv-off" ? "os-shutdown-tv-off" : ""
          }`}
        >
          <p className="text-[clamp(3.5rem,12vw,7rem)] leading-none font-light">
            :(
          </p>
          <p className="mt-6 max-w-3xl text-[clamp(1rem,2.4vw,1.35rem)] leading-snug">
            {t("shutdown.bsodBody")}
          </p>
          <p className="mt-4 text-sm text-white/75">{t("shutdown.bsodCode")}</p>
          <div className="mt-auto pt-10" aria-hidden />
          <p className="flex h-8 items-center pr-14 text-xs text-white/55">
            <span className="min-w-0 flex-1">
              {t("shutdown.bsodStop", { code: "WANCI_SHUTDOWN_REQUESTED" })}
            </span>
          </p>
        </div>
      )}

      {showSpinner && (
        <div className="flex h-full w-full items-center justify-center">
          <div
            className="os-shutdown-boot-spinner h-10 w-10 rounded-full border-2 border-white/25 border-t-white"
            aria-label={
              phase === "reboot-loading"
                ? t("shutdown.rebooting")
                : phase === "shutdown-loading"
                  ? t("shutdown.shuttingDown")
                  : t("shutdown.booting")
            }
            role="status"
          />
        </div>
      )}

      {(phase === "bsod" || phase === "off") && (
        <div className="pointer-events-none absolute right-[8%] bottom-[7%] z-10 flex h-8 items-center gap-3">
          {phase === "bsod" && showHint && (
            <p className="max-w-[11rem] text-right text-xs leading-snug text-white">
              {t("shutdown.keepPressing")}
            </p>
          )}
          <div className="pointer-events-auto">{powerButton}</div>
        </div>
      )}
    </div>
  );
}
