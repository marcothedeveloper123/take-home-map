import type { Basis } from "../../src/lib/types.ts";
import { parseCsv } from "./csv.ts";

/** The column titles of data/medians.csv. */
const COLUMNS = {
  code: "Code",
  name: "Country",
  eu: "In the EU",
  yearLabel: "Year",
  coverage: "Whom it counts",
  estimate: "Estimate",
  amount: "Median",
  currency: "Currency",
  basis: "Before or after tax",
  payments: "Payments a year",
  growth: "Pay growth to 2025",
  rate: "Currency per euro",
  kept: "Share kept after tax",
  surveyAmount: "Survey median (euros a year before tax; 2022)",
  surveyGrowth: "Survey pay growth to 2025",
  surveyKept: "Survey share kept after tax",
  url: "Source",
} as const;

/** One country's line in the table, as it was typed. */
export type Row = Record<keyof typeof COLUMNS, string>;

export function readTable(csv: string): Row[] {
  const [titles = [], ...lines] = parseCsv(csv);
  const places = Object.entries(COLUMNS).map(([key, title]) => {
    const i = titles.indexOf(title);
    if (i < 0) throw new Error(`data/medians.csv has no column called "${title}".`);
    return [key, i] as const;
  });
  return lines.map((cells) => {
    if (cells.length !== titles.length) throw new Error(`The line for ${cells[1] || "an unnamed country"} has ${cells.length} cells instead of ${titles.length}. Put double quotes around a text that holds a comma.`);
    return Object.fromEntries(places.map(([key, i]) => [key, cells[i]!.trim()])) as Row;
  });
}

const BASES: Record<string, Basis> = { "before tax": "gross", "after contributions": "partly", "after tax": "net" };

export function basisOf(row: Row): Basis {
  const basis = BASES[row.basis];
  if (!basis) throw new Error(`${row.name}: "${row.basis}" is not one of ${Object.keys(BASES).join(", ")}.`);
  return basis;
}

function yesOf(row: Row, key: "estimate" | "eu"): boolean {
  if (!["", "yes"].includes(row[key])) throw new Error(`${row.name}: "${COLUMNS[key]}" is yes or empty, not "${row[key]}".`);
  return row[key] === "yes";
}
export const isEstimate = (row: Row) => yesOf(row, "estimate");
export const isInEu = (row: Row) => yesOf(row, "eu");

/** Reads a cell as a number, and says which cell to correct when it isn't one. */
export function numberOf(row: Row, key: keyof Row): number {
  if (!/^\d+(\.\d+)?$/.test(row[key])) throw new Error(`${row.name}: "${COLUMNS[key]}" is "${row[key]}". Write a plain number, such as 16749 or 1186.55.`);
  return Number(row[key]);
}
