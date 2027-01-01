import type { Area, Source } from "../../src/lib/types.ts";
import { basisOf, isEstimate, isInEu, numberOf, type Row } from "./table.ts";

/** What readers see about a country, from data/countries/CODE.json. */
export interface Words {
  /** The name of the first source. Its figure is in data/medians.csv. */
  first: Pick<Source, "label" | "title" | "amountNote">;
  /** A second source that is not Eurostat's survey, written out in full. */
  second?: Source;
  intro: string;
  notes: string[];
  also: Area["also"];
}

/** Pay growth to 2025 by country and year, from data/pay-growth.json. */
export interface Growth {
  euros: Record<string, Record<string, number>>;
  national: Record<string, Record<string, number>>;
}

/** How dear each country is in 2025, with the EU average at 100, from data/price-levels.json. */
export type Prices = Record<string, number>;

const SURVEY_PAGE = "https://ec.europa.eu/eurostat/databrowser/view/earn_ses_annual/default/table?lang=en";
const surveyData = (code: string) =>
  `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/earn_ses_annual?time=2022&sex=T&worktime=FT&age=TOTAL&isco08=TOTAL&indic_se=MED_E_EUR&geo=${code}`;

const isSurvey = (url: string) => url.includes("earn_ses_annual");

function firstSource(row: Row, words: Words): Source {
  const { url, yearLabel, coverage, currency } = row;
  return {
    ...words.first,
    url: isSurvey(url) ? SURVEY_PAGE : url,
    ...(isSurvey(url) && { dataUrl: url }),
    year: Number(yearLabel.match(/\d{4}/)?.[0]),
    yearLabel,
    coverage,
    amount: numberOf(row, "amount"),
    payments: numberOf(row, "payments"),
    growth: numberOf(row, "growth"),
    currency,
    rate: numberOf(row, "rate"),
    kept: numberOf(row, "kept"),
    basis: basisOf(row),
  };
}

/** Eurostat's survey of 2022, where the table holds its figure for this country. */
function surveySource(row: Row): Source | undefined {
  if (!row.surveyAmount) return undefined;
  return {
    label: ["Eurostat", "survey"],
    title: "Eurostat Structure of Earnings Survey, 2022",
    url: SURVEY_PAGE,
    dataUrl: surveyData(row.code),
    year: 2022,
    yearLabel: "2022",
    coverage: "Full-time staff in firms with 10 or more employees, without public administration. Bonuses and extra salaries included.",
    amount: numberOf(row, "surveyAmount"),
    payments: 1,
    growth: numberOf(row, "surveyGrowth"),
    currency: "EUR",
    rate: 1,
    kept: numberOf(row, "surveyKept"),
    basis: "gross",
  };
}

/** The share a reader's figure keeps. A country without a known rate takes after-tax figures only. */
function readerKept(sources: Source[]): Area["readerKept"] {
  const [first] = sources;
  const gross = sources.find((s) => s.basis === "gross")?.kept;
  return {
    ...(gross && { gross }),
    ...(first?.basis === "partly" && { partly: first.kept }),
    net: 1,
  };
}

/** Joins a country's figures, words and pay growth into what the site loads. */
export function assemble(row: Row, words: Words | undefined, growth: Growth, prices: Prices): Area {
  const { code, name } = row;
  if (!words) throw new Error(`${name} has no wording in data/countries/${code}.json.`);
  const level = prices[code];
  if (!level) throw new Error(`${name} has no price level in data/price-levels.json.`);
  const first = firstSource(row, words);
  const second = words.second ?? surveySource(row);
  const sources = second ? [first, second] : [first];
  const series = growth[first.currency === "EUR" ? "euros" : "national"][code];
  // Eurostat has no series for some countries. Their own source may give growth for its year.
  const own = first.growth !== 1 && !series ? { [first.year]: first.growth } : {};
  return {
    code,
    name,
    level: "country",
    parent: null,
    eu: isInEu(row),
    prices: level,
    estimate: isEstimate(row),
    intro: words.intro,
    notes: words.notes,
    also: words.also,
    sources,
    readerKept: readerKept(sources),
    readerGrowth: { ...series, ...own, 2025: 1 },
  };
}
