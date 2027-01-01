import type { Area, Source } from "../../src/lib/types.ts";

const isUrl = (u: string) => /^https:\/\/\S+$/.test(u);

function checkSource(where: string, s: Source) {
  const need = (ok: boolean, what: string) => {
    if (!ok) throw new Error(`${where}: ${what}`);
  };
  need(Boolean(s.title && s.label?.[0]), "the source has no name.");
  need(isUrl(s.url), `the source has no link (found "${s.url}").`);
  need(!s.dataUrl || isUrl(s.dataUrl), "the link to the raw data is not a web address.");
  need(Number.isInteger(s.year), "the source has no year.");
  need(Boolean(s.coverage), "the source doesn't say whom it counts.");
  const values = { amount: s.amount, "payments a year": s.payments, "pay growth": s.growth, "exchange rate": s.rate, "share kept": s.kept };
  for (const [what, v] of Object.entries(values)) need(Number.isFinite(v) && v > 0, `the working value "${what}" is missing.`);
  need(s.kept <= 1, `the share kept is ${s.kept}, which is more than the whole.`);
  need(s.currency === "EUR" ? s.rate === 1 : s.rate !== 1, `the exchange rate ${s.rate} doesn't fit the currency ${s.currency}.`);
}

/** Stops with a clear message at the first area that can't be shown and followed back to its source. */
export function validate(areas: Area[]): Area[] {
  const byCode = new Map(areas.map((a) => [a.code, a]));
  if (byCode.size !== areas.length) throw new Error("Two areas share one code.");
  for (const a of areas) {
    if (!/^[A-Z]{2}[A-Z0-9]{0,3}$/.test(a.code)) throw new Error(`${a.name}: "${a.code}" is not an area code.`);
    if (a.level === "country" && a.parent) throw new Error(`${a.name}: a country has no parent area.`);
    if (a.level === "region" && byCode.get(a.parent ?? "")?.level !== "country")
      throw new Error(`${a.name}: a region needs a parent country that is in the file.`);
    if (!(a.prices > 20 && a.prices < 500)) throw new Error(`${a.name}: the price level ${a.prices} can't be right when the EU average is 100.`);
    if (!a.sources.length) throw new Error(`${a.name}: no source.`);
    a.sources.forEach((s, i) => checkSource(`${a.name}, source ${i + 1}`, s));
    for (const l of a.also) if (!isUrl(l.url)) throw new Error(`${a.name}: "${l.title}" has no link.`);
    if (!a.intro) throw new Error(`${a.name}: no introduction.`);
  }
  return areas;
}
