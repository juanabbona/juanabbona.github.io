export type TerminalResult = {
  lines: string[];
};

const IDENTITY = "juan — software engineer · Montevideo";

export function runTerminalCommand(input: string): TerminalResult {
  const raw = input.trim();
  if (!raw) return { lines: [] };
  const [cmd, ...args] = raw.split(/\s+/);
  const lower = cmd!.toLowerCase();

  switch (lower) {
    case "whoami":
      return { lines: [IDENTITY] };
    case "help":
      return {
        lines: [
          "Commands: whoami, neofetch, fetch, help, clear, open, dogsay, fortune",
          "Power: shutdown, reboot",
          "Also: sudo rm -rf / (please don't)",
        ],
      };
    case "neofetch":
    case "fetch":
      return {
        lines: [
          "juan@WanciOS",
          "-----------",
          "OS: WanciOS 9.5 Platinum Classic",
          "Host: juanabbona.com",
          "Shell: web-bash 0.1",
          "Theme: Platinum + brand orange",
          "Pets: dog (see ~/Images)",
        ],
      };
    case "dogsay": {
      const msg = args.join(" ") || "woof";
      return {
        lines: [
          ` ${"_".repeat(Math.min(msg.length + 2, 40))}`,
          `< ${msg.slice(0, 38)} >`,
          ` ${"-".repeat(Math.min(msg.length + 2, 40))}`,
          "  \\",
          "   \\  (U・x・U)",
        ],
      };
    }
    case "fortune":
      return {
        lines: [
          "The best UI is the one that feels like home — preferably with a menu bar.",
        ],
      };
    case "sudo": {
      if (args.join(" ") === "rm -rf /" || args.join(" ") === "rm -rf /") {
        return { lines: ["nice try. WanciOS refuses to delete itself."] };
      }
      if (args[0] === "rm" && args.includes("-rf")) {
        return { lines: ["nice try. WanciOS refuses to delete itself."] };
      }
      return { lines: [`sudo: ${args.join(" ") || "?"}: command not found`] };
    }
    case "open": {
      const target = args[0]?.toLowerCase();
      if (!target) return { lines: ["usage: open <files|terminal|browser|store|photos>"] };
      return { lines: [`opening ${target}…`, `__OPEN__:${target}`] };
    }
    case "shutdown": {
      // `shutdown -r` / `shutdown --reboot` act like reboot.
      if (args.includes("-r") || args.includes("--reboot") || args[0] === "reboot") {
        return {
          lines: ["Rebooting WanciOS…", "__REBOOT__"],
        };
      }
      return {
        lines: ["Shutting down WanciOS…", "__SHUTDOWN__"],
      };
    }
    case "reboot":
    case "restart":
      return {
        lines: ["Rebooting WanciOS…", "__REBOOT__"],
      };
    case "poweroff":
    case "halt":
      return {
        lines: ["Shutting down WanciOS…", "__SHUTDOWN__"],
      };
    case "clear":
      return { lines: ["__CLEAR__"] };
    default:
      return { lines: [`command not found: ${cmd}. Try \`help\`.`] };
  }
}
