import { describe, expect, it } from "vitest";
import {
  DEFAULT_APP_VERSION,
  aboutSubjectDescKey,
  aboutSubjectIconId,
  aboutSubjectNameKey,
  aboutSubjectVersion,
  isAboutSubjectId,
} from "./about";

describe("about subjects", () => {
  it("defaults version to 1.0.0", () => {
    expect(DEFAULT_APP_VERSION).toBe("1.0.0");
    expect(aboutSubjectVersion("files")).toBe("1.0.0");
    expect(aboutSubjectVersion("wancios")).toBe("1.0.0");
  });

  it("maps subjects to name, desc, and icon keys", () => {
    expect(aboutSubjectNameKey("wancios")).toBe("app.wancios");
    expect(aboutSubjectDescKey("terminal")).toBe("about.desc.terminal");
    expect(aboutSubjectIconId("wancios")).toBe("wancios");
    expect(aboutSubjectIconId("store")).toBe("store");
  });

  it("validates subject ids", () => {
    expect(isAboutSubjectId("files")).toBe(true);
    expect(isAboutSubjectId("wancios")).toBe(true);
    expect(isAboutSubjectId("about")).toBe(false);
    expect(isAboutSubjectId(undefined)).toBe(false);
  });
});
