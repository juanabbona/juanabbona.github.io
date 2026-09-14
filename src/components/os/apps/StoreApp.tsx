import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageCircle,
  Search,
  ShoppingBag,
} from "lucide-react";
import { useLocale } from "../../../os/i18n";
import { buildInquireLinks } from "../../../os/store/inquire";
import {
  getStoreItem,
  listAvailableItems,
  listSoldItems,
  localizedItemFields,
  statusLabel,
  STORE_CATALOG_IS_DEMO,
  STORE_ITEMS,
  type StoreItem,
  type StoreItemStatus,
} from "../../../os/store/items";

type Props = {
  initialSlug?: string | null;
};

type NavTab = "available" | "sold";

function StatusBadge({ status }: { status: StoreItemStatus }) {
  const { locale } = useLocale();
  const available = status === "available";
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
        available
          ? "bg-brand-orange/35 text-brand-brown"
          : "bg-brand-brown/15 text-brand-brown"
      }`}
    >
      {statusLabel(status, locale)}
    </span>
  );
}

function DemoBanner() {
  const { t } = useLocale();
  if (!STORE_CATALOG_IS_DEMO) return null;
  const lead = t("store.demoBannerLead");
  const full = t("store.demoBanner");
  const rest = full.startsWith(lead) ? full.slice(lead.length).trim() : full;
  return (
    <p className="rounded-xl bg-brand-orange/20 px-3 py-2 text-[11px] leading-snug text-brand-brown">
      <span className="font-semibold">{lead}</span>
      {rest ? ` ${rest}` : null}
    </p>
  );
}

function InquireActions({ item }: { item: StoreItem }) {
  const { locale, t } = useLocale();
  const links = buildInquireLinks(item, locale);
  const sold = item.status === "sold";

  return (
    <div className="space-y-2">
      {sold && (
        <p className="text-xs leading-snug text-brand-brown/75">
          {t("store.soldHint")}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {links.telegram && (
          <a
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold shadow-sm hover:brightness-105 ${
              sold
                ? "bg-os-platinum text-brand-brown"
                : "bg-brand-orange text-brand-brown"
            }`}
            href={links.telegram}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} />
            {sold ? t("store.askSimilar") : t("store.inquire")}
          </a>
        )}
        <a
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold shadow-sm hover:brightness-105 ${
            sold || links.telegram
              ? "bg-os-platinum text-brand-brown"
              : "bg-brand-orange text-brand-brown"
          }`}
          href={links.mailto}
        >
          <Mail className="h-3.5 w-3.5" strokeWidth={2} />
          {sold
            ? links.telegram
              ? t("store.email")
              : t("store.askSimilar")
            : links.telegram
              ? t("store.email")
              : t("store.inquire")}
        </a>
      </div>
    </div>
  );
}

function HeroCard({
  item,
  onSelect,
}: {
  item: StoreItem;
  onSelect: (slug: string) => void;
}) {
  const { t } = useLocale();
  const { title, description } = localizedItemFields(item, t);
  return (
    <button
      type="button"
      className="group relative flex min-h-[10.5rem] w-full flex-col justify-end overflow-hidden rounded-2xl text-left shadow-sm ring-1 ring-brand-brown/8 sm:min-h-[12rem]"
      onClick={() => onSelect(item.slug)}
      aria-label={title}
    >
      <img
        src={item.images[0]}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-brown/80 via-brand-brown/30 to-transparent" />
      <div className="relative z-[1] space-y-1 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={item.status} />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">
            Spotlight
          </span>
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {title}
        </h2>
        <p className="max-w-md text-sm text-white/85 line-clamp-2">
          {description}
        </p>
        <p className="pt-0.5 text-sm font-semibold tabular-nums text-white">
          {item.price}
        </p>
      </div>
    </button>
  );
}

function ItemCard({
  item,
  onSelect,
  compact,
}: {
  item: StoreItem;
  onSelect: (slug: string) => void;
  compact?: boolean;
}) {
  const { t } = useLocale();
  const { title } = localizedItemFields(item, t);
  return (
    <button
      type="button"
      className={`group flex text-left ${
        compact
          ? "w-[8.75rem] shrink-0 flex-col"
          : "w-full flex-col sm:flex-row sm:items-center sm:gap-3"
      }`}
      onClick={() => onSelect(item.slug)}
    >
      <span
        className={`relative overflow-hidden rounded-2xl bg-os-platinum shadow-sm ring-1 ring-brand-brown/5 ${
          compact ? "aspect-square w-full" : "aspect-square w-full sm:h-20 sm:w-20 sm:shrink-0"
        } ${item.status === "sold" ? "opacity-80" : ""}`}
      >
        <img
          src={item.images[0]}
          alt={title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
        />
        <span className="absolute left-2 top-2">
          <StatusBadge status={item.status} />
        </span>
      </span>
      <span className={`min-w-0 ${compact ? "mt-2" : "mt-2 sm:mt-0"}`}>
        <span className="block truncate text-[13px] font-semibold leading-tight">
          {title}
        </span>
        <span className="mt-0.5 block text-xs tabular-nums text-brand-brown/70">
          {item.price}
        </span>
      </span>
    </button>
  );
}

function StoreChrome({
  tab,
  onTab,
  query,
  onQuery,
  showBack,
  onBack,
  title,
  showSearch = true,
}: {
  tab: NavTab;
  onTab: (tab: NavTab) => void;
  query: string;
  onQuery: (q: string) => void;
  showBack?: boolean;
  onBack?: () => void;
  title?: string;
  showSearch?: boolean;
}) {
  const { t } = useLocale();
  const tabs: { id: NavTab; label: string }[] = [
    { id: "available", label: t("store.forSale") },
    { id: "sold", label: t("store.sold") },
  ];

  return (
    <header className="shrink-0 border-b border-os-bevel-dark/35 bg-os-window/95 px-3 pb-2.5 pt-2 backdrop-blur-sm">
      <div className={`flex items-center gap-2 ${showSearch || !showBack ? "mb-2" : ""}`}>
        {showBack ? (
          <button
            type="button"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-os-platinum text-brand-brown hover:bg-os-platinum-dark/40"
            aria-label={t("store.back")}
            onClick={onBack}
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.25} />
          </button>
        ) : (
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-orange/35 text-brand-brown">
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold leading-tight">
            {title ?? t("app.store")}
          </p>
          {!showBack && (
            <p className="truncate text-[11px] text-brand-brown/60">
              Garage sale · Montevideo pickup
            </p>
          )}
        </div>
      </div>

      {!showBack && (
        <div
          className="mb-2 flex rounded-full bg-os-platinum/80 p-0.5"
          role="tablist"
          aria-label={t("store.sections")}
        >
          {tabs.map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={tab === tabItem.id}
              className={`flex-1 rounded-full px-2 py-1 text-[11px] font-semibold transition ${
                tab === tabItem.id
                  ? "bg-os-window text-brand-brown shadow-sm"
                  : "text-brand-brown/65 hover:text-brand-brown"
              }`}
              onClick={() => onTab(tabItem.id)}
            >
              {tabItem.label}
            </button>
          ))}
        </div>
      )}

      {showSearch && (
        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-brown/45"
            strokeWidth={2}
            aria-hidden
          />
          <input
            className="os-bevel-inset w-full rounded-full bg-os-platinum-light py-1.5 pl-8 pr-3 text-sm text-brand-brown outline-none placeholder:text-brand-brown/45 focus:ring-2 focus:ring-brand-orange/50"
            placeholder={t("store.searchItems")}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            aria-label={t("store.searchItems")}
          />
        </label>
      )}
    </header>
  );
}

function matchQuery(item: StoreItem, q: string): boolean {
  if (!q) return true;
  const hay =
    `${item.title} ${item.slug} ${item.description} ${item.price}`.toLowerCase();
  return hay.includes(q);
}

function CatalogHome({
  tab,
  query,
  onSelect,
}: {
  tab: NavTab;
  query: string;
  onSelect: (slug: string) => void;
}) {
  const q = query.trim().toLowerCase();
  const available = useMemo(
    () => listAvailableItems().filter((item) => matchQuery(item, q)),
    [q],
  );
  const sold = useMemo(
    () => listSoldItems().filter((item) => matchQuery(item, q)),
    [q],
  );

  if (q) {
    const hits = STORE_ITEMS.filter((item) => matchQuery(item, q));
    if (hits.length === 0) {
      return (
        <div className="px-1 py-10 text-center text-sm text-brand-brown/70">
          No matches for “{query.trim()}”
        </div>
      );
    }
    return (
      <div className="space-y-3">
        <DemoBanner />
        <div className="grid grid-cols-2 gap-3">
          {hits.map((item) => (
            <ItemCard key={item.slug} item={item} onSelect={onSelect} />
          ))}
        </div>
      </div>
    );
  }

  if (tab === "sold") {
    if (sold.length === 0) {
      return (
        <div className="py-10 text-center text-sm text-brand-brown/70">
          Nothing marked sold yet
        </div>
      );
    }
    return (
      <div className="space-y-3">
        <DemoBanner />
        <div className="grid grid-cols-2 gap-3">
          {sold.map((item) => (
            <ItemCard key={item.slug} item={item} onSelect={onSelect} />
          ))}
        </div>
      </div>
    );
  }

  const spotlight = available[0];
  const rest = available.slice(1);

  return (
    <div className="space-y-5">
      <DemoBanner />
      {spotlight ? (
        <HeroCard item={spotlight} onSelect={onSelect} />
      ) : (
        <div className="rounded-2xl bg-os-platinum/70 px-4 py-8 text-center text-sm text-brand-brown/70">
          Nothing for sale right now — check Sold or inquire anyway.
        </div>
      )}
      {rest.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="px-0.5 text-[15px] font-semibold tracking-tight">
            Also for sale
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {rest.map((item) => (
              <ItemCard key={item.slug} item={item} onSelect={onSelect} />
            ))}
          </div>
        </section>
      )}
      {sold.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="px-0.5 text-[15px] font-semibold tracking-tight">
            Recently sold
          </h3>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
            {sold.map((item) => (
              <ItemCard
                key={item.slug}
                item={item}
                onSelect={onSelect}
                compact
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PhotoGallery({ item }: { item: StoreItem }) {
  const { t } = useLocale();
  const { title } = localizedItemFields(item, t);
  const gallery = item.images.filter(Boolean);
  const [index, setIndex] = useState(0);
  const multi = gallery.length > 1;
  const current = gallery[Math.min(index, gallery.length - 1)] ?? gallery[0];

  useEffect(() => {
    setIndex(0);
  }, [item.slug]);

  if (!current) return null;

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-2xl bg-os-platinum">
        <img
          key={current}
          src={current}
          alt={`${title}${multi ? ` — photo ${index + 1}` : ""}`}
          className="aspect-[16/10] w-full object-cover"
        />
        {STORE_CATALOG_IS_DEMO && (
          <span className="absolute right-2 top-2 rounded-full bg-brand-brown/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            Demo photo
          </span>
        )}
        {multi && (
          <>
            <button
              type="button"
              className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-brown shadow"
              aria-label={t("store.prevPhoto")}
              onClick={() =>
                setIndex((i) => (i - 1 + gallery.length) % gallery.length)
              }
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-brown shadow"
              aria-label={t("store.nextPhoto")}
              onClick={() => setIndex((i) => (i + 1) % gallery.length)}
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </>
        )}
      </div>
      {multi && (
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {gallery.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                i === index
                  ? "ring-brand-orange"
                  : "ring-transparent opacity-80 hover:opacity-100"
              }`}
              onClick={() => setIndex(i)}
              aria-label={`${title} photo ${i + 1}`}
            >
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ItemDetail({
  item,
  onBack,
}: {
  item: StoreItem;
  onBack: () => void;
}) {
  const { t } = useLocale();
  const { title, description } = localizedItemFields(item, t);
  return (
    <div className="flex h-full flex-col bg-os-window">
      <StoreChrome
        tab="available"
        onTab={() => onBack()}
        query=""
        onQuery={() => {}}
        showBack
        onBack={onBack}
        title={title}
        showSearch={false}
      />
      <div className="min-h-0 flex-1 space-y-4 overflow-auto p-3 sm:p-4">
        <PhotoGallery item={item} />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight">
                {title}
              </h2>
              <StatusBadge status={item.status} />
            </div>
            <p
              className={`text-lg font-semibold tabular-nums ${
                item.status === "sold"
                  ? "text-brand-brown/55 line-through"
                  : "text-brand-brown"
              }`}
            >
              {item.price}
            </p>
          </div>
          <InquireActions item={item} />
        </div>
        <p className="text-sm leading-relaxed text-brand-brown/90">
          {description}
        </p>
        <p className="text-xs text-brand-brown/55">
          Pickup in Montevideo · cash or transfer · no online checkout
        </p>
      </div>
    </div>
  );
}

export function StoreApp({ initialSlug = null }: Props) {
  const [slug, setSlug] = useState<string | null>(initialSlug);
  const [tab, setTab] = useState<NavTab>("available");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (initialSlug) setSlug(initialSlug);
  }, [initialSlug]);

  const openItem = (next: string) => {
    setQuery("");
    setSlug(next);
  };

  const item = slug ? getStoreItem(slug) : undefined;

  if (item) {
    return <ItemDetail item={item} onBack={() => setSlug(null)} />;
  }

  return (
    <div className="flex h-full flex-col bg-os-window">
      <StoreChrome
        tab={tab}
        onTab={setTab}
        query={query}
        onQuery={setQuery}
      />
      <div className="min-h-0 flex-1 overflow-auto p-3 sm:p-4">
        <CatalogHome tab={tab} query={query} onSelect={openItem} />
      </div>
    </div>
  );
}
