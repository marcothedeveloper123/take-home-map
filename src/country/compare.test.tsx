// @vitest-environment jsdom
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DISAGREE_ABOVE, gap, published, takeHome } from "../lib/pay.ts";
import { freshTab, open } from "../testing/browser.tsx";
import { areaIn, fixedAreas, liveAreas } from "../testing/figures.ts";
import { apart, check, shownSources } from "./compare.ts";

freshTab();
const area = areaIn(fixedAreas);
const names = () => [...document.querySelectorAll(".lane-room .bar-name")].map((n) => n.textContent!.replace(" (opens in a new tab)", ""));

describe("one bar where the sources agree", () => {
  it("says what the second source gives, and why the first is used", () => {
    expect(check(area("CZ"))).toBe("Checked against Eurostat’s 2022 survey, which gives €1,520 a month after tax. That is 6% higher, and within our 10% limit, so we use the figure from the statistics office.");
    expect(check(area("HR"))).toBe("Checked against Eurostat’s 2022 survey, which gives €1,140 a month after tax. The figure from the statistics office is 9% higher, and that is within our 10% limit, so we use it.");
    expect(check(area("FR"))).toContain("so we use the figure from Insee.");
  });
  it("opens the second source's steps, each of which explains itself", async () => {
    open("/country/CZ");
    await screen.findByRole("region", { name: "Statistics office" });
    expect(names(), "the only bar needs no name").toEqual([]);
    expect(screen.queryByRole("region", { name: "Eurostat survey" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Show the steps of Eurostat’s 2022 survey" }));
    const steps = within(screen.getByRole("region", { name: "Eurostat survey" }));
    expect(steps.getByRole("link", { name: /^Eurostat survey/ })).toBeTruthy();
    await userEvent.click(steps.getByRole("button", { name: "€1,520, Eurostat survey" }));
    expect(document.querySelectorAll(".step")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: /^Hide the steps/ }));
    expect(document.querySelectorAll(".step")).toHaveLength(0);
  });
});

it("shows two named bars where the sources disagree, and says how far apart they are", async () => {
  expect(["PT", "EE", "CY", "EL", "SI"].map((c) => apart(area(c))?.match(/[\d.]+%/)?.[0])).toEqual(["17%", "10.5%", "15%", "30%", "23%"]);
  open("/country/PT");
  await screen.findByText(/^Two official sources are 17% apart, so we show both\./);
  expect(names()).toEqual(["Employer records, 2024", "Eurostat survey, 2022"]);
  expect(screen.queryByText(/^Checked against/)).toBeNull();
});

it("has one bar without a name for a country with one source", async () => {
  open("/country/RS");
  await screen.findByRole("region", { name: "Statistics office" });
  expect(document.querySelectorAll(".bar")).toHaveLength(1);
  expect(names()).toEqual([]);
  expect([apart(area("RS")), check(area("RS"))]).toEqual([undefined, undefined]);
});

it.each([["CZ?change", ["On the map", "Your version"]], ["PT?change", ["On the map", "Your version", "Employer records, 2024", "Eurostat survey, 2022"]], ["CZ?my=CZ_45000_12_gross_2025", ["On the map", "Reader’s version"]]])("puts a reader's bar beside the map's figure on %s", async (address, expected) => {
  open(`/country/${address}`);
  await screen.findByRole("region", { name: expected[1]! });
  expect(names()).toEqual(expected);
  cleanup();
});

it.each(liveAreas.map((a) => [a.code, a] as const))("%s has two bars exactly when its two sources are further apart than the limit", (_, a) => {
  const [first = 0, second] = a.sources.map(takeHome);
  const far = second !== undefined && gap(first, second) > DISAGREE_ABOVE;
  expect(shownSources(a)).toHaveLength(far ? 2 : 1);
  expect([Boolean(apart(a)), Boolean(check(a))]).toEqual([far, second !== undefined && !far]);
  if (published(a).kind === "disagree") expect(far).toBe(true);
  expect(`${a.intro} ${a.notes.join(" ")}`).not.toMatch(/similar result|almost the same|sources disagree|within 10%/);
});
