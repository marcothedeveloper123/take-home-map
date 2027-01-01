import { describe, expect, it } from "vitest";
import { fixedAreas } from "../testing/figures.ts";
import { HIGHEST, LOWEST, payColour } from "./colour.ts";
import { apart, contrast } from "./oklab.ts";
import { rank } from "./rank.ts";
import { barOf, FIGURE, LEAST, textOn } from "./tone.ts";

const at = (t: number) => payColour(LOWEST * (HIGHEST / LOWEST) ** t);
const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => at(i / n));

describe("the colours of pay", () => {
  it("change evenly from the lowest pay to the highest", () => {
    const colours = steps(60);
    const sizes = colours.slice(1).map((c, i) => apart(colours[i]!, c));
    const usual = sizes.reduce((a, b) => a + b) / sizes.length;
    expect(Math.max(...sizes)).toBeLessThan(usual * 1.25);
    // The scale turns from green to orange at sand, and a straight line cuts that one corner.
    expect(sizes.sort((a, b) => a - b)[1]).toBeGreaterThan(usual * 0.75);
  });
  it("carry a readable figure at every pay level, on the map and in a bar", () => {
    for (const c of steps(1000)) {
      expect(contrast(c, textOn(c)), c).toBeGreaterThanOrEqual(LEAST);
      expect(contrast(barOf(c), textOn(barOf(c))), c).toBeGreaterThanOrEqual(FIGURE);
    }
  });
  it("look close for Ireland, Norway and Denmark, whose pay buys nearly the same", () => {
    const colour = Object.fromEntries(rank(fixedAreas).map((r) => [r.area.code, payColour(r.figure.value)]));
    const whole = steps(60).reduce((sum, c, i, all) => sum + (i ? apart(all[i - 1]!, c) : 0), 0);
    for (const [a, b] of [["IE", "NO"], ["IE", "DK"], ["NO", "DK"]] as const) expect(apart(colour[a]!, colour[b]!) / whole, `${a} and ${b}`).toBeLessThan(0.05);
  });
});
