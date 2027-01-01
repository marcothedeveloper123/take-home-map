import type { Figure } from "../lib/types.ts";
import { listNumber } from "../lib/format.ts";
import { homeOf } from "../lib/pay.ts";
import type { Outline } from "./atlas.ts";
import { figureWidth, nameWidth, payWidth } from "./lettering.ts";
import { type Box, inside, type Point, type View } from "./geometry.ts";
import { meets } from "./visibleLabels.ts";

/** Sizes of the tag's words, in pixels. style.css sets the same ones. */
const [NAME, NUMBER, PAY, GAP, HEIGHT, ARROW, PAD] = [17, 24, 14, 8, 52, 17, 10];
/** How far a tag may stand from its country, in pixels, and how finely places are tried. */
const [FAR, STEP] = [240, 6];

export interface Tag {
  /** The tag's middle, in pixels from the country's. */
  off: Point;
  w: number;
  h: number;
  /** From the tag's edge to the country, when the tag stands beside it. */
  line?: Point;
}

/** A very long name goes on two lines, or its tag would be as wide as a small phone. */
export function nameLines(name: string): string[] {
  const cut = name.length > 16 ? name.lastIndexOf(" ") : -1;
  return cut < 0 ? [name] : [name.slice(0, cut), name.slice(cut + 1)];
}

/** The pay itself, small under the name: "€1,430 after tax". */
export const payLine = (f: Figure) => `${listNumber(homeOf(f))} after tax`;

function sizeOf(name: string, f: Figure): Point {
  const lines = nameLines(name);
  const wide = Math.max(...lines.map((l) => nameWidth(l, NAME)));
  return [Math.ceil(Math.max(wide + GAP + figureWidth(listNumber(f), NUMBER), payWidth(payLine(f), PAY) * 0.9) + ARROW + PAD * 2), HEIGHT + (lines.length - 1) * 10];
}

const wider = (b: Box, by: number): Box => ({ x: b.x - by, y: b.y - by, w: b.w + by * 2, h: b.h + by * 2 });

/** Where a line may leave the tag: the point of its edge nearest to the country, and then others along that edge. */
function leaves([dx, dy]: Point, w: number, h: number): Point[] {
  const near = (d: number, half: number) => Math.max(d - half, Math.min(d + half, 0));
  if (Math.abs(dy) <= h / 2) return [[near(dx, w / 2), near(dy, h / 2 - 8)]];
  const edge = near(dy, h / 2);
  return [near(dx, w / 2 - 12), ...[0, -0.4, 0.4, -0.2, 0.2].map((i) => dx + w * i)].map((x) => [x, edge]);
}

/** Whether a line from `a` to `b` runs over one of the boxes. */
const crosses = (a: Point, b: Point, boxes: Box[]) => Array.from({ length: 21 }, (_, i) => i / 20).some((t) => {
  const [x, y] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return boxes.some((o) => x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h);
});

/** The most of a country that its own tag may hide, and the size in pixels below which a country only gets a line. */
const [HIDES, TINY] = [0.34, 30];
const ALONG = [-0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5];

/** Whether the tag lies partly on its country, so that the eye joins the two without a line. */
const touches = (o: Outline, box: Box, v: View) => ALONG.filter((i) => [0.15, 0.85].some((j) => inside(o.main, v.x + (box.x + box.w * (i + 0.5)) / v.z, v.y + (box.y + box.h * j) / v.z))).length > 1;

const shared = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const within = (a: Box, b: Box) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

/** Every place to try, the nearest first. */
const PLACES: Point[] = [];
for (let dx = -FAR; dx <= FAR; dx += STEP) for (let dy = -FAR; dy <= FAR; dy += STEP) PLACES.push([dx, dy]);

/**
 * The best place for the tag of a raised country: partly on it, or beside it with a line. It stays inside `open` and
 * clear of `taken`, which holds the other figures, the words and the buttons. Undefined when there is none.
 */
export function placeTag(o: Outline, f: Figure, v: View, open: Box, taken: Box[]): Tag | undefined {
  const [w, h] = sizeOf(o.name, f);
  const [x, y] = [(o.middle[0] - v.x) * v.z, (o.middle[1] - v.y) * v.z];
  if (!within({ x, y, w: 0, h: 0 }, open)) return undefined;
  const land: Box = { x: (o.box.x - v.x) * v.z, y: (o.box.y - v.y) * v.z, w: o.box.w * v.z, h: o.box.h * v.z };
  const blocked = taken.map((b) => wider(b, 3));
  const at = ([dx, dy]: Point): Box => ({ x: x + dx - w / 2, y: y + dy - h / 2, w, h });
  const far = ([dx, dy]: Point) => Math.hypot(Math.max(Math.abs(dx) - w / 2, 0), dy) + Math.abs(dx) * 0.15;
  const free = PLACES.filter((p) => within(at(p), open) && !blocked.some((b) => meets(at(p), b))).sort((a, b) => far(a) - far(b));

  const on = Math.max(land.w, land.h) < TINY ? undefined : free.find((p) => shared(at(p), land) < HIDES * land.w * land.h && touches(o, at(p), v));
  if (on) return { off: on, w, h };
  const apart = wider(land, 6);
  for (const off of free) {
    if (meets(at(off), apart)) continue;
    const line = leaves(off, w, h).find(([lx, ly]) => !crosses([x + lx, y + ly], [x, y], taken));
    if (line) return { off, w, h, line };
  }
  return undefined;
}
