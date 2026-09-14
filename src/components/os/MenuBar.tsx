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
  LOCALE_LABEL,
  LOCALES,
  intlLocale,
  useLocale,
  type Locale,
} from "../../os/i18n";
import {
  appDisplayName,
  menusForApp,
  type MenuActionId,
  type MenuDefinition,
} from "../../os/menu/menus";
import type { AppId } from "../../os/wm/state";
import { GlassMenuItem, GlassMenuPanel, GlassMenuSeparator, useGlassMenuInk } from "./GlassMenu";
import { useMenuPresence } from "./useMenuPresence";
import { DESKTOP_MID_RGB, knockoutChipFill } from "../../os/theme/contrast";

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
          className="absolute left-0 top-full z-[10020] mt-2 min-w-[12.5rem]"
        >
          {menu.items.map((item) =>
            item.kind === "separator" ? (
              <GlassMenuSeparator key={item.id} id={item.id} />
            ) : (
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
            ),
          )}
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
  const { locale, setLocale, t } = useLocale();
  const [now, setNow] = useState(() => new Date());
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [clockOpen, setClockOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [systemOpen, setSystemOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const clockPanelId = useId();
  const langPanelId = useId();
  const systemPanelId = useId();
  const ink = useGlassMenuInk();
  const clockPresence = useMenuPresence(clockOpen);
  const langPresence = useMenuPresence(langOpen);
  const systemPresence = useMenuPresence(systemOpen);
  const browsing = openMenuId != null || clockOpen || langOpen || systemOpen;
  const dateLocale = intlLocale(locale);
  const localeChipFill = knockoutChipFill(DESKTOP_MID_RGB);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpenMenuId(null);
        setClockOpen(false);
        setLangOpen(false);
        setSystemOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const menus = menusForApp(activeAppId, t);
  const clockLabel = formatUruguayClock(now, dateLocale);
  const localeCode = LOCALE_LABEL[locale];

  const closeAllMenus = () => {
    setOpenMenuId(null);
    setClockOpen(false);
    setLangOpen(false);
    setSystemOpen(false);
  };

  const pickLocale = (next: Locale) => {
    setLocale(next);
    closeAllMenus();
  };

  return (
    <header
      ref={rootRef}
      className={`os-title-bar-glass os-menubar relative z-[10000] flex h-8 shrink-0 items-center gap-1 px-2 text-xs font-semibold select-none ${fullscreen ? "is-fullscreen" : ""}`}
      role="menubar"
    >
      <div className="relative">
        <button
          type="button"
          className="os-menubar-btn mr-0.5 flex h-5 w-5 items-center justify-center rounded-full p-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
          aria-label="WanciOS"
          title="WanciOS"
          aria-expanded={systemOpen}
          aria-controls={systemPanelId}
          aria-haspopup="menu"
          onClick={() => {
            setOpenMenuId(null);
            setClockOpen(false);
            setLangOpen(false);
            setSystemOpen((v) => !v);
          }}
          onMouseEnter={() => {
            if (browsing) {
              setOpenMenuId(null);
              setClockOpen(false);
              setLangOpen(false);
              setSystemOpen(true);
            }
          }}
        >
          <WanciOSIcon className="h-4 w-4" />
        </button>
        {systemPresence.mounted && (
          <GlassMenuPanel
            id={systemPanelId}
            role="menu"
            aria-label="WanciOS"
            animated
            open={systemPresence.shown}
            origin="top"
            className="absolute left-0 top-full z-[10020] mt-2 min-w-[11rem]"
          >
            <GlassMenuItem
              id="about-wancios"
              action="about-wancios"
              label={t("menu.aboutApp", { name: t("app.wancios") })}
              onClick={() => {
                closeAllMenus();
                onMenuAction("about-wancios");
              }}
            />
            <GlassMenuSeparator id="sep-system" />
            <GlassMenuItem
              id="reboot"
              action="reboot"
              label={t("menu.reboot")}
              onClick={() => {
                closeAllMenus();
                onMenuAction("reboot");
              }}
            />
            <GlassMenuItem
              id="shut-down"
              action="shut-down"
              label={t("menu.shutDown")}
              onClick={() => {
                closeAllMenus();
                onMenuAction("shut-down");
              }}
            />
          </GlassMenuPanel>
        )}
      </div>
      {activeAppId == null ? (
        <span className="px-1.5 py-0.5 font-bold">{appDisplayName(null, t)}</span>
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
              setLangOpen(false);
              setSystemOpen(false);
              setOpenMenuId((id) => (id === menu.id ? null : menu.id));
            }}
            onHoverOpen={() => {
              setClockOpen(false);
              setLangOpen(false);
              setSystemOpen(false);
              setOpenMenuId(menu.id);
            }}
            onAction={(action) => {
              closeAllMenus();
              onMenuAction(action);
            }}
          />
        ))
      )}
      <div className="relative ml-auto flex items-center gap-1">
        <div className="relative">
          <button
            type="button"
            className={`os-locale-chip px-1.5 py-0.5 uppercase tracking-wide focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange ${
              localeChipFill === "#000000" ? "is-dark" : "is-light"
            }`}
            aria-expanded={langOpen}
            aria-controls={langPanelId}
            aria-haspopup="menu"
            aria-label={t("lang.aria", { code: localeCode })}
            title={t("lang.menu")}
            onClick={() => {
              setOpenMenuId(null);
              setClockOpen(false);
              setSystemOpen(false);
              setLangOpen((v) => !v);
            }}
            onMouseEnter={() => {
              if (browsing) {
                setOpenMenuId(null);
                setClockOpen(false);
                setSystemOpen(false);
                setLangOpen(true);
              }
            }}
          >
            {localeCode}
          </button>
          {langPresence.mounted && (
            <GlassMenuPanel
              id={langPanelId}
              role="menu"
              aria-label={t("lang.menu")}
              animated
              open={langPresence.shown}
              origin="top"
              className="absolute right-0 top-full z-[10020] mt-2 min-w-[9rem]"
            >
              {LOCALES.map((code) => {
                const selected = locale === code;
                const name =
                  code === "en" ? t("lang.english") : t("lang.spanish");
                return (
                  <button
                    key={code}
                    type="button"
                    role="menuitem"
                    className="os-glass-menu-item"
                    aria-current={selected ? "true" : undefined}
                    onClick={() => pickLocale(code)}
                  >
                    <span
                      className="os-locale-chip is-dark is-static px-1.5 py-0.5 uppercase tracking-wide"
                      aria-hidden
                    >
                      {LOCALE_LABEL[code]}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-left">
                      {name}
                    </span>
                    {selected ? (
                      <span className="shrink-0 opacity-70" aria-hidden>
                        ✓
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </GlassMenuPanel>
          )}
        </div>
        <div className="relative">
          <button
            type="button"
            className="os-menubar-btn px-1.5 py-0.5 tabular-nums lining-nums focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
            aria-expanded={clockOpen}
            aria-controls={clockPanelId}
            aria-label={t("clock.uruguayAria", { label: clockLabel })}
            title={t("clock.uruguayTitle")}
            onClick={() => {
              setOpenMenuId(null);
              setLangOpen(false);
              setSystemOpen(false);
              setClockOpen((v) => !v);
            }}
            onMouseEnter={() => {
              if (browsing) {
                setOpenMenuId(null);
                setLangOpen(false);
                setSystemOpen(false);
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
              aria-label={t("clock.worldClocks")}
              animated
              open={clockPresence.shown}
              origin="top"
              className="absolute right-0 top-full z-[10020] mt-2 w-[18.5rem] p-2"
            >
              <div className="mb-1.5 flex items-center gap-2 px-2 py-1">
                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: ink.muted }}
                >
                  {t("clock.worldClocks")}
                </span>
                <span
                  className="h-px flex-1"
                  style={{ background: ink.separator }}
                  aria-hidden
                />
              </div>
              <ul className="flex flex-col gap-0.5">
                {WORLD_CLOCKS.map((city) => {
                  const row = formatWorldClockRow(now, city.timeZone, dateLocale);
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
                              {t(city.labelKey)}
                            </span>
                            {isHome && (
                              <span
                                className="rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
                                style={{
                                  background: "rgba(245, 160, 122, 0.45)",
                                  color: ink.fg,
                                }}
                              >
                                {t("clock.home")}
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
                        <span className="shrink-0 tabular-nums lining-nums text-[13px] font-semibold tracking-tight">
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
      </div>
    </header>
  );
}
