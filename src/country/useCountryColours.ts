import { useEffect } from "react";
import { fillOf } from "../lib/colour.ts";
import { published } from "../lib/pay.ts";
import { standOn } from "../lib/tone.ts";
import type { Area } from "../lib/types.ts";

/** The colours of a country's page, from the colour the country has on the published map. They reach past the page's own ends. */
export function useCountryColours(area: Area | undefined) {
  const fill = area && fillOf(published(area));
  // Safari paints its bars, and the space past the page's ends, in the body's colour.
  useEffect(() => {
    document.body.style.background = fill ?? "";
    return () => void (document.body.style.background = "");
  }, [fill]);
  return fill ? standOn(fill) : undefined;
}
