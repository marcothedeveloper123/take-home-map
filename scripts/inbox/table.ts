import type { Row } from "../../worker/row.ts";
import { parseCsv } from "../areas/csv.ts";

/** What the command writes, in this order. */
const SENT: Record<keyof Row, string> = {
  id: "ID",
  received: "Received (UTC)",
  code: "Area code",
  country: "Country",
  published: "Our figure then",
  figure: "Reader's figure",
  map: "Map link",
  how: "How they know",
  name: "Name",
  email: "Email",
};
/** What we fill in ourselves. A new row starts as "new", and the command never touches these again. */
const OURS = ["Status", "Our source", "Decision and reason", "Decided on"];

const KEYS = Object.keys(SENT) as (keyof Row)[];
const TITLES = [...Object.values(SENT), ...OURS];

/**
 * A spreadsheet program runs a cell that starts with one of these as a formula. An apostrophe in front makes it plain
 * text. Where decimals have a comma, Excel splits this file at semicolons and line breaks instead of commas, so the text
 * after each of them counts as a start as well. The wide forms count because some programs read them as the ordinary ones.
 */
const harmless = (text: string) => text.replace(/^(?=[\t\r\n])|(?<=^|[;\t\r\n] *)(?=[=+\-@＝＋－＠])/g, "'");
/** The ten cells of a letter exactly as the file holds them. */
const cellsOf = (row: Row) => KEYS.map((key) => harmless(String(row[key]).replace(/\r\n?/g, "\n")));
/** Every cell stands in quotes, so that commas, quotes and line breaks in it stay text. */
const line = (cells: string[]) => `${cells.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")}\n`;

/** The start of a new file. The invisible mark tells Excel that it is UTF-8. */
export const HEAD = `\uFEFF${line(TITLES)}`;
export const lineOf = (row: Row) => line([...cellsOf(row), "new", "", "", ""]);

/** The rows of the file by their ID. It stops at a file with other columns, which a new row would damage. */
export function readFeedback(text: string): Map<string, string[]> {
  const [titles = [], ...rows] = parseCsv(text);
  if (titles.join() !== TITLES.join()) throw new Error(`The first line doesn't have the expected columns: ${TITLES.join(", ")}. Nothing was changed.`);
  return new Map(rows.map((cells) => [cells[0]!, cells]));
}

/** Whether the file holds this letter word for word. */
export function holds(file: Map<string, string[]>, row: Row): boolean {
  const cells = file.get(row.id);
  return cells !== undefined && cellsOf(row).every((cell, i) => cells[i]?.replace(/\r\n?/g, "\n") === cell);
}

/** Names and email addresses in the file, for the test that keeps them out of a commit. */
export function people(text: string): { names: string[]; emails: string[] } {
  const rows = [...readFeedback(text).values()];
  const column = (key: keyof Row) => rows.map((cells) => (cells[KEYS.indexOf(key)] ?? "").replace(/^'/, "").trim()).filter(Boolean);
  return { names: column("name"), emails: column("email") };
}
