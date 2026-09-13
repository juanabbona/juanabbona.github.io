import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { runTerminalCommand } from "../../../os/terminal/commands";
import { bookmarks } from "../../../os/browser/bookmarks";
import { runSearch, type SearchHit } from "../../../os/search/search";
import type { AppId } from "../../../os/wm/state";
import { handleContextMenu, useContextMenu } from "../ContextMenu";

type TerminalProps = {
  focused?: boolean;
  focusEpoch?: number;
  onOpenApp: (appId: AppId, title: string) => void;
};

const PROMPT = "juan@WanciOS ~ %";

export function TerminalApp({
  focused = true,
  focusEpoch = 0,
  onOpenApp,
}: TerminalProps) {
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
        const target = line.slice("__OPEN__:".length);
        const map: Record<string, { appId: AppId; title: string }> = {
          files: { appId: "files", title: "Files" },
          terminal: { appId: "terminal", title: "Terminal" },
          browser: { appId: "browser", title: "Browser" },
          store: { appId: "store", title: "Store" },
          search: { appId: "search", title: "Search" },
          photos: { appId: "photos", title: "Photos" },
        };
        const hit = map[target];
        if (hit) onOpenApp(hit.appId, hit.title);
        next.push(`opened ${target}`);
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
        // Keep selection working if user is selecting text; otherwise focus prompt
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
            label: "Clear Scrollback",
            onSelect: () => setLines([]),
          },
          {
            kind: "item",
            id: "help",
            label: "Show Help",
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
        <input
          ref={inputRef}
          className="min-w-0 flex-1 bg-transparent caret-[#d8f5e4] text-[#d8f5e4] outline-none"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Terminal input"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
        />
      </div>
    </div>
  );
}

export function BrowserApp() {
  const { openContextMenu } = useContextMenu();
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="os-bevel bg-os-platinum px-2 py-1.5 text-sm font-medium text-brand-brown">
        Bookmarks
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
                    label: "Open",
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
                    label: "Copy URL",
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
  onLaunchApp: (appId: AppId, title: string) => void;
  onOpenFile: (id: string) => void;
  onOpenStore: (slug: string) => void;
  onClose: () => void;
};

export function SearchOverlay({
  onLaunchApp,
  onOpenFile,
  onOpenStore,
  onClose,
}: SearchProps) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setHits(runSearch(query));
    setIndex(0);
  }, [query]);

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
    if (hit.kind === "app") return `App · ${hit.title}`;
    if (hit.kind === "store") return `Store · ${hit.title}`;
    return `File · ${hit.name}`;
  };

  return (
    <div
      className="absolute inset-0 z-[10040] flex items-start justify-center bg-black/25 pt-[18vh]"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="os-bevel w-[min(32rem,90vw)] bg-os-platinum-light p-2 shadow-xl"
        role="search"
        aria-label="Search"
      >
        <input
          className="os-bevel-inset w-full bg-os-platinum-light px-3 py-2.5 text-base text-brand-brown outline-none focus:ring-2 focus:ring-brand-orange"
          placeholder="Search apps, files, and store…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Search"
          autoFocus
        />
        {(query || hits.length > 0) && (
          <ul
            className="os-bevel-inset mt-2 max-h-64 overflow-auto bg-os-platinum-light"
            role="listbox"
          >
            {hits.length === 0 && query && (
              <li className="px-3 py-2 text-sm text-brand-brown/80">No results</li>
            )}
            {hits.map((hit, i) => (
              <li key={hitKey(hit)}>
                <button
                  type="button"
                  role="option"
                  aria-selected={i === index}
                  className={`flex w-full px-3 py-2 text-left text-sm ${i === index ? "bg-brand-orange-light" : "hover:bg-os-platinum"}`}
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
