import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Search } from "lucide-react";
import { appTitle, useLocale } from "../../../os/i18n";
import { runTerminalCommand } from "../../../os/terminal/commands";
import { bookmarks } from "../../../os/browser/bookmarks";
import { runSearch, type SearchHit } from "../../../os/search/search";
import type { AppId } from "../../../os/wm/state";
import { handleContextMenu, useContextMenu } from "../ContextMenu";

type TerminalProps = {
  focused?: boolean;
  focusEpoch?: number;
  onOpenApp: (appId: AppId, title?: string) => void;
  onShutdown?: () => void;
  onReboot?: () => void;
};

const PROMPT = "juan@WanciOS ~ %";

export function TerminalApp({
  focused = true,
  focusEpoch = 0,
  onOpenApp,
  onShutdown,
  onReboot,
}: TerminalProps) {
  const { t } = useLocale();
  const { openContextMenu } = useContextMenu();
  const [lines, setLines] = useState<string[]>([
    "Last login: Sat Sep 12 23:20:00 on ttys000",
    "WanciOS Terminal — type `help`",
  ]);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const focusInput = () => {
    inputRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (focused) focusInput();
  }, [focused, focusEpoch]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, value]);

  const runLine = (input: string) => {
    const result = runTerminalCommand(input);
    if (result.lines[0] === "__CLEAR__") {
      setLines([]);
      return;
    }
    const next = [...lines, `${PROMPT} ${input}`];
    for (const line of result.lines) {
      if (line.startsWith("__OPEN__:")) {
        const target = line.slice("__OPEN__:".length) as AppId;
        const allowed: AppId[] = [
          "files",
          "terminal",
          "browser",
          "store",
          "search",
          "photos",
        ];
        if (allowed.includes(target)) {
          onOpenApp(target, appTitle(t, target));
        }
        next.push(`opened ${target}`);
      } else if (line === "__SHUTDOWN__") {
        onShutdown?.();
      } else if (line === "__REBOOT__") {
        onReboot?.();
      } else {
        next.push(line);
      }
    }
    setLines(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const input = value;
      setValue("");
      runLine(input);
    }
  };

  return (
    <div
      ref={scrollRef}
      className="h-full cursor-text overflow-auto bg-black/75 px-2 py-1.5 font-mono text-[13px] leading-snug text-[#d8f5e4]"
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).closest("input")) return;
        e.preventDefault();
        focusInput();
      }}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest("input")) return;
        handleContextMenu(e, openContextMenu, [
          {
            kind: "item",
            id: "clear",
            label: t("terminal.clearScrollback"),
            onSelect: () => setLines([]),
          },
          {
            kind: "item",
            id: "help",
            label: t("terminal.showHelp"),
            onSelect: () => {
              setLines((prev) => [
                ...prev,
                `${PROMPT} help`,
                ...runTerminalCommand("help").lines,
              ]);
            },
          },
        ]);
      }}
    >
      {lines.map((line, i) => (
        <div key={`${i}-${line.slice(0, 24)}`} className="whitespace-pre-wrap break-all">
          {line}
        </div>
      ))}
      <div className="flex min-w-0 items-baseline">
        <span className="shrink-0 select-none">{PROMPT}&nbsp;</span>
        <label className="relative min-w-0 flex-1">
          <span className="pointer-events-none invisible whitespace-pre font-mono text-[13px] leading-snug" aria-hidden>
            {value || " "}
          </span>
          <input
            ref={inputRef}
            className="os-terminal-input absolute inset-0 w-full bg-transparent font-mono text-[13px] leading-snug text-[#d8f5e4] outline-none"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label={t("terminal.inputAria")}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
          />
          {focused && (
            <span
              className="os-terminal-caret pointer-events-none absolute top-0 font-mono text-[13px] leading-snug"
              style={{ left: `calc(${value.length}ch)` }}
              aria-hidden
            />
          )}
        </label>
      </div>
    </div>
  );
}

export function BrowserApp() {
  const { t } = useLocale();
  const { openContextMenu } = useContextMenu();
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="os-bevel bg-os-platinum px-2 py-1.5 text-sm font-medium text-brand-brown">
        {t("browser.bookmarks")}
      </div>
      <ul className="space-y-1">
        {bookmarks.map((b) => (
          <li key={b.title}>
            <a
              className="text-sm font-medium text-os-title-blue underline underline-offset-2"
              href={b.url}
              target={b.external ? "_blank" : undefined}
              rel={b.external ? "noreferrer" : undefined}
              onContextMenu={(e) =>
                handleContextMenu(e, openContextMenu, [
                  {
                    kind: "item",
                    id: "open",
                    label: t("browser.open"),
                    onSelect: () =>
                      window.open(
                        b.url,
                        b.external ? "_blank" : "_self",
                        b.external ? "noopener,noreferrer" : undefined,
                      ),
                  },
                  {
                    kind: "item",
                    id: "copy",
                    label: t("browser.copyUrl"),
                    onSelect: () => {
                      void navigator.clipboard?.writeText(b.url);
                    },
                  },
                ])
              }
            >
              {b.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

type SearchProps = {
  open: boolean;
  onLaunchApp: (appId: AppId, title?: string) => void;
  onOpenFile: (id: string) => void;
  onOpenStore: (slug: string) => void;
  onClose: () => void;
};

export function SearchOverlay({
  open,
  onLaunchApp,
  onOpenFile,
  onOpenStore,
  onClose,
}: SearchProps) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHits(runSearch(query, t));
    setIndex(0);
  }, [query, t]);

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  const activate = (hit: SearchHit) => {
    if (hit.kind === "app") {
      if (hit.appId === "search") return;
      onLaunchApp(hit.appId, hit.title);
    } else if (hit.kind === "store") {
      onOpenStore(hit.slug);
    } else {
      onOpenFile(hit.id);
    }
    onClose();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, Math.max(hits.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && hits[index]) {
      e.preventDefault();
      activate(hits[index]!);
    }
  };

  const hitKey = (hit: SearchHit) => {
    if (hit.kind === "app") return `app-${hit.appId}`;
    if (hit.kind === "store") return `store-${hit.slug}`;
    return `file-${hit.id}`;
  };

  const hitLabel = (hit: SearchHit) => {
    if (hit.kind === "app") return t("search.kind.app", { title: hit.title });
    if (hit.kind === "store") return t("search.kind.store", { title: hit.title });
    return t("search.kind.file", { name: hit.name });
  };

  return (
    <div
      className={`os-search-backdrop absolute inset-0 z-[10040] flex items-start justify-center pt-[16vh] ${open ? "is-open" : "is-closed"}`}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`os-search-panel w-[min(34rem,92vw)] px-1 py-1 ${open ? "is-open" : "is-closed"}`}
        role="search"
        aria-label={t("search.aria")}
      >
        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-brown/70"
            strokeWidth={2.25}
            aria-hidden
          />
          <input
            ref={inputRef}
            className="os-search-input w-full py-[0.65625rem] pl-10 pr-4 text-base outline-none"
            placeholder={t("search.placeholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label={t("search.aria")}
          />
        </label>
        {(query || hits.length > 0) && (
          <ul
            className="os-search-results mx-1 mb-1 max-h-64 overflow-auto"
            role="listbox"
          >
            {hits.length === 0 && query && (
              <li className="px-3 py-2.5 text-sm text-brand-brown/75">
                {t("search.noResults")}
              </li>
            )}
            {hits.map((hit, i) => (
              <li key={hitKey(hit)}>
                <button
                  type="button"
                  role="option"
                  aria-selected={i === index}
                  className={`os-search-hit flex w-full px-3 py-2.5 text-left text-sm ${i === index ? "is-active" : ""}`}
                  onClick={() => activate(hit)}
                >
                  {hitLabel(hit)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
