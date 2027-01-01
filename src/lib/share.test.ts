import { expect, it } from "vitest";
import { fixedAreas } from "../testing/figures.ts";
import { readChanges, writeChanges } from "./share.ts";
import type { Changes } from "./types.ts";

const changes: Changes = {
  PT: { amount: 958.8, payments: 14, basis: "gross", year: 2025 },
  LV: { amount: 15000, payments: 1, basis: "net", year: 2023 },
};

it("writes changes that read back the same", () => {
  const link = writeChanges(changes);
  expect(link).toBe("PT_958.8_14_gross_2025-LV_15000_1_net_2023");
  expect(readChanges(link, fixedAreas)).toEqual({ changes, damaged: false });
  expect(readChanges(null, fixedAreas)).toEqual({ changes: {}, damaged: false });
});

it("refuses a damaged link whole", () => {
  const good = "PT_958.8_14_gross_2025";
  const bad = ["PT_958.8_14_gross", "XX_900_12_net_2025", "PT_-5_12_net_2025", "PT_1e3_12_net_2025", "PT_900_12_gross_2019",
    "PT_900_3_net_2025", "PT_900_12_free_2025", "RS_900_12_gross_2025", "PT_0_12_net_2025", "PT_999999999_12_net_2025", "<script>", good];
  for (const part of bad) expect(readChanges(`${good}-${part}`, fixedAreas), part).toEqual({ changes: {}, damaged: true });
});
