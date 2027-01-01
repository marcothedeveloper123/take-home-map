import type { Area } from "../lib/types.ts";
import { Link, Outside } from "../parts/Link.tsx";
import { PRICES, RATES } from "../lib/eurostat.ts";
import { explain } from "./explain.ts";
import type { StepKey } from "./slip.ts";

/** One tapped figure: what it means, and where it comes from. */
export interface Step {
  key: StepKey;
  /** Which of the country's sources. */
  source: number;
}

/** What a tapped figure means, and who published it. A reader who offers another one from here starts at this step. */
export function StepDetail({ area, step, better }: { area: Area; step: Step; better?: string }) {
  const s = area.sources[step.source]!;
  const price = step.key === "prices" || step.key === "buys";
  return (
    <div className="step sheet">
      <p>{explain(step.key, s, area)}</p>
      <p className="mt-1.5">
        {price ? <Outside href={PRICES}>Eurostat, price levels for 2025</Outside> : step.key === "rate" ? <Outside href={RATES}>Eurostat, average exchange rates for 2025</Outside> : <><Outside href={s.url}>{s.title}</Outside>. {s.coverage}</>}
      </p>
      {better && !price && <Link href={better} stay className="link mt-1 inline-block py-2">Know a better figure?</Link>}
    </div>
  );
}
