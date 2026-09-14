import { describe, expect, it } from "vitest";
import {
  detectLocale,
  isSpanishTimezone,
  localeFromLanguages,
} from "./detect";

describe("i18n detect", () => {
  it("maps Montevideo timezone to Spanish", () => {
    expect(isSpanishTimezone("America/Montevideo")).toBe(true);
    expect(
      detectLocale({
        timeZone: "America/Montevideo",
        languages: ["en-US"],
      }),
    ).toBe("es");
  });

  it("maps New York timezone + English to English", () => {
    expect(
      detectLocale({
        timeZone: "America/New_York",
        languages: ["en-US"],
      }),
    ).toBe("en");
  });

  it("uses browser language when timezone is ambiguous", () => {
    expect(
      detectLocale({
        timeZone: "UTC",
        languages: ["es-AR", "en"],
      }),
    ).toBe("es");
    expect(localeFromLanguages(["fr-FR", "en-GB"])).toBe("en");
  });
});
