import { type Box, bounds, type Point, type Ring } from "./geometry.ts";

const CELLS = 96;
/** A corner of the rectangle, which holds no ink, may just cross the border. */
const ENOUGH = 0.97;
interface Mask extends Box {
  step: number;
  cols: number;
  rows: number;
  /** How many cells above and to the left are inside the outline, so any rectangle is counted in one step. */
  sum: Int32Array;
}
const masks = new WeakMap<Ring, Mask>();

function maskOf(r: Ring): Mask {
  const ready = masks.get(r);
  if (ready) return ready;
  const box = bounds(r);
  const step = Math.max(box.w, box.h) / CELLS;
  const [cols, rows] = [Math.ceil(box.w / step), Math.ceil(box.h / step)];
  const sum = new Int32Array((cols + 1) * (rows + 1));
  for (let j = 0; j < rows; j++) {
    const y = box.y + (j + 0.5) * step;
    const cuts: number[] = [];
    r.forEach((a, i) => {
      const b = r[(i + 1) % r.length]!;
      if (a[1] > y !== b[1] > y) cuts.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
    });
    cuts.sort((a, b) => a - b);
    let [line, k] = [0, 0];
    for (let i = 0; i < cols; i++) {
      const x = box.x + (i + 0.5) * step;
      while (k < cuts.length && cuts[k]! < x) k++;
      line += k % 2;
      sum[(j + 1) * (cols + 1) + i + 1] = sum[j * (cols + 1) + i + 1]! + line;
    }
  }
  const mask = { ...box, step, cols, rows, sum };
  masks.set(r, mask);
  return mask;
}

/** The spot nearest the middle where a rectangle of this size stays inside the outline, and inside `within`. */
export function findRoom(r: Ring, middle: Point, w: number, h: number, within?: Box, enough = ENOUGH): Point | undefined {
  const m = maskOf(r);
  const [wide, tall] = [Math.max(1, Math.ceil(w / m.step)), Math.max(1, Math.ceil(h / m.step))];
  let best: Point | undefined;
  let least = Infinity;
  const line = m.cols + 1;
  for (let j = 0; j + tall <= m.rows; j++)
    for (let i = 0; i + wide <= m.cols; i++) {
      const [x, y] = [m.x + (i + wide / 2) * m.step, m.y + (j + tall / 2) * m.step];
      const gap = (x - middle[0]) ** 2 + (y - middle[1]) ** 2;
      if (gap >= least) continue;
      if (within && (x - w / 2 < within.x || y - h / 2 < within.y || x + w / 2 > within.x + within.w || y + h / 2 > within.y + within.h)) continue;
      const [top, foot] = [j * line + i, (j + tall) * line + i];
      if (m.sum[foot + wide]! - m.sum[foot]! - m.sum[top + wide]! + m.sum[top]! < wide * tall * enough) continue;
      best = [x, y];
      least = gap;
    }
  return best;
}
