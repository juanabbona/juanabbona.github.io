import { EMAIL, TELEGRAM_URL } from "../../consts";
import { translate } from "../i18n/messages";
import type { Locale } from "../i18n/types";
import { statusLabel, type StoreItem } from "./items";

export type InquireLinks = {
  mailto: string;
  telegram: string | null;
};

function inquireSubject(item: StoreItem, locale: Locale): string {
  return translate(locale, "store.inquireSubject", { title: item.title });
}

function inquireBody(item: StoreItem, locale: Locale): string {
  return translate(locale, "store.inquireBody", {
    title: item.title,
    slug: item.slug,
    price: item.price,
    status: statusLabel(item.status, locale),
  });
}

export function buildInquireMailto(
  item: StoreItem,
  email = EMAIL,
  locale: Locale = "en",
): string {
  const subject = encodeURIComponent(inquireSubject(item, locale));
  const body = encodeURIComponent(inquireBody(item, locale));
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

/**
 * Telegram deep link when TELEGRAM_URL is set (e.g. https://t.me/username).
 * Empty/null → email-only inquire path.
 */
export function buildInquireTelegram(
  item: StoreItem,
  telegramBase = TELEGRAM_URL,
  locale: Locale = "en",
): string | null {
  const base = telegramBase.trim();
  if (!base) return null;
  const text = encodeURIComponent(
    translate(locale, "store.inquireTelegram", {
      title: item.title,
      slug: item.slug,
    }),
  );
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}text=${text}`;
}

export function buildInquireLinks(
  item: StoreItem,
  locale: Locale = "en",
): InquireLinks {
  return {
    mailto: buildInquireMailto(item, EMAIL, locale),
    telegram: buildInquireTelegram(item, TELEGRAM_URL, locale),
  };
}
