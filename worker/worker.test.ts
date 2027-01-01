import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ADDRESS } from "../src/lib/contact.ts";
import { SENDER } from "./addresses.ts";
import type { Email } from "./email.ts";
import worker, { type Env } from "./index.ts";

const SITE = "https://map.example/take-home";
const good = { code: "PT", figure: "PT_958.8_14_gross_2025", source: "https://www.ine.pt/pay", message: "Table 3", name: "Ana", email: "ana@example.org", subject: "" };

function setUp({ reader = true, everyone = true, send = async (_: Email): Promise<unknown> => ({}) } = {}) {
  const sent = vi.fn(send);
  const perReader = vi.fn(async (_: { key: string }) => ({ success: reader }));
  const env: Env = { EMAIL: { send: sent }, PER_READER: { limit: perReader }, EVERYONE: { limit: async () => ({ success: everyone }) } };
  const ask = (body: unknown, { headers = {}, method = "POST", path = "/send" }: { headers?: Record<string, string>; method?: string; path?: string } = {}) =>
    worker.fetch(new Request(SITE + path, { method, headers: { Origin: "https://map.example", "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.7", ...headers }, ...(method === "POST" && { body: typeof body === "string" ? body : JSON.stringify(body) }) }), env);
  return { sent, perReader, ask };
}
const textOf = (sent: ReturnType<typeof setUp>["sent"]) => sent.mock.calls[0]![0].text;

afterEach(() => vi.restoreAllMocks());

describe("a letter that is right", () => {
  it("becomes one plain email with the country, the figure, the source and the links", async () => {
    const { sent, ask } = setUp();
    const res = await ask(good);
    expect([res.status, await res.text()]).toEqual([204, ""]);
    expect(sent).toHaveBeenCalledTimes(1);
    expect(sent.mock.calls[0]![0]).toMatchObject({ from: SENDER, to: ADDRESS, subject: "A figure for Portugal", replyTo: "ana@example.org" });
    expect(Object.keys(sent.mock.calls[0]![0]).sort()).toEqual(["from", "replyTo", "subject", "text", "to"]);
    for (const line of ["Their figure: €958.80 a month before tax, paid 14 times a year, for 2025", "After tax: €878.10 a month.", `Their map: ${SITE}/?pick=PT&my=PT_958.8_14_gross_2025`, `Its working: ${SITE}/country/PT?my=PT_958.8_14_gross_2025`, "\nhttps://www.ine.pt/pay\n", "> Table 3", "Name: Ana"]) expect(textOf(sent)).toContain(line);
  });
  it("can be a source alone, from somebody who gives no name", async () => {
    const { sent, ask } = setUp();
    expect((await ask({ ...good, figure: "", message: "", name: "", email: "" })).status).toBe(204);
    expect(sent.mock.calls[0]![0].subject).toBe("A source for Portugal");
    expect(sent.mock.calls[0]![0]).not.toHaveProperty("replyTo");
    expect(textOf(sent)).toContain("without a figure");
  });
});

describe("what a reader writes", () => {
  it("stays out of the headers, and can't pass for our words", async () => {
    const { sent, ask } = setUp();
    await ask({ ...good, name: "Ana\nEmail: boss@example.org", message: "Hi\r\nTheir source: https://evil.example\u202e\u0007" });
    const { subject, from, to } = sent.mock.calls[0]![0];
    expect([subject, from, to]).toEqual(["A figure for Portugal", SENDER, ADDRESS]);
    expect(textOf(sent)).toContain("> Hi\n> Their source: https://evil.example\n");
    expect(textOf(sent)).toContain("Name: Ana Email: boss@example.org\n");
  });
  it("is checked again, whatever the form let through", async () => {
    const { sent, ask } = setUp();
    for (const part of [{ code: "XX" }, { figure: "PT_1_99_gross_2025" }, { source: "javascript:alert(1)" }, { email: "ana@example.org\r\nBcc: bo@example.org" }, { subject: "Buy" }, { message: "a".repeat(5000) }]) expect((await ask({ ...good, ...part })).status, JSON.stringify(part).slice(0, 60)).toBe(400);
    for (const body of ["", "{", "null", JSON.stringify({ ...good, more: "a".repeat(60_000) })]) expect((await ask(body)).status).toBe(400);
    expect(sent).not.toHaveBeenCalled();
  });
  it("never makes the server open a link, and is never logged, even when sending fails", async () => {
    const opened = vi.spyOn(globalThis, "fetch");
    const logs = (["log", "info", "warn", "error", "debug"] as const).map((k) => vi.spyOn(console, k));
    const { ask } = setUp({ send: async () => { throw new Error("no"); } });
    expect((await ask(good)).status).toBe(502);
    for (const spy of [opened, ...logs]) expect(spy).not.toHaveBeenCalled();
    for (const f of readdirSync("worker").filter((n) => !n.includes(".test."))) expect(readFileSync(`worker/${f}`, "utf8"), f).not.toMatch(/console|\bfetch\(["'`a-z]*(typed|source|url)/);
  });
});

describe("who may send", () => {
  it("is our own site, by POST and as JSON", async () => {
    const { sent, ask } = setUp();
    for (const Origin of ["https://evil.example", "null", "", "http://map.example"]) expect((await ask(good, { headers: { Origin } })).status, Origin).toBe(403);
    expect((await ask(good, { headers: { "Content-Type": "text/plain" } })).status).toBe(400);
    const got = await ask(good, { method: "GET" });
    expect([got.status, got.headers.get("Allow")]).toEqual([405, "POST"]);
    expect((await ask(good, { path: "/other" })).status).toBe(404);
    expect(sent).not.toHaveBeenCalled();
  });
  it("is limited by address, and all together, without a cookie", async () => {
    for (const limits of [{ reader: false }, { everyone: false }]) {
      const { sent, perReader, ask } = setUp(limits);
      const res = await ask(good);
      expect([res.status, res.headers.get("Retry-After"), res.headers.get("Set-Cookie")]).toEqual([429, "60", null]);
      expect(perReader).toHaveBeenCalledWith({ key: "192.0.2.7" });
      expect(sent).not.toHaveBeenCalled();
    }
  });
});
