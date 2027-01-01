import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import type { Row } from "../../worker/row.ts";
import { parseCsv } from "../areas/csv.ts";
import { moveLetters } from "./move.ts";
import { HEAD, lineOf, people } from "./table.ts";

const letter = (n: number, part: Partial<Row> = {}): Row => ({
  id: `00000000-0000-4000-8000-00000000000${n}`, received: `2027-01-01T20:0${n}:00.000Z`, code: "PT", country: "Portugal", published: "€1,330 to €1,550", figure: "", map: "https://map.example/?pick=PT", how: "My union says so", name: "", email: "", ...part,
});

let folder: string;
let file: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "inbox-"));
  file = join(folder, "feedback.csv");
});

/** A database in memory. `breakAt` stops a run just before or just after it removes anything. */
function waiting(rows: Row[], breakAt?: "before" | "after") {
  const held = [...rows];
  return {
    held,
    read: () => [...held],
    remove: (ids: string[]) => {
      if (breakAt === "before") throw new Error("stopped");
      for (const id of ids) held.splice(held.findIndex((r) => r.id === id), 1);
      if (breakAt === "after") throw new Error("stopped");
    },
  };
}
const text = () => readFileSync(file, "utf8");
const rows = () => parseCsv(text()).slice(1);

describe("moving letters to the file", () => {
  it("adds each one as new, and empties the database", () => {
    const db = waiting([letter(1), letter(2)]);
    expect(moveLetters(db, file)).toEqual({ added: 2, removed: 2, different: 0 });
    expect(db.held).toEqual([]);
    expect(rows().map((r) => [r[0]!.at(-1), ...r.slice(10)])).toEqual([["1", "new", "", "", ""], ["2", "new", "", "", ""]]);
    expect(readdirSync(folder)).toEqual(["feedback.csv"]);
  });
  it("adds nothing twice, and loses nothing, wherever a run stops", () => {
    for (const at of ["before", "after"] as const) {
      const db = waiting([letter(1), letter(2)], at);
      expect(() => moveLetters(db, file)).toThrow("stopped");
      moveLetters(waiting([...db.held, letter(3)]), file);
      expect(rows().map((r) => r[0]!.at(-1)), at).toEqual(["1", "2", "3"]);
    }
  });
  it("leaves every letter of ours in earlier rows as it is", () => {
    moveLetters(waiting([letter(1)]), file);
    const ours = text().replace('"new","","",""', "checking,INE table 3,\"We wait, for now\",2027-01-02").trimEnd();
    writeFileSync(file, ours);
    moveLetters(waiting([letter(1), letter(2)]), file);
    expect(text()).toBe(`${ours}\n${lineOf(letter(2))}`);
  });
  it("keeps a letter in the database when the file holds it in other words", () => {
    moveLetters(waiting([letter(1)]), file);
    const db = waiting([letter(1, { how: "Something else" }), letter(2)]);
    expect(moveLetters(db, file)).toEqual({ added: 1, removed: 1, different: 1 });
    expect(db.held.map((r) => r.how)).toEqual(["Something else"]);
  });
  it("changes nothing in a file with other columns", () => {
    for (const other of ["Name;Note\nA;B\n", HEAD.replaceAll(",", ";")]) {
      writeFileSync(file, other);
      const db = waiting([letter(1)]);
      expect(() => moveLetters(db, file)).toThrow("expected columns");
      expect([text(), db.held.length]).toEqual([other, 1]);
    }
  });
});

describe("what a reader writes", () => {
  it("comes back word for word, with its quotes, commas and line breaks", () => {
    const how = 'He said "no", then:\n1,186.55\n\n"';
    const db = waiting([letter(1, { how, name: 'Ana "A", B' })]);
    moveLetters(db, file);
    expect([rows()[0]![7], rows()[0]![8], db.held]).toEqual([how, 'Ana "A", B', []]);
  });
  it("can't become a formula", () => {
    const risky = ['=HYPERLINK("https://evil.example")', "+1", "-1+2", "@SUM(A1)", "\t=1", "\r=1", "＝1"];
    const db = waiting(risky.map((how, i) => letter(i, { how, name: how, email: "+a@example.org" })));
    moveLetters(db, file);
    for (const cells of rows()) for (const i of [7, 8, 9]) expect(cells[i]).toMatch(/^'/);
    expect(db.held).toEqual([]);
  });
  it("can't become a formula where Excel splits at semicolons", () => {
    const db = waiting([letter(1, { how: 'See this;=1+1\n =2+2\n- "x";@A' })]);
    moveLetters(db, file);
    expect([rows()[0]![7], db.held]).toEqual(['See this;\'=1+1\n \'=2+2\n\'- "x";\'@A', []]);
  });
  it("gives the names and addresses that may not be committed", () => {
    moveLetters(waiting([letter(1, { name: "=Ana", email: "ana@example.org" }), letter(2)]), file);
    expect(people(text())).toEqual({ names: ["=Ana"], emails: ["ana@example.org"] });
  });
});
