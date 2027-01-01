export type Point = [number, number];
export type Ring = Point[];

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What a frame shows of any flat drawing. */
export interface View {
  x: number;
  y: number;
  /** Screen pixels for one unit of the drawing. */
  z: number;
}

/** Reads an outline made only of straight lines: "M1 2L3 4Z". */
export function rings(d: string): Ring[] {
  return d
    .split("M")
    .slice(1)
    .map((r) => r.replace("Z", "").split("L").map((p) => p.split(" ").map(Number) as Point));
}

const edges = (r: Ring) => r.map((a, i) => [a, r[(i + 1) % r.length]!] as const);

export function size(r: Ring): number {
  return Math.abs(edges(r).reduce((sum, [a, b]) => sum + a[0] * b[1] - b[0] * a[1], 0)) / 2;
}

export const largest = (rs: Ring[]) => rs.reduce((a, b) => (size(b) > size(a) ? b : a));

export function bounds(r: Ring): Box {
  const xs = r.map((p) => p[0]);
  const ys = r.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

export function inside(r: Ring, x: number, y: number): boolean {
  let hit = false;
  for (const [a, b] of edges(r)) {
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

/** Diagonal stripes cut to the outline, as one path. */
export function stripes(rs: Ring[], gap: number): string {
  const turned = rs.filter((r) => size(r) > 12).map((r) => r.map(([x, y]) => [(x + y) / Math.SQRT2, (y - x) / Math.SQRT2] as Point));
  if (!turned.length) return "";
  const all = turned.flat().map((p) => p[1]);
  const end = Math.max(...all);
  const point = (u: number, v: number) => `${((u - v) / Math.SQRT2).toFixed(1)} ${((u + v) / Math.SQRT2).toFixed(1)}`;
  let path = "";
  for (let v = Math.floor(Math.min(...all) / gap) * gap + gap / 2; v < end; v += gap) {
    const cuts = turned
      .flatMap(edges)
      .filter(([a, b]) => a[1] > v !== b[1] > v)
      .map(([a, b]) => a[0] + ((v - a[1]) * (b[0] - a[0])) / (b[1] - a[1]))
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      if (cuts[i + 1]! - cuts[i]! > 1.5) path += `M${point(cuts[i]!, v)}L${point(cuts[i + 1]!, v)}`;
    }
  }
  return path;
}
