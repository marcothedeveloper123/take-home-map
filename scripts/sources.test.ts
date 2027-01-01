import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { AreaFile } from "../src/lib/types.ts";
import { sourcesPage } from "./build-sources.ts";

it("docs/sources.md matches the data (run npm run data)", () => {
  const data = JSON.parse(readFileSync("public/areas.json", "utf8")) as AreaFile;
  expect(readFileSync("docs/sources.md", "utf8")).toBe(sourcesPage(data));
});
