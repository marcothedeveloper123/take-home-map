// Nothing personal may reach a commit. This reads what is staged, not what is on disk.
// The names come from the unpublished folder and are never written here or in a failure message.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
/** The unpublished folder, which only the site's owner has. Found through the shared .git folder, so that a second checkout finds it too. */
const unpublished = join(dirname(git("rev-parse", "--path-format=absolute", "--git-common-dir")), "private");
const comments = join(unpublished, "salary-map-feedback-log.xlsx");
const linesOf = (file: string) => readFileSync(join(unpublished, "readers", file), "utf8").split("\n").filter(Boolean);

const SELF = "scripts/private.test.ts";
/** What its owner chose to make public, and the only files that may hold it. */
const PUBLIC = [
  { text: "Marco Bottaro", files: ["LICENSE", "LICENSE-CONTENT.md", "src/about/PrivacyPage.tsx"] },
  { text: "apps@bottaro.me", files: ["CODE_OF_CONDUCT.md", "SECURITY.md", "src/lib/contact.ts", "wrangler.jsonc", "docs/hosting.md"] },
  { text: "projects.bottaro.me", files: ["docs/hosting.md", "wrangler.jsonc", "worker/addresses.ts"] },
  // The mail records that the owner has to check before the form can send.
  ...["", "_dmarc.", "_dmarc.projects.", "cf-bounce.projects.", "cf-bounce._domainkey.projects."].map((at) => ({ text: `${at}bottaro.me`, files: ["docs/hosting.md"] })),
];

/** Staged text files that hold any of these patterns. */
function holding(patterns: string[], how: string[]): string[] {
  const r = spawnSync("git", ["grep", "--cached", "-I", "-l", ...how, "-f", "-", "--", ":!package-lock.json"], { input: patterns.join("\n"), encoding: "utf8" });
  if ((r.status ?? 2) > 1) throw new Error(r.stderr);
  return r.stdout.split("\n").filter(Boolean);
}

/** Files that match a pattern even without what may be public there. A longer name or address around it still counts. */
function holdingMore(pattern: string, how: string[]): string[] {
  return holding([pattern], [...how, "-E"]).filter((file) => {
    const rest = PUBLIC.filter((p) => file === SELF || p.files.includes(file)).reduce(
      (text, p) => text.replace(new RegExp(`(?<![\\w.+-])${p.text.replaceAll(".", "\\.")}(?![\\w-]|\\.\\w)`, "g"), ""),
      // Nobody can own an address at example.org, which is reserved for examples.
      git("show", `:${file}`).replace(/[\w.+-]+@example\.org\b/g, ""),
    );
    return new RegExp(how.includes("-w") ? `\\b(${pattern})\\b` : pattern, "im").test(rest);
  });
}

describe("what is committed", () => {
  it("has no path to somebody's home folder", () => {
    expect(holding(["/(Users|home)/[A-Za-z]"], ["-E"])).toEqual([]);
  });
  it("has no folder, computer or network address that only its owner has", () => {
    // Brackets keep these patterns from matching this file.
    expect(holding(["(^|[^/~A-Za-z0-9])[~]/", "[A-Za-z0-9-]+[.]local([^A-Za-z.]|$)", "192[.]168[.][0-9]", "[t]his mac([^a-z]|$)"], ["-i", "-E"])).toEqual([]);
  });
  it("names the owner only in the licences and on the privacy page", () => {
    expect(holdingMore("[m]arco|[b]ottaro", ["-i", "-w"])).toEqual([]);
  });
  it("has no email address but the project's own, where it is needed", () => {
    expect(holdingMore("[A-Za-z0-9._+-]+@[A-Za-z0-9-]+\\.(com|org|net|me|eu|io|dev)([^A-Za-z]|$)", [])).toEqual([]);
  });
  it("leaves the unpublished folder out", () => {
    expect(git("ls-files", "private")).toBe("");
  });
  it.skipIf(!existsSync(comments))("has no reader's name and no sentence from a reader's comment", () => {
    const now = createHash("sha256").update(readFileSync(comments)).digest("hex");
    expect(linesOf("spreadsheet.sha256"), "The comments have changed. Run private/readers/export.py").toEqual([now]);
    const names = linesOf("names.txt");
    expect(names.length).toBeGreaterThan(20);
    expect(holding(names, ["-i", "-w", "-F"])).toEqual([]);
    expect(holding(linesOf("sentences.txt"), ["-i", "-F"])).toEqual([]);
  });
});
