import { describe, expect, it } from "vitest";
import { runTerminalCommand } from "./commands";

describe("runTerminalCommand", () => {
  it("whoami returns expected identity string", () => {
    const r = runTerminalCommand("whoami");
    expect(r.lines[0]).toContain("juan");
    expect(r.lines[0]).toContain("Montevideo");
  });

  it("destructive joke command refuses without side effects", () => {
    const r = runTerminalCommand("sudo rm -rf /");
    expect(r.lines.join(" ")).toMatch(/nice try/i);
  });

  it("shutdown emits a shutdown signal", () => {
    const r = runTerminalCommand("shutdown");
    expect(r.lines).toContain("__SHUTDOWN__");
  });

  it("reboot emits a reboot signal", () => {
    const r = runTerminalCommand("reboot");
    expect(r.lines).toContain("__REBOOT__");
  });

  it("shutdown -r reboots instead of shutting down", () => {
    const r = runTerminalCommand("shutdown -r now");
    expect(r.lines).toContain("__REBOOT__");
    expect(r.lines).not.toContain("__SHUTDOWN__");
  });

  it("unknown command returns a friendly error", () => {
    const r = runTerminalCommand("xyzzy");
    expect(r.lines[0]).toMatch(/not found/i);
  });
});
