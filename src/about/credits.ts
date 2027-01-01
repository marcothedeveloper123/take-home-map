import file from "../../data/credits.json" with { type: "json" };

/** One publisher whose figures we use. Text may hold links, written as [words](address). */
export interface Office {
  /** The area whose first source it publishes. Left out for an organisation that serves several. */
  area?: string;
  name: string;
  /** In the wording it asks for. */
  credit?: string;
  /** Needed only without an area, because an area's own source has the address. */
  source?: string;
  /** When it last updated the data, where it asks for that. */
  updated?: string;
  licence?: string;
  licenceUrl?: string;
  /** The page on which we read its terms. */
  terms?: string;
  /** What those terms say, or what we know without them. */
  says: string;
  /** Kept in docs/credits.md only. */
  more?: string;
}

export interface Credits {
  takenOn: string;
  opening: string;
  notResponsible: string;
  offices: Office[];
  /** Publishers whose terms we could not confirm. */
  unconfirmed: Office[];
  made: { title: string; says: string }[];
}

/** data/credits.json, which docs/credits.md is written from as well, so that the two never differ. */
export const CREDITS: Credits = file;

const PLACES: Record<string, string> = {
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
};

/** The credit, with the date of the last update where the publisher asks for that. */
export const creditOf = (o: Office) => (o.updated ? `${o.credit?.replace(/\.$/, "")}. Last updated on ${o.updated}.` : o.credit);

/** Where the text of its licence is. */
export const licenceOf = (o: Office) => (o.licence ? { title: o.licence, url: o.licenceUrl ?? PLACES[o.licence] ?? "" } : undefined);
