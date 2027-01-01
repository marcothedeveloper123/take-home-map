import type { ReactNode } from "react";
import type { Area } from "../lib/types.ts";
import { Outside } from "../parts/Link.tsx";
import { Bar } from "./Bar.tsx";
import { Check } from "./Check.tsx";
import { apart, nameOf, shownSources } from "./compare.ts";
import { Sources } from "./Sources.tsx";
import { buys, homePay } from "./prices.ts";
import { tallOf } from "./slip.ts";
import { fixed } from "./Step.tsx";
import { type Steps, Working } from "./Working.tsx";
import { Wrong } from "./Wrong.tsx";

/** The parts below the figure that its quiet links lead to. */
export type PartName = "working" | "sources" | "compare";

const Part = ({ id, title, children }: { id: PartName; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="part">
    <h2 id={id} tabIndex={-1} className="text-large outline-none">{title}</h2>
    {children}
  </section>
);

/** Everything about how sure the figure is, in this order: the sum, the sources, what they leave out, and how they compare. */
export function Explained({ area, steps }: { area: Area; steps: Steps }) {
  const shown = shownSources(area);
  const two = shown.length > 1;
  const top = Math.max(...shown.map(tallOf));
  return (
    <div className="parts">
      <Part id="working" title="How we work it out">
        {!two && <p className="mt-1">{area.intro}</p>}
        <div className="workings">
          {shown.map((s, i) => (
            <section key={s.title} aria-label={nameOf(s)}>
              {two && <h3 className="mt-2 font-semibold">{nameOf(s)}, {s.year}</h3>}
              <Working area={area} source={i} steps={steps} />
            </section>
          ))}
        </div>
        {/* An open step has this link itself, and starts at its own field. */}
        {steps.better && (!steps.step || fixed(steps.step.key)) && <Wrong href={steps.better("amount")} />}
      </Part>
      <Sources area={area} />
      {area.sources.length > 1 && (
        <Part id="compare" title="How the sources compare">
          {two && <p className="mt-1">{apart(area)} {area.intro}</p>}
          {two && (
            <div className="lanes" data-lanes="2">
              {shown.map((s) => (
                <div key={s.title} className="lane-room" style={{ "--share": tallOf(s) / top } as React.CSSProperties}>
                  <h3 className="bar-name"><Outside href={s.url}>{nameOf(s)}</Outside>, {s.year}</h3>
                  <Bar s={s} buys={buys(area, s)} home={homePay(area, s)} />
                </div>
              ))}
            </div>
          )}
          <Check area={area} steps={steps} />
        </Part>
      )}
    </div>
  );
}
