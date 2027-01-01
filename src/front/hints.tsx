import { useMemo } from "react";
import { clicks } from "../lib/device.ts";
import { countryOf, zoneHere } from "../lib/zones.ts";
import { hasOpened } from "../state/opened.ts";
import { useSite } from "../state/site.tsx";

type Line = "waiting" | "shown" | "gone";

/** What shows that the map can be used, until the first country is opened. */
export function useHints() {
  const { route, loading, linkHasChanges } = useSite();
  const guess = useMemo(() => countryOf(zoneHere()), []);
  const gone = (route.page === "map" && Boolean(route.pick)) || hasOpened();
  const fresh = loading.status === "ready" && !gone;
  // A link with somebody's changes shows those instead.
  const line: Line = gone ? "gone" : fresh ? "shown" : "waiting";
  return { line, raised: fresh && !linkHasChanges ? guess : undefined };
}

/** Until the figures arrive it only holds its room, so that nothing jumps. Once a country is opened it leaves, while the map is moving anyway. */
export const TapLine = ({ line }: { line: Line }) => line !== "gone" && (
  <p className={`poster-words poster-hint ${line === "shown" ? "" : "invisible"}`}>
    {clicks() ? "Click" : "Tap"} a country to see where its figure comes from<span className="sr-only">, or open All countries</span>
  </p>
);
