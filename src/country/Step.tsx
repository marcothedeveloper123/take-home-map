import type { Area } from "../lib/types.ts";
import { Outside } from "../parts/Link.tsx";
import { PRICES, RATES } from "../lib/eurostat.ts";
import { explain } from "./explain.ts";
import type { StepKey } from "./slip.ts";
import { Wrong } from "./Wrong.tsx";

/** One tapped figure: what it means, and where it comes from. */
export interface Step {
  key: StepKey;
  /** Which of the country's sources. */
  source: number;
}

/** Eurostat's price levels are the same for every source, so a reader's own figure can't change them. */
export const fixed = (key: StepKey) => key === "prices" || key === "buys";

/** What a tapped figure means, and who published it. A reader who offers another one from here starts at this step. */
export function StepDetail({ area, step, better }: { area: Area; step: Step; better?: string }) {
  const s = area.sources[step.source]!;
  const price = fixed(step.key);
  return (
    <div className="step sheet">
      <p>{explain(step.key, s, area)}</p>
      <p className="mt-1.5">
        {price ? <Outside href={PRICES}>Eurostat, price levels for 2025</Outside> : step.key === "rate" ? <Outside href={RATES}>Eurostat, average exchange rates for 2025</Outside> : <><Outside href={s.url}>{s.title}</Outside>. {s.coverage}</>}
      </p>
      {better && !price && <Wrong href={better} />}
    </div>
  );
}
