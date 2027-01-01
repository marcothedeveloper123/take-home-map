import type { Ranked } from "../lib/rank.ts";
import { notOnMap } from "../lib/search.ts";
import { spreadWords } from "../lib/spread.ts";
import type { Area } from "../lib/types.ts";
import { Link } from "../parts/Link.tsx";
import { NotFound } from "../parts/NotFound.tsx";
import { SiteFoot } from "../parts/SiteFoot.tsx";
import { fillOf } from "../lib/colour.ts";
import { useSite } from "../state/site.tsx";
import { PickedPanel } from "./PickedPanel.tsx";
import { SearchPanel } from "./SearchPanel.tsx";
import { type Reach, Sheet } from "./Sheet.tsx";

interface Props {
  areas?: Area[];
  rows?: Ranked[];
  onReach: (reach: Reach) => void;
}

/** What a tap opens: one country, or all of them. It lies over the map, from below or, on a wide screen, from the left. */
export function Panel({ areas, rows, onReach }: Props) {
  const { route, href } = useSite();
  const pick = route.page === "map" ? route.pick : undefined;
  const list = route.page === "map" && route.list;
  const close = href("/", pick && list ? { list: "" } : {});
  const row = rows?.find((r) => r.area.code === pick);
  if (!pick && !list) return null;

  if (pick && !rows) return null;
  return (
    <Sheet key={pick ?? "all"} tall={!pick} name={pick ? (row?.area.name ?? notOnMap(pick) ?? "Unknown country") : "All countries"} close={close} back={Boolean(pick && list)} {...(row && { fill: fillOf(row.figure) })} onReach={onReach}>
      {!pick && (
        <>
          {areas && <p className="mb-2">{spreadWords(areas)}</p>}
          <p className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 text-small">Euros a month after tax, at EU-average prices<Link href={href("/how-we-check")} className="link py-1.5">How we check</Link></p>
          <SearchPanel rows={rows} href={(code) => href("/", { list: "", pick: code })} />
          <SiteFoot className="mt-4" />
        </>
      )}
      {row && areas && <PickedPanel row={row} areas={areas} />}
      {pick && !row && <NotFound typed={pick} />}
    </Sheet>
  );
}
