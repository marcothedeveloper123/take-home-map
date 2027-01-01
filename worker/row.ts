import { spoken } from "../src/lib/format.ts";
import { homeOf, published } from "../src/lib/pay.ts";
import { PARAM, writeChanges } from "../src/lib/share.ts";
import type { Area } from "../src/lib/types.ts";
import type { Accepted } from "../src/send/letter.ts";
import { figureWords } from "../src/send/words.ts";

/** One letter as the database keeps it. The names are the columns of worker/migrations. */
export interface Row {
  id: string;
  /** In UTC, such as 2027-01-01T21:20:00.000Z. */
  received: string;
  code: string;
  country: string;
  /** Our figure at that moment, which a later correction may change. */
  published: string;
  /** The reader's figure as they gave it, or empty. */
  figure: string;
  map: string;
  /** How they know, and who they are, in their own words. */
  how: string;
  name: string;
  email: string;
}

function ours(area: Area): string {
  const now = published(area);
  return `${spoken(now)} at EU-average prices, ${spoken(homeOf(now))} after tax`;
}

/** Joins what the reader sent with what the site showed them. */
export function toRow({ area, change, typed }: Accepted, site: string): Row {
  return {
    id: crypto.randomUUID(),
    received: new Date().toISOString(),
    code: area.code,
    country: area.name,
    published: ours(area),
    figure: change ? figureWords(area, change) : "",
    map: change ? `${site}/?pick=${area.code}&${PARAM}=${writeChanges({ [area.code]: change })}` : `${site}/?pick=${area.code}`,
    ...typed,
  };
}
