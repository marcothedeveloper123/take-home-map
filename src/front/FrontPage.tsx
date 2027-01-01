import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { estimateYear, rank } from "../lib/rank.ts";
import { SITE } from "../lib/name.ts";
import { ZoomMap } from "../map/ZoomMap.tsx";
import { Legend } from "../parts/Legend.tsx";
import { Link } from "../parts/Link.tsx";
import { go } from "../state/route.ts";
import { useSite } from "../state/site.tsx";
import { TapLine, useHints } from "./hints.tsx";
import { Notice } from "./Notice.tsx";
import { Panel } from "./Panel.tsx";
import { useLayout } from "./useLayout.ts";

/** The map, and nothing that isn't needed to read it. Everything else opens over it. */
export function FrontPage() {
  const { loading, route, changes, href } = useSite();
  const areas = loading.status === "ready" ? loading.areas : undefined;
  const rows = useMemo(() => areas && rank(areas, changes), [areas, changes]);
  const figures = useMemo(() => rows && new Map(rows.map((r) => [r.area.code, r.figure])), [rows]);
  const { frame, clear, head, foot, w, h, home, words, covered, onReach } = useLayout();
  const hints = useHints();
  const [small, setSmall] = useState(false);
  const pick = route.page === "map" ? route.pick : undefined;
  const hrefOf = (code: string) => href("/", { pick: code });
  const open = Boolean(pick) || (route.page === "map" && route.list);
  // Closing the panel hands the keyboard back to the control beside the map.
  const all = useRef<HTMLDivElement>(null);
  const was = useRef(open);
  useEffect(() => {
    if (was.current && !open) all.current?.querySelector("a")?.focus({ preventScroll: true });
    was.current = open;
  }, [open]);

  return (
    <main id="main" tabIndex={-1} className="poster outline-none">
      <header ref={head} className="poster-head halo">
        <h1 className="poster-title">{SITE}</h1>
        <p className="poster-words">Typical pay after tax, adjusted for local prices</p>
        <TapLine line={hints.line} />
      </header>
      <div ref={foot} className="poster-foot poster-words halo">
        <Legend small={small} {...(areas && { since: estimateYear(areas) })} />
        <Notice areas={areas} />
        <div ref={all}><Link href={href("/", { list: "" })} stay className="link inline-block py-2.5">All countries</Link></div>
      </div>
      <section id="map" ref={frame} aria-label="Map" className="poster-map" style={{ "--head": `${words.top}px` } as CSSProperties}>
        <div ref={clear} aria-hidden="true" className="poster-clear" />
        {w > 0 && (
          <ZoomMap
            w={w}
            h={h}
            home={home}
            covered={covered}
            figures={figures}
            focus={pick}
            raised={hints.raised}
            hrefOf={hrefOf}
            onPick={figures && ((code) => go(hrefOf(code), { stay: true }))}
            title="Map of what a month’s typical pay buys in Europe. All countries lists the same figures."
            onSmall={setSmall}
            buttons="poster-buttons"
          />
        )}
      </section>
      <Panel areas={areas} rows={rows} onReach={onReach} />
    </main>
  );
}
