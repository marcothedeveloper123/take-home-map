import { figure, published } from "./pay.ts";
import type { Area, Changes, Figure, Kind } from "./types.ts";

export interface Ranked {
  area: Area;
  figure: Figure;
  place: number;
}

/** Countries by what their pay buys at EU-average prices, highest first, on unrounded values. */
export function rank(areas: Area[], changes: Changes = {}): Ranked[] {
  return areas
    .filter((a) => a.level === "country")
    .map((area) => ({ area, figure: figure(area, changes), place: 0 }))
    .sort((a, b) => b.figure.value - a.figure.value || a.area.name.localeCompare(b.area.name))
    .map((r, i) => ({ ...r, place: i + 1 }));
}

export function countKinds(areas: Area[]): Record<Kind, number> {
  const count = { clear: 0, disagree: 0, estimate: 0 };
  for (const a of areas) if (a.level === "country") count[published(a).kind as Kind]++;
  return count;
}

/** The year the estimates start from, or nothing when they start from different years. */
export function estimateYear(areas: Area[]): number | undefined {
  const years = new Set(areas.filter((a) => a.estimate).map((a) => a.sources[0]?.year));
  return years.size === 1 ? [...years][0] : undefined;
}

export interface Move {
  from: number;
  to: number;
  /** Countries it passes, nearest to its old place first. */
  passed: Area[];
}

/** Where one country goes when only its own figure changes among the others given. */
export function move(areas: Area[], changes: Changes, code: string): Move {
  const { [code]: _, ...others } = changes;
  const before = rank(areas, others);
  const after = rank(areas, changes);
  const from = before.findIndex((r) => r.area.code === code);
  const to = after.findIndex((r) => r.area.code === code);
  const passed = before.slice(Math.min(from, to), Math.max(from, to) + 1).filter((r) => r.area.code !== code);
  if (to < from) passed.reverse();
  return { from: from + 1, to: to + 1, passed: passed.map((r) => r.area) };
}
