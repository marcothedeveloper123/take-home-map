import { readFileSync } from "node:fs";
import type { Area, AreaFile } from "../lib/types.ts";

const read = (file: string) => (JSON.parse(readFileSync(file, "utf8")) as AreaFile).areas;

/** What the site shows today. Use it for rules that must hold whatever the figures are. */
export const liveAreas = read("public/areas.json");

/** A copy from 1 January 2027 that never changes. Use it where a test names a figure, so that correcting a country breaks no test. */
export const fixedFile = readFileSync("src/testing/fixed-areas.json", "utf8");
export const fixedAreas = read("src/testing/fixed-areas.json");

export const areaIn = (areas: Area[]) => (code: string) => areas.find((a) => a.code === code)!;
