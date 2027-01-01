import { readChanges } from "../lib/share.ts";
import type { Area, Change } from "../lib/types.ts";

/** What the form sends. The browser checks it to help the reader, and the server checks it again, because anyone can send it anything. */
export interface Letter {
  /** The code of the area it is about. */
  code: string;
  /** The reader's figure as it stands in the address, such as PT_958.8_14_gross_2025. Empty without one. */
  figure: string;
  /** How they know, and without a figure what looks wrong. Any source counts, with or without a link. */
  how: string;
  name: string;
  email: string;
  /** A field that no person sees. Only a program fills it in. */
  subject: string;
}

export type Typed = Pick<Letter, "how" | "name" | "email">;
export type Problems = Partial<Record<keyof Letter, string>>;
/** A letter that passed, with its words tidied. */
export interface Accepted {
  area: Area;
  change?: Change;
  typed: Typed;
}

const FIELDS = ["code", "figure", "how", "name", "email", "subject"] as const satisfies (keyof Letter)[];
export const LONGEST = { how: 4000, name: 100, email: 254 };

/** Drops characters that hide or reorder text, and the spaces around it. Line breaks and tabs inside it stay. */
export const tidy = (text: string) => text.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060\u2066-\u2069\ufeff]/g, "").trim();

/** One plain address, so that a reply goes to one person. */
export const isEmail = (text: string) => text.length <= LONGEST.email && /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/.test(text);

const tooLong = (field: keyof typeof LONGEST) => `Use at most ${LONGEST[field].toLocaleString("en-GB")} characters.`;

export function checkLetter(raw: unknown, areas: Area[]): { problems: Problems } | Accepted {
  const given = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const problems: Problems = {};
  for (const f of FIELDS) if (typeof given[f] !== "string") problems[f] = "This is missing.";
  if (Object.keys(problems).length) return { problems };

  const letter = given as unknown as Letter;
  const area = areas.find((a) => a.code === letter.code);
  const { changes, damaged } = readChanges(letter.figure, areas);
  const change = changes[letter.code];
  const typed: Typed = { how: tidy(letter.how), name: tidy(letter.name).replace(/\s+/g, " "), email: letter.email.trim() };
  if (!area) problems.code = "This country isn’t on the map.";
  if (damaged || Object.keys(changes).length > 1 || Boolean(change) !== Boolean(letter.figure)) problems.figure = "This figure can’t be used.";
  if (letter.subject) problems.subject = "Leave this empty.";
  if (!typed.how) problems.how = `Say ${change ? "how you know" : "what looks wrong"}. A few words will do.`;
  else if (letter.how.length > LONGEST.how) problems.how = tooLong("how");
  if (letter.name.length > LONGEST.name) problems.name = tooLong("name");
  if (typed.email && !isEmail(typed.email)) problems.email = "Check the address, or leave it empty.";
  if (!area || Object.keys(problems).length) return { problems };
  return { area, ...(change && { change }), typed };
}
