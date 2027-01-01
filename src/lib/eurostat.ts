/** Eurostat's pages behind the steps that every country shares. */
const page = (table: string) => `https://ec.europa.eu/eurostat/databrowser/view/${table}/default/table?lang=en`;

/** Average exchange rates for 2025. */
export const RATES = page("ert_bil_eur_a");
/** Price levels for 2025. */
export const PRICES = page("prc_ppp_ind_1");
