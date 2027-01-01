import type { Area } from "../lib/types.ts";
import { Link, Outside } from "../parts/Link.tsx";
import { useSite } from "../state/site.tsx";
import { PRICES, RATES } from "../lib/eurostat.ts";

/** Where each figure was published, and whom it counts. */
export function Sources({ area }: { area: Area }) {
  const { href } = useSite();
  const foreign = area.sources.some((s) => s.currency !== "EUR");
  return (
    <>
      <section aria-labelledby="sources" className="part">
        <h2 id="sources" tabIndex={-1} className="text-large outline-none">Sources</h2>
        <ul>
          {area.sources.map((s) => (
            <li key={s.title} className="mt-2.5">
              <Outside href={s.url}>{s.title}</Outside>
              <span className="block">{s.yearLabel}. {s.coverage}</span>
              {s.dataUrl && <span className="block">The page needs settings before it shows this median. <Outside href={s.dataUrl}>Open the exact figure as raw data</Outside></span>}
            </li>
          ))}
          {area.also.map((l) => <li key={l.url} className="mt-2.5"><Outside href={l.url}>{l.title}</Outside></li>)}
          {foreign && <li className="mt-2.5"><Outside href={RATES}>Eurostat, average exchange rates for 2025</Outside></li>}
          <li className="mt-2.5"><Outside href={PRICES}>Eurostat, price levels for 2025</Outside><span className="block">What households buy in each country, compared with the EU average. Housing is in it as a national average, and prices inside a country can differ.</span></li>
        </ul>
        <p className="mt-2.5"><Link href={href(`/country/${area.code}/send`)} className="link inline-block py-1">Does this look wrong?</Link></p>
      </section>
      <section aria-labelledby="know" className="part">
        <h2 id="know" className="text-large">What it counts and leaves out</h2>
        {area.notes.map((n) => <p key={n} className="mt-2">{n}</p>)}
      </section>
    </>
  );
}
