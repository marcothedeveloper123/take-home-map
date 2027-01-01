import { expect, it } from "vitest";
import { readAmount } from "./format.ts";

it("reads an amount however the reader writes it", () => {
  const cases = { "958.80": 958.8, "958,80": 958.8, "1.186,55": 1186.55, "1,186.55": 1186.55, "1 186": 1186, "1.186": 1186, "€16,749": 16749, "6,240,000": 6240000, "520 000 HUF": 520000 };
  for (const [typed, n] of Object.entries(cases)) expect(readAmount(typed), typed).toBe(n);
  for (const typed of ["", "abc", "0", "-5", "12x4"]) expect(readAmount(typed), typed).toBeUndefined();
});
