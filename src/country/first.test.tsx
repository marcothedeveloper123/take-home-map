// @vitest-environment jsdom
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { freshTab, open } from "../testing/browser.tsx";
import { fixedAreas } from "../testing/figures.ts";
import { joined, mapFigure, mapPay } from "./prices.ts";

freshTab();

it.each(fixedAreas.map((a) => [a.code, a] as const))("%s says one thing first, and keeps how sure it is for below", async (code, area) => {
  open(`/country/${code}`);
  await screen.findByText("Half earn more, half earn less.");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(area.name);
  const first = document.querySelector(".first")!;
  expect(first.querySelectorAll(".bar")).toHaveLength(1);
  expect(first.querySelector(".bar-figure")!.textContent).toBe(mapFigure(area).join(" "));
  expect(first.querySelector(".bar-pay")!.textContent).toBe(`${mapPay(area)} a month after tax`);
  expect(first.textContent).toContain(joined(area));
  expect(first.textContent).toContain("Half earn more, half earn less.");
  expect(first.textContent, "sources, years, checks and hours come below").not.toMatch(/office|eurostat|survey|20\d\d|check|hours|apart/i);
  const parts = [...document.querySelectorAll(".part h2")].map((h) => h.textContent);
  expect(parts).toEqual(["How we work it out", "Sources", "What it counts and leaves out", ...(area.sources.length > 1 ? ["How the sources compare"] : [])]);
  for (const text of [area.intro, ...area.notes, ...area.sources.map((s) => s.coverage)]) expect(document.querySelector(".parts")!.textContent, text).toContain(text);
});
it("leads from the figure to its sum, and starts no change at a step that only Eurostat can change", async () => {
  Element.prototype.scrollIntoView = () => {};
  open("/country/CZ");
  await userEvent.click(await screen.findByRole("button", { name: /^€1,590 a month at EU-average prices/ }));
  expect(document.activeElement?.id).toBe("working");
  await userEvent.click(screen.getByRole("button", { name: "0.898, Statistics office" }));
  expect(screen.getByText(/price level in Czechia at 89.8 for 2025/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Does this look wrong?" }).closest(".step")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "€1,590, Statistics office" }));
  expect(document.querySelector(".step")!.textContent).toContain("÷ 0.898 = €1,58");
});
