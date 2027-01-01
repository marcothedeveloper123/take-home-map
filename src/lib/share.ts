import { changedValue } from "./pay.ts";
import type { Area, Basis, Change, Changes } from "./types.ts";

/** The reader's changes live in this part of the address: my=PT_958.8_14_gross_2025-LV_1200_12_net_2025 */
export const PARAM = "my";
const BASES: readonly string[] = ["gross", "partly", "net"] satisfies Basis[];

export function writeChanges(changes: Changes): string {
  return Object.entries(changes)
    .map(([code, c]) => [code, c.amount, c.payments, c.basis, c.year].join("_"))
    .join("-");
}

export const validPayments = (n: number) => n === 1 || (n >= 12 && n <= 18);

function readOne(part: string, areas: Area[]): [string, Change] | undefined {
  const [code, amount, payments, basis, year, ...rest] = part.split("_");
  const area = areas.find((a) => a.code === code);
  if (!area || rest.length || ![amount, payments, year].every((n) => /^\d+(\.\d+)?$/.test(n ?? ""))) return undefined;
  if (!BASES.includes(basis ?? "")) return undefined;
  const c: Change = { amount: Number(amount), payments: Number(payments), basis: basis as Basis, year: Number(year) };
  return validPayments(c.payments) && changedValue(area, c) !== undefined ? [area.code, c] : undefined;
}

/** A link with any damaged part is refused whole, so nobody sees half of someone's map. */
export function readChanges(value: string | null, areas: Area[]): { changes: Changes; damaged: boolean } {
  if (!value) return { changes: {}, damaged: false };
  const parts = value.split("-").map((p) => readOne(p, areas));
  const good = parts.filter((p) => p !== undefined);
  const changes = Object.fromEntries(good);
  const damaged = good.length !== parts.length || Object.keys(changes).length !== parts.length;
  return damaged ? { changes: {}, damaged } : { changes, damaged };
}
