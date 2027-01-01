import { describe, expect, it } from "vitest";
import { fixedAreas } from "../testing/figures.ts";
import { checkLetter, isEmail, type Letter, LONGEST, readLink } from "./letter.ts";

const good: Letter = { code: "PT", figure: "PT_958.8_14_gross_2025", source: "https://www.ine.pt/pay", message: "", name: "", email: "", subject: "" };
const problems = (part: object) => {
  const r = checkLetter({ ...good, ...part }, fixedAreas);
  return "problems" in r ? Object.keys(r.problems) : [];
};

describe("a letter", () => {
  it("needs a country and a link, and nothing else", () => {
    expect(problems({})).toEqual([]);
    expect(problems({ figure: "" })).toEqual([]);
    expect(problems({ source: " " })).toEqual(["source"]);
    expect(problems({ code: "XX", figure: "" })).toEqual(["code"]);
  });
  it("has a figure that the map could show, for its own country only", () => {
    for (const figure of ["PT_1_99_gross_2025", "PT_99999999_14_gross_2025", "PT_958.8_14_gross_1999", "LV_1200_12_net_2025", "PT_958.8_14_gross_2025-LV_1200_12_net_2025", "nonsense"]) expect(problems({ figure }), figure).toContain("figure");
  });
  it("is refused when a part is missing, too long or not text", () => {
    for (const raw of [undefined, null, 7, "text", [], { ...good, message: 5 }, { ...good, email: undefined }]) expect(checkLetter(raw, fixedAreas)).toHaveProperty("problems");
    for (const [field, n] of Object.entries(LONGEST)) expect(problems({ [field]: `https://a.pt/${"a".repeat(n)}` }), field).toEqual([field]);
  });
  it("is refused when the field that no person sees is filled in", () => {
    expect(problems({ subject: "Hello" })).toEqual(["subject"]);
  });
});

describe("the link", () => {
  it("may lack its https://, as people copy it", () => {
    expect(readLink(" www.ine.pt/pay?a=1 ")).toBe("https://www.ine.pt/pay?a=1");
    expect(readLink("http://www.ine.pt")).toBe("http://www.ine.pt/");
  });
  it("leads to a web page and hides nothing", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "ftp://ine.pt/a", "file:///etc/hosts", "mailto:a@b.pt", "https://ine.pt@evil.example", "https://localhost/a", "see the office", "https://", "https://a.pt\nBcc: b@c.pt"]) expect(readLink(bad), bad).toBeUndefined();
  });
});

describe("the email address", () => {
  it("is one plain address", () => {
    for (const ok of ["ana@example.org", "a.b+c@mail.example.co.uk"]) expect(isEmail(ok), ok).toBe(true);
    for (const bad of ["ana", "ana@example", "ana@example.org, bo@example.org", "Ana <ana@example.org>", "ana@example.org\r\nBcc: bo@example.org", "a..b@example.org", "ana@-.nl", `${"a".repeat(250)}@example.org`]) expect(isEmail(bad), bad).toBe(false);
  });
});
