import { describe, expect, it } from "vitest";
import { fixedAreas, liveAreas } from "../testing/figures.ts";
import { fillOf, PEN } from "./colour.ts";
import { contrast, lightness } from "./oklab.ts";
import { rank } from "./rank.ts";
import { barOf, FIGURE, inkOf, LEAST, paperOf, textOn, WORDS } from "./tone.ts";

const all = rank(liveAreas);

const on = (fill: string) => contrast(fill, textOn(fill));

describe("contrast for all 35 countries", () => {
  it("asks for 4.5 to 1 on the map, 7 to 1 in the bars and 10 to 1 for words", () => expect([LEAST, FIGURE, WORDS, all.length]).toEqual([4.5, 7, 10, 35]));
  it.each(all.map((r) => [r.area.code, r.figure] as const))("%s", (_, figure) => {
    const fill = fillOf(figure);
    expect(on(fill), "figures on the map").toBeGreaterThanOrEqual(LEAST);
    expect(on(fillOf(figure, true)), "figures while another country is picked").toBeGreaterThanOrEqual(FIGURE);
    expect(on(barOf(fill)), "figures in the bars").toBeGreaterThanOrEqual(FIGURE);
    expect(contrast(paperOf(fill), inkOf(fill)), "sentences, links and labels").toBeGreaterThanOrEqual(WORDS);
  });
  it("reaches 7 to 1 on the map for all but the darkest clay", () => {
    expect(rank(fixedAreas).filter((r) => on(fillOf(r.figure)) < FIGURE).map((r) => r.area.code).sort()).toEqual(["CH"]);
  });
  it("keeps a bar close to its country's colour on the map", () => {
    for (const r of all) expect(Math.abs(lightness(barOf(fillOf(r.figure))) - lightness(fillOf(r.figure))), r.area.code).toBeLessThan(0.12);
  });
  it("holds on the blue of a reader's own change", () => {
    expect(on(PEN)).toBeGreaterThanOrEqual(FIGURE);
    expect(contrast(paperOf(PEN), inkOf(PEN))).toBeGreaterThanOrEqual(WORDS);
  });
});
