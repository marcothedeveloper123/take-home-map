import { published } from "./pay.ts";
import type { Area } from "./types.ts";

/** How many times the lowest pay in the EU the highest is, before and after the step for prices. Unrounded, and only from published figures. */
export function spread(areas: Area[]) {
  const all = areas.filter((a) => a.eu && a.level === "country").map(published);
  const times = (values: number[]) => Math.max(...values) / Math.min(...values);
  return { pay: times(all.map((f) => f.home.value)), buys: times(all.map((f) => f.value)) };
}

/** What adjusting for prices does to the distance between countries, in one sentence for the list. */
export function spreadWords(areas: Area[]): string {
  const { pay, buys } = spread(areas);
  return `Within the EU, the highest typical pay is ${pay.toFixed(1)} times the lowest. After adjusting for prices, it’s ${buys.toFixed(1)} times.`;
}
