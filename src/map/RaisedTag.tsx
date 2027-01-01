import type { View } from "./geometry.ts";
import type { Figure } from "../lib/types.ts";
import { listNumber, spoken } from "../lib/format.ts";
import { homeOf } from "../lib/pay.ts";
import { Link } from "../parts/Link.tsx";
import type { Outline } from "./atlas.ts";
import { INK } from "../lib/colour.ts";
import { nameLines, payLine, type Tag } from "./tag.ts";

/** Names the raised country and opens it. A real link, so that the keyboard and a screen reader find it too. */
export function RaisedTag({ o, f, tag, view, href }: { o: Outline; f: Figure; tag: Tag; view: View; href: string }) {
  const [x, y] = [(o.middle[0] - view.x) * view.z, (o.middle[1] - view.y) * view.z];
  return (
    <div className="absolute top-0 left-0" style={{ transform: `translate(${x}px, ${y}px)` }}>
      {tag.line && (
        <svg aria-hidden="true" width="1" height="1" className="pointer-events-none absolute overflow-visible">
          <path d={`M${tag.line}L0 0`} stroke={INK} strokeWidth="1.5" />
        </svg>
      )}
      <Link href={href} stay draggable={false} className="map-tag" style={{ width: tag.w, height: tag.h, left: tag.off[0] - tag.w / 2, top: tag.off[1] - tag.h / 2 }}>
        <span>
          <span className="map-tag-row">
            <span>{nameLines(o.name).map((l) => <span key={l} className="block">{l} </span>)}</span>
            <span aria-hidden="true" className="map-tag-figure">{listNumber(f)}</span>
          </span>
          <span aria-hidden="true" className="map-tag-pay">{payLine(f)}</span>
        </span>
        <span className="sr-only">, {spoken(f)} at EU-average prices, {spoken(homeOf(f))} a month after tax</span>
        <svg aria-hidden="true" viewBox="0 0 8 12" className="map-tag-arrow"><path d="m1.5 1.5 4.5 4.5-4.5 4.5" /></svg>
      </Link>
    </div>
  );
}
