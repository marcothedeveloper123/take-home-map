import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it, vi } from "vitest";
import worker, { type Env, HOME } from "./index.ts";

const SITE = "https://map.example/take-home";
const good = { code: "PT", figure: "PT_958.8_14_gross_2025", how: "Table 3 of https://www.ine.pt/pay", name: "Ana", email: "ana@example.org", subject: "" };

/** The Worker with a real database in memory, made by the same file as the one at Cloudflare. */
function setUp({ reader = true, everyone = true, broken = false } = {}) {
  const sql = new DatabaseSync(":memory:");
  sql.exec(readFileSync("worker/migrations/0001_letters.sql", "utf8"));
  if (broken) sql.exec("DROP TABLE letters");
  const perReader = vi.fn(async (_: { key: string }) => ({ success: reader }));
  const env: Env = { LETTERS: { prepare: (text) => ({ bind: (...values) => ({ run: async () => sql.prepare(text).run(...values) }) }) }, PER_READER: { limit: perReader }, EVERYONE: { limit: async () => ({ success: everyone }) } };
  const ask = (body: unknown, { headers = {}, method = "POST", path = "/send" }: { headers?: Record<string, string>; method?: string; path?: string } = {}) =>
    worker.fetch(new Request(SITE + path, { method, headers: { Origin: "https://map.example", "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.7", ...headers }, ...(method === "POST" && { body: typeof body === "string" ? body : JSON.stringify(body) }) }), env);
  const rows = () => sql.prepare("SELECT * FROM letters").all().map((r) => ({ ...r }));
  return { perReader, ask, rows };
}

afterEach(() => vi.restoreAllMocks());

describe("a letter that is right", () => {
  it("becomes one row with the country, both figures, the map and the reader's words", async () => {
    const { ask, rows } = setUp();
    const res = await ask(good);
    expect([res.status, await res.text()]).toEqual([204, ""]);
    expect(rows()).toEqual([{
      id: expect.stringMatching(/^[0-9a-f-]{36}$/), received: expect.stringMatching(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/), code: "PT", country: "Portugal",
      published: expect.stringMatching(/^€.+ at EU-average prices, €.+ after tax$/), figure: "€958.80 a month before tax, paid 14 times a year, for 2025",
      map: `${SITE}/?pick=PT&my=PT_958.8_14_gross_2025`, how: good.how, name: "Ana", email: "ana@example.org",
    }]);
  });
  it("needs no figure, name or address", async () => {
    const { ask, rows } = setUp();
    expect((await ask({ ...good, figure: "", name: "", email: "" })).status).toBe(204);
    expect(rows()).toMatchObject([{ figure: "", map: `${SITE}/?pick=PT`, name: "", email: "" }]);
  });
  it("is kept apart from one that arrives at the same moment", async () => {
    const { ask, rows } = setUp();
    await Promise.all([ask(good), ask({ ...good, how: "Me too" })]);
    expect(rows().map((r) => r.how).sort()).toEqual(["Me too", good.how]);
    expect(new Set(rows().map((r) => r.id)).size).toBe(2);
  });
});

describe("what a reader writes", () => {
  it("can't act as a command for the database", async () => {
    const { ask, rows } = setUp();
    const how = "'); DROP TABLE letters; --";
    expect((await ask({ ...good, how })).status).toBe(204);
    expect(rows()).toMatchObject([{ how }]);
  });
  it("is checked again, whatever the form let through", async () => {
    const { ask, rows } = setUp();
    for (const part of [{ code: "XX" }, { figure: "PT_1_99_gross_2025" }, { how: " " }, { email: "ana@example.org\r\nBcc: bo@example.org" }, { subject: "Buy" }, { how: "a".repeat(5000) }]) expect((await ask({ ...good, ...part })).status, JSON.stringify(part).slice(0, 60)).toBe(400);
    for (const body of ["", "{", "null", JSON.stringify({ ...good, more: "a".repeat(60_000) })]) expect((await ask(body)).status).toBe(400);
    expect(rows()).toEqual([]);
  });
  it("never makes the server open a link, and is never logged, even when storing fails", async () => {
    const opened = vi.spyOn(globalThis, "fetch");
    const logs = (["log", "info", "warn", "error", "debug"] as const).map((k) => vi.spyOn(console, k));
    expect((await setUp({ broken: true }).ask(good)).status).toBe(502);
    for (const spy of [opened, ...logs]) expect(spy).not.toHaveBeenCalled();
    for (const f of readdirSync("worker").filter((n) => n.endsWith(".ts") && !n.includes(".test."))) expect(readFileSync(`worker/${f}`, "utf8"), f).not.toMatch(/console|[^.]\bfetch\(["'`a-z]*(typed|how|url)|SELECT/);
  });
});

describe("the bare host", () => {
  it("leads to the map, where the site lives", async () => {
    const res = await setUp().ask(null, { method: "GET", path: "/.." });
    expect([res.status, res.headers.get("Location")]).toEqual([302, `${HOME}/`]);
    expect(readFileSync("wrangler.jsonc", "utf8")).toContain(`"base_path": "${HOME}"`);
  });
});

describe("who may send", () => {
  it("is our own site, by POST and as JSON, and nobody can read a letter back", async () => {
    const { ask, rows } = setUp();
    for (const Origin of ["https://evil.example", "null", "", "http://map.example"]) expect((await ask(good, { headers: { Origin } })).status, Origin).toBe(403);
    expect((await ask(good, { headers: { "Content-Type": "text/plain" } })).status).toBe(400);
    const got = await ask(good, { method: "GET" });
    expect([got.status, got.headers.get("Allow"), await got.text()]).toEqual([405, "POST", ""]);
    for (const path of ["/other", "/x/send", "/../send", "/../other/send", "/send/"]) expect((await ask(good, { path })).status, path).toBe(404);
    expect(rows()).toEqual([]);
  });
  it("is limited by address, and all together, without a cookie", async () => {
    for (const limits of [{ reader: false }, { everyone: false }]) {
      const { perReader, ask, rows } = setUp(limits);
      const res = await ask(good);
      expect([res.status, res.headers.get("Retry-After"), res.headers.get("Set-Cookie")]).toEqual([429, "60", null]);
      expect(perReader).toHaveBeenCalledWith({ key: "192.0.2.7" });
      expect(rows()).toEqual([]);
    }
  });
});
