/** Uruguay-primary clock helpers for the menu bar */

export const URUGUAY_TZ = "America/Montevideo";

export type WorldClockCity = {
  id: string;
  label: string;
  timeZone: string;
};

export const WORLD_CLOCKS: WorldClockCity[] = [
  { id: "mvd", label: "Montevideo", timeZone: URUGUAY_TZ },
  { id: "nyc", label: "New York", timeZone: "America/New_York" },
  { id: "lon", label: "London", timeZone: "Europe/London" },
  { id: "ber", label: "Berlin", timeZone: "Europe/Berlin" },
  { id: "tok", label: "Tokyo", timeZone: "Asia/Tokyo" },
  { id: "syd", label: "Sydney", timeZone: "Australia/Sydney" },
];

export function formatInTimeZone(
  date: Date,
  timeZone: string,
  options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
  },
): string {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).format(date);
}

export function formatUruguayClock(date: Date): string {
  const stamp = formatInTimeZone(date, URUGUAY_TZ, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${stamp} UY`;
}

export function formatWorldClockRow(date: Date, timeZone: string): {
  time: string;
  date: string;
} {
  return {
    time: formatInTimeZone(date, timeZone, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
    date: formatInTimeZone(date, timeZone, {
      weekday: "short",
      month: "short",
      day: "numeric",
    }),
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
