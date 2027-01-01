// The shapes of public/areas.json. `npm run data` writes it from the files in data/.

/** What has already been taken off a published figure: nothing (gross), contributions only (partly), or all tax (net). */
export type Basis = "gross" | "partly" | "net";

/** One published median, with every number needed to turn it into a month's take-home pay. */
export interface Source {
  /** A short name in two parts, such as "Statistics" and "office". */
  label: [string, string];
  title: string;
  url: string;
  /** The same figure as raw data, where the page needs settings before it shows. */
  dataUrl?: string;
  year: number;
  /** The year as readers see it, such as "2025, ten months". */
  yearLabel: string;
  /** Whom the figure counts. */
  coverage: string;
  /** The median exactly as published, in `currency`. */
  amount: number;
  /** Payments a year. 1 means the amount already covers the year. */
  payments: number;
  /** Pay growth from `year` to 2025. 1.05 means 5% more. */
  growth: number;
  currency: string;
  /** Units of the currency for one euro. */
  rate: number;
  /** The share left after everything still to be taken off. 1 when nothing is. */
  kept: number;
  basis: Basis;
  /** A few words after the amount, such as what it leaves out. */
  amountNote?: string;
}

export interface Link {
  title: string;
  url: string;
}

/** A country, or later a region whose parent is a country. */
export interface Area {
  code: string;
  name: string;
  level: "country" | "region";
  parent: string | null;
  /** Whether it is one of the 27 countries of the European Union. */
  eu: boolean;
  /** Price level of what households buy in 2025, with the EU average at 100. */
  prices: number;
  /** The figure comes from an older year, so it is marked with "~". */
  estimate: boolean;
  intro: string;
  notes: string[];
  /** Further pages worth reading, which give no figure on the map. */
  also: Link[];
  /** The first gives the figure on the map. A second one checks it. */
  sources: Source[];
  /** What a reader's own figure can be: the share kept for each basis we know. */
  readerKept: Partial<Record<Basis, number>>;
  /** Pay growth to 2025 for each year a reader can pick. */
  readerGrowth: Record<string, number>;
}

export interface AreaFile {
  year: number;
  areas: Area[];
}

/** One reader's own figure for one area, as it travels in the address of the page. */
export interface Change {
  amount: number;
  payments: number;
  basis: Basis;
  year: number;
}

/** Every change a reader made, by the code of its country. */
export type Changes = Record<string, Change>;

// What the site works out from the above.

/** One clear figure, two sources that disagree, or an estimate. docs/method.md explains them. */
export type Kind = "clear" | "disagree" | "estimate";

/** An amount in euros a month. `low` and `high` differ only when two sources disagree. */
export interface Amount {
  low: number;
  high: number;
  /** Halfway when two figures are shown. It is never printed then. */
  value: number;
}

/** What the map shows for one country: what its pay buys at EU-average prices. It colours and ranks by `value`. */
export interface Figure extends Amount {
  kind: Kind | "changed";
  /** The pay itself, after tax and before the step for prices. */
  home: Amount;
}

/** Every country's figure, by its code. */
export type Figures = Map<string, Figure>;
