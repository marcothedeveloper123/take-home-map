import type { CSSProperties, ReactNode } from "react";
import type { Area, Source } from "../lib/types.ts";
import { fit } from "../map/lettering.ts";
import { Bar } from "./Bar.tsx";
import { MapBar, tallest } from "./MapBar.tsx";
import { tallOf } from "./slip.ts";

/** The reader's bar, once they open it, and what stands under it. */
interface Own {
  /** "Your version", or the version of a reader who sent a link. */
  name: string;
  working?: Source;
  buys?: string;
  home?: string;
  form: ReactNode;
}

/** The one figure of the page. A reader's own stands beside it on the same scale, and then both have a name. */
export function Lanes({ area, own, tap }: { area: Area; own?: Own; tap: (figure: ReactNode) => ReactNode }) {
  const map = tallOf(tallest(area));
  const top = Math.max(map, own?.working ? tallOf(own.working) : 0);
  const share = (tall: number) => ({ "--share": tall / top }) as CSSProperties;
  return (
    <div className="lanes" data-lanes={own ? 2 : 1}>
      <div className="lane">
        <div className="lane-room" style={share(map)}>
          {own && <h2 className="bar-name">On the map</h2>}
          <MapBar area={area} tap={tap} />
        </div>
      </div>
      {own && (
        <section className="lane" aria-label={own.name}>
          <div className="lane-room" style={own.buys && own.working ? { ...share(tallOf(own.working)), ...fit(own.buys) } : undefined}>
            <h2 className="bar-name">{own.name}</h2>
            {own.working && own.buys && own.home ? <Bar s={own.working} buys={own.buys} home={own.home} own /> : <div className="bar-empty">Type your figure below</div>}
          </div>
          <div className="lane-own">{own.form}</div>
        </section>
      )}
    </div>
  );
}
