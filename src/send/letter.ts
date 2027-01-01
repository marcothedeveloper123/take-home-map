import { readChanges } from "../lib/share.ts";
import type { Area, Change } from "../lib/types.ts";

/** What the form sends. The browser checks it to help the reader, and the server checks it again, because anyone can send it anything. */
export interface Letter {
  /** The code of the area it is about. */
  code: string;
  /** The reader's figure as it stands in the address, such as PT_958.8_14_gross_2025. Empty without one. */
  figure: string;
  source: string;
  message: string;
  name: string;
  email: string;
  /** A field that no person sees. Only a program fills it in. */
  subject: string;
}

export type Typed = Pick<Letter, "source" | "message" | "name" | "email">;
export type Problems = Partial<Record<keyof Letter, string>>;
export type Checked = { problems: Problems } | { area: Area; change?: Change; typed: Typed };

const FIELDS = ["code", "figure", "source", "message", "name", "email", "subject"] as const satisfies (keyof Letter)[];
export const LONGEST = { source: 2000, message: 4000, name: 100, email: 254 };

/** The whole address of a web page, or undefined. A missing https:// is added, because people copy addresses without it. */
export function readLink(text: string): string | undefined {
  const typed = text.trim();
  if (!typed || /\s/.test(typed)) return undefined;
  const whole = /^[a-z][a-z0-9+.-]*:/i.test(typed) ? typed : `https://${typed}`;
  if (!URL.canParse(whole)) return undefined;
  const url = new URL(whole);
  const web = url.protocol === "https:" || url.protocol === "http:";
  // A name or password in an address is a way to disguise where it leads.
  return web && !url.username && !url.password && /[^.]\.[^.]/.test(url.hostname) ? url.href : undefined;
}

/** Plain addresses only. This one goes into a header of the email, so nothing else may pass. */
export const isEmail = (text: string) => text.length <= LONGEST.email && /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/.test(text);

const tooLong = (field: keyof typeof LONGEST) => `Use at most ${LONGEST[field].toLocaleString("en-GB")} characters.`;

export function checkLetter(raw: unknown, areas: Area[]): Checked {
  const given = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const problems: Problems = {};
  for (const f of FIELDS) if (typeof given[f] !== "string") problems[f] = "This is missing.";
  if (Object.keys(problems).length) return { problems };

  const letter = given as unknown as Letter;
  const area = areas.find((a) => a.code === letter.code);
  const { changes, damaged } = readChanges(letter.figure, areas);
  const change = changes[letter.code];
  const source = readLink(letter.source);
  const email = letter.email.trim();
  if (!area) problems.code = "This country isn’t on the map.";
  if (damaged || Object.keys(changes).length > 1 || Boolean(change) !== Boolean(letter.figure)) problems.figure = "This figure can’t be used.";
  if (letter.subject) problems.subject = "Leave this empty.";
  if (!letter.source.trim()) problems.source = "Add the link to the page or table that has the number.";
  else if (!source) problems.source = "Check the link. It should look like https://www.example.org/pay.";
  else if (source.length > LONGEST.source) problems.source = tooLong("source");
  if (letter.message.length > LONGEST.message) problems.message = tooLong("message");
  if (letter.name.length > LONGEST.name) problems.name = tooLong("name");
  if (email && !isEmail(email)) problems.email = "Check the address, or leave it empty.";
  if (!area || !source || Object.keys(problems).length) return { problems };
  return { area, ...(change && { change }), typed: { source, message: letter.message.trim(), name: letter.name.trim(), email } };
}
