import { useState } from "react";
import type { Area } from "../lib/types.ts";
import { Outside } from "../parts/Link.tsx";
import { called, check, nameOf } from "./compare.ts";
import { type Steps, stepsOf, Working } from "./Working.tsx";

/** The second source of a country whose two sources agree. It checks the bar, so it has words and no bar of its own. */
export function Check({ area, steps }: { area: Area; steps: Steps }) {
  const [shown, show] = useState(false);
  const said = check(area);
  const s = area.sources[1];
  if (!said || !s) return null;
  const { open, pick } = stepsOf(steps, 1);
  const name = nameOf(s);
  return (
    <div className="check">
      <p>{said} <button type="button" className="link py-1" aria-expanded={shown} onClick={() => { if (open) pick(open); show(!shown); }}>{shown ? "Hide" : "Show"} the steps of {called(s)}</button></p>
      {shown && (
        <section aria-label={name} className="check-steps">
          <h3 className="bar-name"><Outside href={s.url}>{name}</Outside>, {s.yearLabel}</h3>
          <Working area={area} source={1} steps={steps} />
        </section>
      )}
    </div>
  );
}
