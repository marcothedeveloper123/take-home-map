import type { Typed } from "./letter.ts";

/**
 * What a reader has typed for each country, while the page is open. It lets them look something up on the site and come
 * back. It is never written to the address or to the reader's device.
 */
const kept = new Map<string, Typed>();

export const EMPTY: Typed = { source: "", message: "", name: "", email: "" };
export const typedFor = (code: string) => kept.get(code) ?? EMPTY;
export const keep = (code: string, typed: Typed) => void kept.set(code, typed);
export const forget = (code: string) => void kept.delete(code);
/** Starts again, as a reload does. */
export const forgetAll = () => kept.clear();
