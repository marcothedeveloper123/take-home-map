import type { Figure } from "../lib/types.ts";
import { listNumber } from "../lib/format.ts";
import { homeOf } from "../lib/pay.ts";
import { ATLAS, CLOSEST, type Outline } from "./atlas.ts";
import { findRoom } from "./findRoom.ts";
import { FIGURES, LINE_GAP, mapWidth, nameGap, nameSize, nameWidth, onMap, payWidth, SIZES, SMALLEST } from "./lettering.ts";
import { type Box, inside, type Point } from "./geometry.ts";

/** Words on the map. Places are in the map's units and sizes in pixels, so the words keep their size. */
export interface Label {
  at: Point;
  size: number;
  width: number;
  height: number;
  name?: string;
  /** The pay after tax, small under the figure where its country has room for both. */
  pay?: string;
  /** One line, or two when a range is split. */
  lines: string[];
  /** For a label beside its country: where its line starts and ends, from the label's middle in pixels and on the map. */
  line?: { from: Point; to: Point };
}

/** Rounded down in small steps, so that a label worked out once serves every zoom near it. */
const near = (z: number) => 1.04 ** Math.floor(Math.log(z) / Math.log(1.04) + 1e-6);

const SHORT: Record<string, string> = { UK: "UK" };
const known = new Map<string, Label | null>();

/** A range goes on one line where it fits and on two where it doesn't. */
const layouts = (number: string) => {
  const [low, high] = number.split("–");
  return high ? [[number], [`${low}–`, high]] : [[number]];
};

function shape(o: Outline, lines: string[], size: number, named: boolean, pay?: string) {
  const name = SHORT[o.code] ?? o.name;
  const small = nameSize(size);
  const width = Math.max(...lines.map((l) => mapWidth(l, size)), mapWidth(`${lines[1] ?? ""}–`, lines[1] ? size : 0), named ? nameWidth(name, small) : 0, pay ? payWidth(pay, small) : 0);
  const height = size * (FIGURES.tall * lines.length + LINE_GAP * (lines.length - 1)) + (small * FIGURES.tall + nameGap(size)) * (Number(named) + (pay ? 1 : 0));
  return { size, width, height, lines, ...(named && { name }), ...(pay && { pay }) };
}

/** The figure as large as its country allows, with the name where that costs it little, and the pay after tax where that costs it nothing. */
function place(o: Outline, f: Figure, most: number, z: number, within?: Box): Label | null {
  const [number, pay] = [listNumber(f), listNumber(homeOf(f))].map((n) => onMap(n, near(z))) as [string, string];
  const backed = f.kind === "disagree";
  // White letters vanish over the sea, so a changed figure stays inside its border.
  const enough = f.kind === "changed" ? 0.995 : undefined;
  const middle: Point = within ? [within.x + within.w / 2, within.y + within.h / 2] : o.middle;
  const attempt = (named: boolean, pay?: string) => (size: number): Label | null => {
    // A label over stripes has its own background, so it may come closer to the border.
    const air = backed ? 2 : Math.max(2, size * 0.16);
    let best: Label | null = null;
    for (const lines of layouts(number)) {
      const s = shape(o, lines, size, named, pay);
      const at = findRoom(o.main, middle, (s.width + air * 2) / z, (s.height + air * 2) / z, within, enough);
      if (at) best ??= { at, ...s };
    }
    return best;
  };
  const withPay = (l: Label | null) => l && ((nameSize(l.size) && attempt(Boolean(l.name), pay)(l.size)) || l);
  const sizes = SIZES.filter((s) => s <= most).reverse();
  const first = sizes.findIndex((s) => attempt(false)(s));
  if (first < 0) return null;
  // A figure gives up one step for its name, and no more.
  for (const s of sizes.slice(first, first + 2)) {
    const named = nameSize(s) ? attempt(true)(s) : null;
    if (named) return withPay(named);
  }
  return withPay(attempt(false)(sizes[first]!));
}

export function label(o: Outline, f: Figure, most: number, z: number): Label | null {
  const number = listNumber(f);
  const step = near(z);
  const key = [o.code, number, f.home.value.toFixed(1), most, step.toFixed(3), f.kind].join();
  let found = known.get(key);
  if (found === undefined) {
    found = place(o, f, most, step);
    known.set(key, found);
  }
  return found;
}

/** The label of a country whose usual spot is out of sight, in the part that shows. */
export const labelWithin = (o: Outline, f: Figure, most: number, z: number, seen: Box) =>
  place(o, f, most, z, seen);

/** Whether a country stays too small for its figure however close the map comes. */
export const neverFits = (o: Outline, f: Figure) => !label(o, f, SMALLEST, CLOSEST);

/** Size of a figure beside its country. */
const BESIDE = 24;
const WAYS: Point[] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

/** A label beside a tiny country, over sea or unmapped land, with a line to it. */
export function labelBeside(o: Outline, f: Figure, z: number): Label | null {
  const s = shape(o, [onMap(listNumber(f), near(z))], BESIDE, true, onMap(listNumber(homeOf(f)), near(z)));
  for (const [dx, dy] of WAYS) {
    const gap = 20;
    const away: Point = [dx * (o.box.w * z / 2 + gap + s.width / 2), dy * (o.box.h * z / 2 + gap + s.height / 2)];
    const at: Point = [o.middle[0] + away[0] / z, o.middle[1] + away[1] / z];
    const over = [-0.5, -0.25, 0, 0.25, 0.5].some((i) => [-0.5, 0, 0.5].some((j) => {
      const [x, y] = [at[0] + (i * s.width) / z, at[1] + (j * s.height) / z];
      return ATLAS.some((a) => a.all.some((r) => inside(r, x, y)));
    }));
    if (!over) return { at, ...s, line: { from: [-dx * (s.width / 2 + 4), -dy * (s.height / 2 + 2)], to: o.middle } };
  }
  return null;
}
