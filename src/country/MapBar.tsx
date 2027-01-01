import type { CSSProperties, ReactNode } from "react";
import type { Area } from "../lib/types.ts";
import { fit, figureWidth } from "../map/lettering.ts";
import { shownSources } from "./compare.ts";
import { mapFigure, mapPay } from "./prices.ts";
import { alreadyOff, monthOf, tallOf, taxOf } from "./slip.ts";

/** The source whose bar sets the height: the one figure, or the higher end of a range. */
export const tallest = (area: Pick<Area, "sources">) => shownSources(area).reduce((a, b) => (monthOf(b).home > monthOf(a).home ? b : a));

/** The figure on the map as one bar: what people keep, and what goes to tax. A range fades between its two ends. */
export function MapBar({ area, tap }: { area: Area; tap: (figure: ReactNode) => ReactNode }) {
  const top = tallest(area);
  const tax = alreadyOff(top) ? undefined : taxOf(top);
  const lines = mapFigure(area);
  const low = Math.min(...shownSources(area).map((s) => monthOf(s).home)) / monthOf(top).home;
  const widest = lines.reduce((a, b) => (figureWidth(b, 1) > figureWidth(a, 1) ? b : a));
  const style = { "--kept": monthOf(top).home / tallOf(top), "--low": low, "--line": figureWidth(lines.join(" "), 1).toFixed(3), ...fit(widest) } as CSSProperties;
  return (
    <div className="bar bar-main" style={style} data-range={lines.length > 1 || undefined}>
      {tax && <div className="bar-tax"><p>{tax.name}</p></div>}
      <div className="bar-home">
        {tap(<span className="bar-figure fit">{lines.map((l, i) => <span key={l}>{i > 0 && " "}{l}</span>)}</span>)}
        <span className="bar-words">a month at EU-average prices</span>
        <span className="bar-pay">{mapPay(area)} a month after tax</span>
      </div>
    </div>
  );
}
