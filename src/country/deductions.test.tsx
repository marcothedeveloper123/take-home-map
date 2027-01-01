// @vitest-environment jsdom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { freshTab, open } from "../testing/browser.tsx";
import { shownSources } from "./compare.ts";
import { tallest } from "./MapBar.tsx";
import { fixedAreas } from "../testing/figures.ts";

freshTab();

describe("deductions a source had already taken off", () => {
  it("are named in words, without a part for tax, on the payslip and in the panel", async () => {
    const words = { gross: undefined, partly: "Contributions already taken off", net: "Already after tax" };
    expect(fixedAreas.filter((a) => a.sources[0]!.basis !== "gross").map((a) => a.code).sort()).toEqual(["AT", "FR", "HR", "LV", "RS", "SI"]);
    for (const { code, sources } of fixedAreas) {
      open(`/country/${code}`);
      await screen.findByRole("heading", { level: 1 });
      await waitFor(() => expect(document.querySelector(".bar")).toBeTruthy());
      const barred = shownSources({ sources });
      const bars = [...document.querySelectorAll(".parts .bar")];
      const [main] = document.querySelectorAll(".first .bar");
      expect(Boolean(main!.querySelector(".bar-tax")), code).toBe(tallest({ sources }).basis === "gross");
      if (barred.length < 2) barred.length = 0;
      expect(bars.map((b) => b.querySelector(".bar-off")?.textContent), code).toEqual(barred.map((s) => words[s.basis]));
      expect(bars.map((b) => Boolean(b.querySelector(".bar-tax"))), code).toEqual(barred.map((s) => s.basis === "gross"));
      cleanup();
      open(`/?pick=${code}`);
      await screen.findByRole("link", { name: "See the full payslip" });
      expect(Boolean(document.querySelector(".strip")), code).toBe(sources[0]!.basis === "gross");
      const said = words[sources[0]!.basis];
      if (said) expect(document.querySelector(".panel")!.textContent!.toLowerCase(), code).toContain(said.toLowerCase());
      cleanup();
    }
  }, 60_000);
});
