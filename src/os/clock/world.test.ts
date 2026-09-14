import { describe, expect, it } from "vitest";
import {
  dayPhaseForHour,
  formatUruguayClock,
  localHourInZone,
  URUGUAY_TZ,
} from "./world";

describe("uruguay clock", () => {
  it("formats Uruguay time with a UY marker", () => {
    const d = new Date("2026-06-15T15:30:00Z");
    const text = formatUruguayClock(d);
    expect(text).toContain("UY");
    expect(/\d/.test(text)).toBe(true);
    expect(URUGUAY_TZ).toBe("America/Montevideo");
  });

  it("formats Spanish clocks without commas and with compact a.m.", () => {
    const d = new Date("2026-09-14T14:21:00Z");
    const text = formatUruguayClock(d, "es-UY");
    expect(text).toMatch(/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+ \d{1,2} [a-záéíóúñ]+\. \d{1,2}:\d{2} [ap]\.m\. UY$/);
    expect(text).not.toContain(",");
    expect(text).not.toMatch(/a\.\s+m\./);
  });

  it("maps hours to day phases", () => {
    expect(dayPhaseForHour(3)).toBe("night");
    expect(dayPhaseForHour(6)).toBe("dawn");
    expect(dayPhaseForHour(12)).toBe("day");
    expect(dayPhaseForHour(19)).toBe("dusk");
  });

  it("reads local hour in a zone", () => {
    const d = new Date("2026-06-15T15:00:00Z");
    const hour = localHourInZone(d, "UTC");
    expect(hour).toBe(15);
  });
});
