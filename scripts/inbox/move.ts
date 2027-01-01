import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, writeSync } from "node:fs";
import { dirname } from "node:path";
import type { Row } from "../../worker/row.ts";
import { HEAD, holds, lineOf, readFeedback } from "./table.ts";

/** Where letters wait. */
export interface Waiting {
  read: () => Row[];
  remove: (ids: string[]) => void;
}

const contents = (file: string) => (existsSync(file) ? readFileSync(file, "utf8") : "");

/** Writes the whole file beside the old one and then swaps them, so that a stop halfway leaves the old one as it was. */
function replace(file: string, text: string) {
  const next = `${file}.new`;
  const handle = openSync(next, "w", 0o600);
  writeSync(handle, text);
  fsyncSync(handle);
  closeSync(handle);
  renameSync(next, file);
}

/**
 * Moves waiting letters to the end of the file. A letter leaves the database only after it was read back from the file,
 * so a run that stops anywhere loses nothing, and the next run finishes it without adding anything twice.
 */
export function moveLetters(waiting: Waiting, file: string): { added: number; removed: number; different: number } {
  const rows = waiting.read();
  const before = contents(file);
  const known = before ? readFeedback(before) : new Map<string, string[]>();
  const fresh = rows.filter((row) => !known.has(row.id));
  if (fresh.length) {
    mkdirSync(dirname(file), { recursive: true });
    const start = before ? before.replace(/(?<!\n)$/, "\n") : HEAD;
    if (contents(file) !== before) throw new Error("The file changed while this ran. Nothing was moved. Close it and run this again.");
    replace(file, start + fresh.map(lineOf).join(""));
  }
  const now = rows.length ? readFeedback(contents(file)) : known;
  const safe = rows.filter((row) => holds(now, row));
  if (safe.length) waiting.remove(safe.map((row) => row.id));
  return { added: fresh.length, removed: safe.length, different: rows.length - safe.length };
}
