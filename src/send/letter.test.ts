import { describe, expect, it } from "vitest";
import { fixedAreas } from "../testing/figures.ts";
import { checkLetter, isEmail, type Letter, LONGEST } from "./letter.ts";

const good: Letter = { code: "PT", figure: "PT_958.8_14_gross_2025", how: "My union's survey", name: "", email: "", subject: "" };
const check = (part: object) => checkLetter({ ...good, ...part }, fixedAreas);
const problems = (part: object) => {
  const r = check(part);
  return "problems" in r ? Object.keys(r.problems) : [];
};
const howOf = (how: string) => {
  const r = check({ how });
  return "typed" in r ? r.typed.how : undefined;
};

describe("a letter", () => {
  it("needs a country and how they know, and nothing else", () => {
    expect(problems({})).toEqual([]);
    expect(problems({ figure: "" })).toEqual([]);
    for (const how of ["", " \n\t", "\u200b\u202e"]) expect(problems({ how }), JSON.stringify(how)).toEqual(["how"]);
    expect(problems({ code: "XX", figure: "" })).toEqual(["code"]);
  });
  it("takes any words as a source, and leaves a link as the text it is", () => {
    for (const how of ["I do payroll", "www.ine.pt", "https://www.ine.pt/pay?a=1", "javascript:alert(1)", "<b>=1+1</b>"]) expect(howOf(how)).toBe(how);
  });
  it("has a figure that the map could show, for its own country only", () => {
    for (const figure of ["PT_1_99_gross_2025", "PT_99999999_14_gross_2025", "PT_958.8_14_gross_1999", "LV_1200_12_net_2025", "PT_958.8_14_gross_2025-LV_1200_12_net_2025", "nonsense"]) expect(problems({ figure }), figure).toContain("figure");
  });
  it("is refused when a part is missing, too long or not text", () => {
    for (const raw of [undefined, null, 7, "text", [], { ...good, how: 5 }, { ...good, email: undefined }]) expect(checkLetter(raw, fixedAreas)).toHaveProperty("problems");
    for (const [field, n] of Object.entries(LONGEST)) expect(problems({ [field]: "a".repeat(n + 1) }), field).toEqual([field]);
  });
  it("is refused when the field that no person sees is filled in", () => {
    expect(problems({ subject: "Hello" })).toEqual(["subject"]);
  });
  it("loses what hides or reorders text, and keeps its lines", () => {
    expect(howOf(" Table 3\r\n\trow 7\u202e\u0007 ")).toBe("Table 3\n\trow 7");
    expect(check({ name: "Ana\nB  C" })).toMatchObject({ typed: { name: "Ana B C" } });
  });
});

describe("the email address", () => {
  it("is one plain address", () => {
    for (const ok of ["ana@example.org", "a.b+c@mail.example.co.uk"]) expect(isEmail(ok), ok).toBe(true);
    for (const bad of ["ana", "ana@example", "ana@example.org, bo@example.org", "Ana <ana@example.org>", "ana@example.org\r\nBcc: bo@example.org", "a..b@example.org", "ana@-.nl", `${"a".repeat(250)}@example.org`]) expect(isEmail(bad), bad).toBe(false);
  });
});
