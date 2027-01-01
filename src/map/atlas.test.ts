import { expect, it } from "vitest";
import { buildAreas } from "../../scripts/build-areas.ts";
import { outline } from "./atlas.ts";

it("draws every country in the table, under the same name", () => {
  for (const { code, name } of buildAreas()) expect(outline(code)?.name).toBe(name);
});
