import { CLOSEST, DRAWN, EUROPE, outline } from "./atlas.ts";
import type { Box, View } from "./geometry.ts";

/** Keeps the cut edge of the drawn land off the screen. */
function clamp(v: View, w: number, h: number): View {
  const x = Math.min(v.x, DRAWN.right - w / v.z);
  const y = Math.min(v.y, DRAWN.bottom - h / v.z);
  return { ...v, x, y };
}

/** What lies over the edges of a frame, in pixels from each side. */
export interface Sides {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** All of Europe in the open part of a frame, with a little sea around it. */
export function europe(w: number, h: number, over: Partial<Sides> = {}): View {
  const { top = 0, right = 0, bottom = 0, left = 0 } = over;
  const [free, tall] = [w - left - right, h - top - bottom];
  const air = Math.max(8, Math.min(free, tall) * 0.025);
  const z = Math.max(Math.min((free - air * 2) / EUROPE.w, (tall - air * 2) / EUROPE.h), 0.05);
  return clamp({ z, x: EUROPE.x - (free / z - EUROPE.w) / 2 - left / z, y: EUROPE.y - (tall / z - EUROPE.h) / 2 - top / z }, w, h);
}

/** The row of zoom buttons at the top, in pixels. */
const ROW = 58;
/** The part of an open space that the zoom buttons leave free, unless little would be left. */
export const below = (open: Box): Box => (open.h > 200 ? { ...open, y: open.y + ROW, h: open.h - ROW } : open);

/** One country in the open part of a frame, close enough to read and far enough to show its neighbours. */
export function closeUp(code: string, w: number, h: number, most = 2.1, open: Box = { x: 0, y: 0, w, h }): View {
  const o = outline(code);
  if (!o) return europe(w, h);
  const whole = Math.min((0.8 * open.w) / o.box.w, (0.8 * open.h) / o.box.h);
  const visible = 110 / Math.max(o.box.w, o.box.h);
  const z = Math.max(Math.min(whole, most), Math.min(visible, CLOSEST));
  const [cx, cy] = [o.box.x + o.box.w / 2, o.box.y + o.box.h / 2];
  return clamp({ z, x: cx - (open.x + open.w / 2) / z, y: cy - (open.y + open.h / 2) / z }, w, h);
}

/** What is left of a frame once its sides are covered. */
export const openPart = (w: number, h: number, c: Sides): Box => ({ x: c.left, y: c.top, w: w - c.left - c.right, h: h - c.top - c.bottom });
