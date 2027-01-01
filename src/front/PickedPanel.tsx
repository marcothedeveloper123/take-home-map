import { ordinal, spoken } from "../lib/format.ts";
import { homeOf, published } from "../lib/pay.ts";
import { rank, type Ranked } from "../lib/rank.ts";
import { reason } from "../lib/sentences.ts";
import type { Area } from "../lib/types.ts";
import { inkButton } from "../parts/buttons.ts";
import { Link, Outside } from "../parts/Link.tsx";
import { useSite } from "../state/site.tsx";
import { LargeFigure, offNote, TaxStrip } from "./PickedFigure.tsx";

/** What the map says about the country the reader picked. Ways to change it come later, on its payslip. */
export function PickedPanel({ row, areas }: { row: Ranked; areas: Area[] }) {
  const { href, mine } = useSite();
  const { area, figure, place } = row;
  const changed = figure.kind === "changed";
  const before = rank(areas).find((r) => r.area.code === area.code)?.place ?? place;
  const whose = mine ? "your figure" : "this reader’s figure";
  return (
    <>
      <p className="sr-only">{spoken(figure).replace(/^a/, "A")}</p>
      <LargeFigure figure={figure} />
      <p className="mt-1">at EU-average prices. <strong>{ordinal(place)} of {areas.length}{changed && ` with ${whose}`}.</strong></p>
      <p className="mt-1"><strong className="picked-pay">{spoken(homeOf(figure))}</strong> a month after tax</p>
      {changed && <p className="mt-1">The published figure is {spoken(published(area))} at EU-average prices, in {ordinal(before)} place.</p>}
      {!changed && <TaxStrip s={area.sources[0]!} />}
      <Link href={href(`/country/${area.code}`)} className={`${inkButton} mt-3 w-full`}>See the full payslip</Link>
      {!changed && <p className="mt-4 text-small">{reason(area, figure)} {offNote(area.sources[0]!)}</p>}
      <ul className="mt-1 text-small">
        {area.sources.map((s) => <li key={s.title}><Outside href={s.url} className="link inline-block py-1.5">{s.title}</Outside></li>)}
      </ul>
    </>
  );
}
