import { EMAIL, TELEGRAM_URL } from "../../consts";
import type { StoreItem } from "./items";

export type InquireLinks = {
  mailto: string;
  telegram: string | null;
};

function inquireSubject(item: StoreItem): string {
  return `WanciOS Store inquiry: ${item.title}`;
}

function inquireBody(item: StoreItem): string {
  return [
    `Hi Juan — I'm interested in "${item.title}" (${item.slug}).`,
    "",
    `Listed price: ${item.price}`,
    `Status: ${item.status}`,
    "",
    "Thanks!",
  ].join("\n");
}

export function buildInquireMailto(item: StoreItem, email = EMAIL): string {
  const subject = encodeURIComponent(inquireSubject(item));
  const body = encodeURIComponent(inquireBody(item));
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

/**
 * Telegram deep link when TELEGRAM_URL is set (e.g. https://t.me/username).
 * Empty/null → email-only inquire path.
 */
export function buildInquireTelegram(
  item: StoreItem,
  telegramBase = TELEGRAM_URL,
): string | null {
  const base = telegramBase.trim();
  if (!base) return null;
  const text = encodeURIComponent(
    `Hi — interested in "${item.title}" (${item.slug}) from the WanciOS Store.`,
  );
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}text=${text}`;
}

export function buildInquireLinks(item: StoreItem): InquireLinks {
  return {
    mailto: buildInquireMailto(item),
    telegram: buildInquireTelegram(item),
  };
}
