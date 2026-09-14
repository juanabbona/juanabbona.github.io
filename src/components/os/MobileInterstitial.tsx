import { useEffect } from "react";
import {
  EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "../../consts";
import { LocaleProvider, useLocale } from "../../os/i18n";

function MobileInterstitialBody() {
  const { locale, t } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <section
      className="os-desktop-bg flex min-h-dvh flex-col items-stretch justify-center p-6 md:p-10"
      aria-label={t("mobile.aria")}
    >
      <div className="os-bevel mx-auto w-full max-w-lg overflow-hidden bg-os-window p-6 text-left shadow-xl">
        <div className="os-title-bar-glass -mx-6 -mt-6 mb-4 flex h-7 items-center rounded-t-[var(--radius-os,16px)] px-3 text-xs font-semibold">
          WanciOS
        </div>
        <h1 className="text-2xl font-semibold text-brand-brown">{SITE_TITLE}</h1>
        <p className="mt-3 text-base leading-relaxed text-brand-brown">
          {t("mobile.body")}
        </p>
        <p className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-sm">
          <a
            className="font-medium text-brand-brown underline decoration-brand-orange underline-offset-2 hover:text-os-title-blue"
            href="/store"
          >
            {t("app.store")}
          </a>
          <a
            className="font-medium text-brand-brown underline decoration-brand-orange underline-offset-2 hover:text-os-title-blue"
            href={`mailto:${EMAIL}`}
          >
            {EMAIL}
          </a>
          <a
            className="font-medium text-brand-brown underline decoration-brand-orange underline-offset-2 hover:text-os-title-blue"
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
          <a
            className="font-medium text-brand-brown underline decoration-brand-orange underline-offset-2 hover:text-os-title-blue"
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {SITE_DESCRIPTION}
      </p>
    </section>
  );
}

export default function MobileInterstitial() {
  return (
    <LocaleProvider>
      <MobileInterstitialBody />
    </LocaleProvider>
  );
}
