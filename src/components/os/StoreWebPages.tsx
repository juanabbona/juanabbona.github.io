import { useEffect } from "react";
import {
  LOCALE_LABEL,
  LOCALES,
  LocaleProvider,
  useLocale,
} from "../../os/i18n";
import {
  localizedItemFields,
  statusLabel,
  STORE_CATALOG_IS_DEMO,
  STORE_ITEMS,
  type StoreItem,
} from "../../os/store/items";
import { buildInquireLinks } from "../../os/store/inquire";

function LangSwitch() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="flex items-center gap-1 text-xs font-semibold">
      <span className="sr-only">{t("lang.menu")}</span>
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          className={`rounded-full px-2 py-0.5 uppercase tracking-wide ${
            locale === code
              ? "bg-brand-orange/40 text-brand-brown"
              : "text-brand-brown/55 hover:text-brand-brown"
          }`}
          onClick={() => setLocale(code)}
          aria-pressed={locale === code}
        >
          {LOCALE_LABEL[code]}
        </button>
      ))}
    </div>
  );
}

function CatalogBody() {
  const { locale, t } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const available = STORE_ITEMS.filter((i) => i.status === "available");
  const sold = STORE_ITEMS.filter((i) => i.status === "sold");

  const row = (item: StoreItem, muted = false) => {
    const fields = localizedItemFields(item, t);
    return (
      <li key={item.slug}>
        <a
          href={`/store/${item.slug}`}
          className={`os-bevel flex gap-3 p-3 transition hover:bg-brand-sand ${
            muted ? "bg-os-window/80 opacity-90" : "bg-os-window"
          }`}
        >
          <img
            src={item.images[0]}
            alt={fields.title}
            className="h-16 w-16 shrink-0 rounded-lg bg-os-platinum object-cover"
          />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold">{fields.title}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-brown ${
                  item.status === "available"
                    ? "bg-brand-orange/35"
                    : "bg-brand-brown/15"
                }`}
              >
                {statusLabel(item.status, locale)}
              </span>
            </span>
            <span
              className={`mt-1 block text-sm tabular-nums ${
                muted
                  ? "text-brand-brown/55 line-through"
                  : "text-brand-brown/75"
              }`}
            >
              {item.price}
            </span>
          </span>
        </a>
      </li>
    );
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-brown/60">
            WanciOS
          </p>
          <LangSwitch />
        </div>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          {t("app.store")}
        </h1>
        <p className="mt-2 text-base text-brand-brown/80">{t("store.pageBlurb")}</p>
        {STORE_CATALOG_IS_DEMO && (
          <p className="mt-3 rounded-xl bg-brand-orange/20 px-3 py-2 text-sm text-brand-brown">
            <span className="font-semibold">{t("store.demoBannerLead")}</span>{" "}
            {t("store.demoBanner").replace(t("store.demoBannerLead"), "").trim()}
          </p>
        )}
        <p className="mt-3 text-sm">
          <a
            className="font-medium underline decoration-brand-orange underline-offset-2 hover:text-os-title-blue"
            href="/?store"
          >
            {t("store.openInOs")}
          </a>
          <span className="text-brand-brown/50">
            {" "}
            · {t("store.desktopRecommended")}
          </span>
        </p>
      </header>

      <h2 className="mb-3 text-lg font-semibold tracking-tight">
        {t("store.forSale")}
      </h2>
      <ul className="space-y-3">{available.map((item) => row(item))}</ul>

      {sold.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 text-lg font-semibold tracking-tight">
            {t("store.recentlySold")}
          </h2>
          <ul className="space-y-3">{sold.map((item) => row(item, true))}</ul>
        </>
      )}
    </main>
  );
}

export function StoreWebCatalog() {
  return (
    <LocaleProvider>
      <CatalogBody />
    </LocaleProvider>
  );
}

function ItemBody({ item }: { item: StoreItem }) {
  const { locale, t } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const fields = localizedItemFields(item, t);
  const links = buildInquireLinks({ ...item, ...fields }, locale);
  const sold = item.status === "sold";

  return (
    <main className="mx-auto max-w-xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-base">
          <a
            className="font-medium underline decoration-brand-orange underline-offset-2 hover:text-os-title-blue"
            href="/store"
          >
            {t("store.backToStore")}
          </a>
        </p>
        <LangSwitch />
      </div>

      <article className="os-bevel mt-4 overflow-hidden bg-os-window">
        <div className="relative">
          <img
            src={item.images[0]}
            alt={fields.title}
            className="aspect-[4/3] w-full bg-os-platinum object-cover"
          />
          {STORE_CATALOG_IS_DEMO && (
            <span className="absolute right-3 top-3 rounded-full bg-brand-brown/75 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              {t("store.demoPhoto")}
            </span>
          )}
        </div>
        {item.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto border-b border-os-bevel-dark/30 bg-os-platinum-light px-3 py-2">
            {item.images.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`${fields.title} — ${i + 1}`}
                className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-brand-brown/10"
              />
            ))}
          </div>
        )}
        <div className="space-y-4 p-4 sm:p-5">
          {STORE_CATALOG_IS_DEMO && (
            <p className="rounded-xl bg-brand-orange/20 px-3 py-2 text-base text-brand-brown">
              <span className="font-semibold">{t("store.demoBannerLead")}</span>{" "}
              {t("store.demoBanner")
                .replace(t("store.demoBannerLead"), "")
                .trim()}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              {fields.title}
            </h1>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-brand-brown ${
                sold ? "bg-brand-brown/15" : "bg-brand-orange/35"
              }`}
            >
              {statusLabel(item.status, locale)}
            </span>
          </div>
          <p
            className={`text-2xl font-semibold tabular-nums ${
              sold ? "text-brand-brown/55 line-through" : ""
            }`}
          >
            {item.price}
          </p>
          <p className="text-base leading-relaxed text-brand-brown/90">
            {fields.description}
          </p>
          {sold && (
            <p className="text-base text-brand-brown/75">{t("store.soldHint")}</p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            {links.telegram && (
              <a
                className={`os-bevel inline-flex px-3 py-2 text-base font-semibold ${
                  sold
                    ? "bg-os-platinum hover:bg-os-platinum-dark/40"
                    : "bg-brand-orange-light hover:bg-brand-orange"
                }`}
                href={links.telegram}
                target="_blank"
                rel="noreferrer"
              >
                {sold ? t("store.askSimilar") : t("store.inquireTelegramCta")}
              </a>
            )}
            <a
              className={`os-bevel inline-flex px-3 py-2 text-base font-semibold ${
                sold || links.telegram
                  ? "bg-os-platinum hover:bg-os-platinum-dark/40"
                  : "bg-brand-orange-light hover:bg-brand-orange"
              }`}
              href={links.mailto}
            >
              {sold
                ? links.telegram
                  ? t("store.email")
                  : t("store.askSimilar")
                : t("store.emailInquire")}
            </a>
          </div>
          <p className="text-base text-brand-brown/70">{t("store.pickupNote")}</p>
          <p className="text-base text-brand-brown/70">
            <a
              className="font-medium underline decoration-brand-orange underline-offset-2 hover:text-os-title-blue"
              href={`/?store=${item.slug}`}
            >
              {t("store.openInOs")}
            </a>
            <span> · {t("store.desktopRecommended")}</span>
          </p>
        </div>
      </article>
    </main>
  );
}

export function StoreWebItem({ item }: { item: StoreItem }) {
  return (
    <LocaleProvider>
      <ItemBody item={item} />
    </LocaleProvider>
  );
}
