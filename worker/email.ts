import { ADDRESS } from "../src/lib/contact.ts";
import { amount, spoken } from "../src/lib/format.ts";
import { changeWorking, homeOf, published, takeHome, atEuPrices } from "../src/lib/pay.ts";
import { within } from "../src/lib/sentences.ts";
import { PARAM, writeChanges } from "../src/lib/share.ts";
import type { Area, Change } from "../src/lib/types.ts";
import type { Typed } from "../src/send/letter.ts";
import { figureWords } from "../src/send/words.ts";
import { SENDER } from "./addresses.ts";

export interface Email {
  from: string;
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

const cents = (n: number) => `€${amount(Math.round(n * 100) / 100)}`;

/** Drops characters that hide or reorder text. Line breaks and tabs stay. */
const seen = (text: string) => text.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200e\u200f\u2028-\u202e\u2066-\u2069]/g, "");
/** Marks every line as the reader's, so that none can pass for ours. */
const quoted = (text: string) => seen(text).split("\n").map((line) => `> ${line}`).join("\n");

function figureLines(area: Area, change: Change, site: string): string[] {
  const pay = takeHome(changeWorking(area, change)!);
  const my = `${PARAM}=${writeChanges({ [area.code]: change })}`;
  return [
    `Their figure: ${figureWords(area, change)}`,
    `After tax: ${cents(pay)} a month. At EU-average prices: ${cents(atEuPrices(pay, area))}.`,
    `Their map: ${site}/?pick=${area.code}&${my}`,
    `Its working: ${site}/country/${area.code}?${my}`,
  ];
}

/** The email for one letter. Only a checked address of the reader goes into a header, and the rest of their words stay in the text. */
export function write({ area, change, typed }: { area: Area; change?: Change; typed: Typed }, site: string): Email {
  const now = published(area);
  const text = [
    ...(change ? figureLines(area, change, site) : ["They sent a source without a figure."]),
    `Our page: ${site}/country/${area.code}`,
    `Our figure: ${spoken(now)} at EU-average prices, from ${spoken(homeOf(now))} after tax.`,
    "",
    "Their source. We haven't opened it:",
    typed.source,
    "",
    ...(typed.message ? ["Their message:", quoted(typed.message)] : ["They wrote no message."]),
    "",
    `Name: ${typed.name ? seen(typed.name).replace(/\s+/g, " ") : "not given"}`,
    `Email: ${typed.email ? `${typed.email} (your reply goes there)` : "not given, so they expect no answer"}`,
  ].join("\n");
  return { from: SENDER, to: ADDRESS, subject: `${change ? "A figure" : "A source"} for ${within(area)}`, text, ...(typed.email && { replyTo: typed.email }) };
}
