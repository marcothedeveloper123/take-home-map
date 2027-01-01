import { describe, expect, it } from "vitest";
import { listNumber, ten } from "../lib/format.ts";
import { homeOf } from "../lib/pay.ts";
import { rank } from "../lib/rank.ts";
import { liveAreas } from "../testing/figures.ts";
import { ATLAS, CLOSEST, outline } from "./atlas.ts";
import { closeUp, europe } from "./frames.ts";
import { label, labelBeside, labelWithin, neverFits } from "./labels.ts";
import { SIZES } from "./lettering.ts";
import { inside } from "./geometry.ts";

const all = rank(liveAreas);
const split = all.filter((r) => r.figure.kind === "disagree");
const sizes = [[320, 340], [390, 440], [664, 768], [1070, 900]] as const;
const MOST = [30, 66, 120];
const ZOOMS = [0.31, 0.43, 0.7, 1, 1.5, 2.2, 3.3, 4.5, CLOSEST];

describe("map labels where sources disagree", () => {
  it.each(split.map((r) => [r.area.code, r] as const))("%s shows both figures or none, never the value halfway", (code, { figure }) => {
    const both = `€${ten(figure.low)}–${ten(figure.high)}`;
    const zooms = [...ZOOMS, ...sizes.flatMap(([w, h]) => [europe(w, h).z, closeUp(code, w, h).z])];
    for (const z of zooms)
      for (const most of MOST) {
        const l = label(outline(code)!, figure, most, z);
        if (l) expect(l.lines.join("").replace("€", "")).toBe(both.replace("€", ""));
        expect(l?.lines ?? []).not.toContain(ten(figure.value));
      }
  });
  it("finds room for both figures on every country page", () => {
    for (const { area, figure } of split) expect(label(outline(area.code)!, figure, 88, closeUp(area.code, 640, 900).z), area.code).not.toBeNull();
  });
});

describe("figures at every zoom", () => {
  it("shows some on the whole map of a phone, none below 12 pixels", () => {
    const shown = all.flatMap(({ area, figure }) => label(outline(area.code)!, figure, 66, europe(390, 440).z) ?? []);
    expect(shown.length).toBeGreaterThanOrEqual(10);
    for (const l of shown) expect(SIZES).toContain(l.size);
    expect(Math.min(...SIZES)).toBe(12);
  });
  it("grows a figure with its country, in a few fixed sizes, up to the one asked for", () => {
    const size = (code: string, z: number) => label(outline(code)!, all.find((r) => r.area.code === code)!.figure, 66, z)!.size;
    expect(size("FR", 0.5)).toBeGreaterThan(size("CZ", 0.5));
    expect(size("FR", 1)).toBeGreaterThan(size("FR", 0.5));
    expect(size("FR", CLOSEST)).toBe(48);
  });
  it("gives every country its figure at the closest zoom, Malta's from beside it", () => {
    const outside = all.filter(({ area, figure }) => neverFits(outline(area.code)!, figure));
    expect(outside.map((r) => r.area.code)).toEqual(["MT"]);
    for (const { area, figure } of outside)
      for (const z of [1.6, 3, CLOSEST]) {
        const l = labelBeside(outline(area.code)!, figure, z)!;
        expect([l.name, l.lines]).toEqual(["Malta", [listNumber(figure)]]);
        expect(ATLAS.some((a) => a.all.some((r) => inside(r, ...l.at)))).toBe(false);
      }
  });
  it("adds the pay after tax where it costs the large figure nothing, and for more countries closer by", () => {
    const at = (z: number) => all.flatMap(({ area, figure }) => label(outline(area.code)!, figure, 66, z) ?? []);
    const withPay = (z: number) => at(z).filter((l) => l.pay).length;
    expect(withPay(1.5)).toBeGreaterThan(withPay(0.7));
    expect(withPay(CLOSEST)).toBeGreaterThanOrEqual(30);
    for (const { area, figure } of all)
      for (const z of ZOOMS) {
        const l = label(outline(area.code)!, figure, 66, z);
        if (l?.pay) expect(l.pay.replace("€", ""), area.code).toBe(listNumber(homeOf(figure)).replace("€", ""));
      }
  });
  it("gives every figure at one zoom its € sign, or none of them", () => {
    for (const z of [...ZOOMS, 1.25, 1.35, 1.6]) {
      const shown = all.flatMap(({ area, figure }) => label(outline(area.code)!, figure, 66, z) ?? (z > 1.5 && labelBeside(outline(area.code)!, figure, z)) ?? []).filter((l) => l !== false);
      const signs = new Set(shown.flatMap((l) => [l.lines.join(""), ...(l.pay ? [l.pay] : [])]).map((text) => text.includes("€")));
      expect([...signs], String(z)).toEqual([z > 1.3]);
    }
  });
  it("moves a big country's label into the part that shows", () => {
    const { figure } = all.find((r) => r.area.code === "ES")!;
    const o = outline("ES")!;
    const seen = { x: o.box.x + 60, y: o.box.y + 110, w: 60, h: 60 };
    const [x, y] = labelWithin(o, figure, 34, CLOSEST, seen)!.at;
    expect(x > seen.x && x < seen.x + seen.w && y > seen.y && y < seen.y + seen.h).toBe(true);
  });
});
