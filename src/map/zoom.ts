import type { Point, View } from "./geometry.ts";

// Nothing here knows what is drawn, only how a frame moves over a flat drawing.

export interface Limits {
  w: number;
  h: number;
  /** The widest view, which shows everything. */
  home: View;
  /** The most pixels for one unit. */
  closest: number;
  /** Where the drawing ends. */
  paper: { right: number; bottom: number };
}

const between = (n: number, low: number, high: number) => Math.min(Math.max(n, low), Math.max(low, high));

export const isHome = (v: View, home: View) => v.z <= home.z * 1.01;

/** Keeps the zoom in range and the drawing in the frame. At the widest view this gives exactly `home`. */
export function limit(v: View, { w, h, home, closest, paper }: Limits): View {
  const z = between(v.z, home.z, closest);
  if (isHome({ ...v, z }, home)) return home;
  // The closer the view, the nearer its middle may come to the edge of the widest view.
  const loose = 0.5 * (1 - home.z / z);
  const hold = (at: number, side: number, from: number, end: number) => {
    const shown = side / z;
    const low = Math.max(from - loose * shown, Math.min(from, 0));
    const high = Math.min(from + side / home.z - shown + loose * shown, end - shown);
    return between(at, low, high);
  };
  return { z, x: hold(v.x, w, home.x, paper.right), y: hold(v.y, h, home.y, paper.bottom) };
}

/** Zooms while the spot under the pointer stays where it is. */
export function zoomAt(v: View, factor: number, [px, py]: Point, limits: Limits): View {
  const z = between(v.z * factor, limits.home.z, limits.closest);
  return limit({ z, x: v.x + px / v.z - px / z, y: v.y + py / v.z - py / z }, limits);
}

export const pan = (v: View, dx: number, dy: number, limits: Limits): View => limit({ ...v, x: v.x - dx / v.z, y: v.y - dy / v.z }, limits);

const middle = (ps: Point[]): Point => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
const spread = ([a, b]: Point[]) => (a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 1);

/** Follows one finger or two from where they were to where they are. */
export function follow(v: View, from: Point[], to: Point[], limits: Limits): View {
  const [a, b] = [middle(from), middle(to)];
  return pan(zoomAt(v, spread(to) / Math.max(spread(from), 1), a, limits), b[0] - a[0], b[1] - a[1], limits);
}

/** A view part of the way from one to another. Around a fixed spot, that spot stays still all the way. */
export function partWay(a: View, b: View, t: number): View {
  const z = a.z * (b.z / a.z) ** t;
  const s = Math.abs(a.z / b.z - 1) < 0.01 ? t : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
  return { z, x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s };
}

/** The same middle at the same zoom in a frame of another size. */
export const refit = (v: View, was: { w: number; h: number }, now: { w: number; h: number }): View => ({ z: v.z, x: v.x + (was.w - now.w) / 2 / v.z, y: v.y + (was.h - now.h) / 2 / v.z });
