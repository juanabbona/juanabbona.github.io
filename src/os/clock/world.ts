/** Uruguay-primary clock helpers for the menu bar */

export const URUGUAY_TZ = "America/Montevideo";

export type WorldClockCity = {
  id: string;
  /** Message key under clock.city.* */
  labelKey: string;
  timeZone: string;
};

export const WORLD_CLOCKS: WorldClockCity[] = [
  { id: "mvd", labelKey: "clock.city.mvd", timeZone: URUGUAY_TZ },
  { id: "nyc", labelKey: "clock.city.nyc", timeZone: "America/New_York" },
  { id: "lon", labelKey: "clock.city.lon", timeZone: "Europe/London" },
  { id: "ber", labelKey: "clock.city.ber", timeZone: "Europe/Berlin" },
  { id: "tok", labelKey: "clock.city.tok", timeZone: "Asia/Tokyo" },
  { id: "syd", labelKey: "clock.city.syd", timeZone: "Australia/Sydney" },
];

export function formatInTimeZone(
  date: Date,
  timeZone: string,
  options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
  },
  locale = "en-GB",
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(date);
}

export function formatUruguayClock(date: Date, locale = "en-GB"): string {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone: URUGUAY_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  let weekday = get("weekday").replace(/[.,]/g, "");
  weekday =
    weekday.charAt(0).toUpperCase() + weekday.slice(1).toLocaleLowerCase(locale);

  const day = get("day");
  let month = get("month").replace(/[.,]/g, "");
  const isEs = locale.toLowerCase().startsWith("es");
  if (isEs) {
    month = `${month.toLocaleLowerCase(locale)}.`;
  } else {
    month =
      month.charAt(0).toUpperCase() + month.slice(1).toLocaleLowerCase(locale);
  }

  const hour = get("hour");
  const minute = get("minute").padStart(2, "0");
  let dayPeriod = get("dayPeriod").replace(/\s+/g, "").toLowerCase();
  dayPeriod = dayPeriod
    .replace(/a\.?m\.?/i, "a.m.")
    .replace(/p\.?m\.?/i, "p.m.");

  return `${weekday} ${day} ${month} ${hour}:${minute} ${dayPeriod} UY`;
}

export function formatWorldClockRow(
  date: Date,
  timeZone: string,
  locale = "en-GB",
): {
  time: string;
  date: string;
} {
  return {
    time: formatInTimeZone(
      date,
      timeZone,
      {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      },
      locale,
    ),
    date: formatInTimeZone(
      date,
      timeZone,
      {
        weekday: "short",
        month: "short",
        day: "numeric",
      },
      locale,
    ),
  };
}

/** Local hour 0–23 in the given zone (for day/night glyphs). */
export function localHourInZone(date: Date, timeZone: string): number {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "numeric",
      hourCycle: "h23",
    }).format(date),
  );
  return Number.isFinite(hour) ? hour : 12;
}

export type DayPhase = "night" | "dawn" | "day" | "dusk";

export function dayPhaseForHour(hour: number): DayPhase {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 18) return "day";
  if (hour >= 18 && hour < 21) return "dusk";
  return "night";
}
