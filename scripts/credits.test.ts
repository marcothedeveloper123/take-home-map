import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { CREDITS, licenceOf } from "../src/about/credits.ts";
import { liveAreas } from "../src/testing/figures.ts";
import { creditsDoc, uncredited } from "./build-credits.ts";

const all = [...CREDITS.offices, ...CREDITS.unconfirmed];

it("docs/credits.md matches the data (run npm run data)", () => {
  expect(readFileSync("docs/credits.md", "utf8")).toBe(creditsDoc(CREDITS, liveAreas));
});

it("credits every office whose figure is used, and no other", () => {
  expect(uncredited(CREDITS, liveAreas)).toEqual([]);
  const without = { ...CREDITS, offices: CREDITS.offices.filter((o) => o.area !== "PT") };
  expect(uncredited(without, liveAreas)).toEqual(["PT: data/credits.json has no credit for its source."]);
});

it("has a credit and a page of terms for each office whose terms are known", () => {
  expect(CREDITS.offices.filter((o) => !o.credit || !o.terms || licenceOf(o)?.url === "").map((o) => o.name)).toEqual([]);
  // Nothing is claimed for the others.
  expect(CREDITS.unconfirmed.filter((o) => o.credit || o.terms || o.licence).map((o) => o.name)).toEqual([]);
});

it("links only to secure addresses and to licence files that exist", () => {
  const texts = [...all.flatMap((o) => [o.credit ?? "", o.says]), ...CREDITS.made.map((m) => m.says)];
  const links = [...texts.join(" ").matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]!);
  expect(links.length).toBeGreaterThan(10);
  for (const to of links) expect(to.startsWith("/") ? existsSync(`public${to}`) : to.startsWith("https://"), to).toBe(true);
});
