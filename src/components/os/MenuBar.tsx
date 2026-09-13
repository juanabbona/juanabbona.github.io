import { useEffect, useId, useRef, useState } from "react";
import { CloudSun, Home, Moon, Sun, Sunset } from "lucide-react";
import { WanciOSIcon } from "../../os/apps/icons";
import {
  dayPhaseForHour,
  formatUruguayClock,
  formatWorldClockRow,
  localHourInZone,
  URUGUAY_TZ,
  WORLD_CLOCKS,
  type DayPhase,
} from "../../os/clock/world";
import {
  appDisplayName,
  menusForApp,
  type MenuActionId,
  type MenuDefinition,
} from "../../os/menu/menus";
import type { AppId } from "../../os/wm/state";
import { GlassMenuItem, GlassMenuPanel, useGlassMenuInk } from "./GlassMenu";
import { useMenuPresence } from "./useMenuPresence";

type Props = {
  activeAppId: AppId | null;
  fullscreen?: boolean;
  onMenuAction: (action: MenuActionId) => void;
};

function phaseIcon(phase: DayPhase) {
  switch (phase) {
    case "dawn":
      return CloudSun;
    case "day":
      return Sun;
    case "dusk":
      return Sunset;
    case "night":
      return Moon;
  }
}

function MenuDropdown({
  menu,
  open,
  browsing,
  onToggle,
  onHoverOpen,
  onAction,
  emphasize,
}: {
  menu: MenuDefinition;
  open: boolean;
  /** True when any menubar menu is already open — hover switches targets. */
  browsing: boolean;
  onToggle: () => void;
  onHoverOpen: () => void;
  onAction: (action: MenuActionId) => void;
  emphasize?: boolean;
}) {
  const { mounted, shown } = useMenuPresence(open);

  return (
    <div className="relative">
      <button
        type="button"
        className={`os-menubar-btn px-1.5 py-0.5 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange ${emphasize ? "font-bold" : "font-semibold"}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={onToggle}
        onMouseEnter={() => {
          if (browsing) onHoverOpen();
        }}
      >
        {menu.label}
      </button>
      {mounted && (
        <GlassMenuPanel
          role="menu"
          animated
          open={shown}
          origin="top"
          className="absolute left-0 top-full z-[10020] mt-0.5 min-w-[12.5rem]"
        >
          {menu.items.map((item) => (
            <GlassMenuItem
              key={item.id}
              id={item.id}
              label={item.label}
              action={item.action}
              disabled={item.disabled}
              onClick={() => {
                if (!item.disabled) onAction(item.action);
              }}
            />
          ))}
        </GlassMenuPanel>
      )}
    </div>
  );
}

export function MenuBar({
  activeAppId,
  fullscreen = false,
  onMenuAction,
}: Props) {
  const [now, setNow] = useState(() => new Date());
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [clockOpen, setClockOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const clockPanelId = useId();
  const ink = useGlassMenuInk();
  const clockPresence = useMenuPresence(clockOpen);
  const browsing = openMenuId != null || clockOpen;

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpenMenuId(null);
        setClockOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const menus = menusForApp(activeAppId);
  const clockLabel = formatUruguayClock(now);

  return (
    <header
      ref={rootRef}
      className={`os-title-bar-glass os-menubar relative z-[10000] flex h-8 shrink-0 items-center gap-1 px-2 text-xs font-semibold select-none ${fullscreen ? "is-fullscreen" : ""}`}
      role="menubar"
    >
      <button
        type="button"
        className="os-menubar-btn mr-0.5 flex items-center px-1 py-0.5 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
        aria-label="WanciOS"
        title="WanciOS"
        onClick={() => onMenuAction("about")}
      >
        <WanciOSIcon className="h-4 w-4" />
      </button>
      {activeAppId == null ? (
        <span className="px-1.5 py-0.5 font-bold">{appDisplayName(null)}</span>
      ) : (
        menus.map((menu, index) => (
          <MenuDropdown
            key={menu.id}
            menu={menu}
            emphasize={index === 0}
            open={openMenuId === menu.id}
            browsing={browsing}
            onToggle={() => {
              setClockOpen(false);
              setOpenMenuId((id) => (id === menu.id ? null : menu.id));
            }}
            onHoverOpen={() => {
              setClockOpen(false);
              setOpenMenuId(menu.id);
            }}
            onAction={(action) => {
              setOpenMenuId(null);
              setClockOpen(false);
              onMenuAction(action);
            }}
          />
        ))
      )}
      <div className="relative ml-auto">
        <button
          type="button"
          className="os-menubar-btn px-1.5 py-0.5 tabular-nums focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
          aria-expanded={clockOpen}
          aria-controls={clockPanelId}
          aria-label={`Uruguay time ${clockLabel}`}
          title="Uruguay (Montevideo) time"
          onClick={() => {
            setOpenMenuId(null);
            setClockOpen((v) => !v);
          }}
          onMouseEnter={() => {
            if (browsing) {
              setOpenMenuId(null);
              setClockOpen(true);
            }
          }}
        >
          {clockLabel}
        </button>
        {clockPresence.mounted && (
          <GlassMenuPanel
            id={clockPanelId}
            role="dialog"
            aria-label="World clocks"
            animated
            open={clockPresence.shown}
            origin="top"
            className="absolute right-0 top-full z-[10020] mt-1 w-[18.5rem] p-2"
          >
            <div className="mb-1.5 flex items-center gap-2 px-2 py-1">
              <span
                className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: ink.muted }}
              >
                World clocks
              </span>
              <span
                className="h-px flex-1"
                style={{ background: ink.separator }}
                aria-hidden
              />
            </div>
            <ul className="flex flex-col gap-0.5">
              {WORLD_CLOCKS.map((city) => {
                const row = formatWorldClockRow(now, city.timeZone);
                const phase = dayPhaseForHour(
                  localHourInZone(now, city.timeZone),
                );
                const PhaseIcon = phaseIcon(phase);
                const isHome = city.timeZone === URUGUAY_TZ;

                return (
                  <li key={city.id}>
                    <div
                      className="flex items-center gap-2.5 rounded-[10px] px-2 py-2"
                      style={isHome ? { background: ink.hover } : undefined}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                        style={{
                          background: isHome
                            ? "rgba(245, 160, 122, 0.35)"
                            : "rgba(61, 44, 46, 0.06)",
                          color: ink.fg,
                        }}
                        aria-hidden
                      >
                        {isHome ? (
                          <Home className="h-3.5 w-3.5" strokeWidth={1.75} />
                        ) : (
                          <PhaseIcon
                            className="h-3.5 w-3.5"
                            strokeWidth={1.75}
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[13px] font-semibold leading-tight">
                            {city.label}
                          </span>
                          {isHome && (
                            <span
                              className="rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
                              style={{
                                background: "rgba(245, 160, 122, 0.45)",
                                color: ink.fg,
                              }}
                            >
                              Home
                            </span>
                          )}
                        </span>
                        <span
                          className="mt-0.5 block text-[11px] leading-tight"
                          style={{ color: ink.muted }}
                        >
                          {row.date}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums text-[13px] font-semibold tracking-tight">
                        {row.time}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </GlassMenuPanel>
        )}
      </div>
    </header>
  );
}
