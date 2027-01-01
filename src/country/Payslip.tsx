import { useEffect, useRef, useState } from "react";
import { spoken } from "../lib/format.ts";
import { changeWorking, published } from "../lib/pay.ts";
import { still } from "../lib/device.ts";
import type { Area } from "../lib/types.ts";
import { useSite } from "../state/site.tsx";
import { shownSources } from "./compare.ts";
import { Explained, type PartName } from "./Explained.tsx";
import { Lanes } from "./Lanes.tsx";
import { Removed } from "./OwnActions.tsx";
import { OwnSheet } from "./OwnSheet.tsx";
import { buys, homePay, joined } from "./prices.ts";
import type { Step } from "./Step.tsx";
import { useOwnFigure } from "./useOwnFigure.ts";

/** Which field a reader starts in, for the steps that have one. The rest follow from the amount. */
const STARTS: Record<string, string> = { payments: "payments", rise: "year", tax: "basis" };

/** Takes the reader to a part below, and the keyboard with them. */
const show = (part: PartName) => {
  const title = document.getElementById(part);
  title?.focus({ preventScroll: true });
  title?.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });
};

/** The one sentence under the figure, and the ways to what explains it. */
function FirstWords({ area, show }: { area: Area; show: (part: PartName) => void }) {
  const ways: [PartName, string][] = [
    ["working", area.estimate ? "What ~ means" : "How we work it out"],
    shownSources(area).length > 1 ? ["compare", "Official sources differ"] : ["sources", "Sources"],
  ];
  return (
    <div className="first-words">
      <p>{joined(area)}</p>
      <p className="mt-1">Half earn more, half earn less.</p>
      <p>{ways.map(([part, words]) => <button key={part} type="button" className="link py-1.5" onClick={() => show(part)}>{words}</button>)}</p>
    </div>
  );
}

/** The figure, with the reader's own beside it once they open it, and below it everything that explains it. `from` is the step they started at. */
export function Payslip({ area, areas, from }: { area: Area; areas: Area[]; from?: string }) {
  const { mine, href } = useSite();
  const own = useOwnFigure(area);
  const { held, result, removed } = own;
  const [step, setStep] = useState<Step>();
  const slip = useRef<HTMLDivElement>(null);
  const editing = Boolean(from) || Boolean(held);
  useEffect(() => {
    if (!from) return;
    setStep(undefined);
    const field = (name: string) => slip.current?.querySelector<HTMLElement>(`[name="${name}"]`);
    const start = field(STARTS[from] ?? "amount") ?? field("amount");
    start?.focus({ preventScroll: true });
    // High enough that an iPhone's keyboard, and the address Safari shows above it, leave the next line free.
    start?.scrollIntoView?.({ block: "start" });
  }, [from]);

  const working = "change" in result ? changeWorking(area, result.change) : undefined;
  const form = <OwnSheet area={area} areas={areas} own={own} {...(working && { working })} />;

  return (
    <div ref={slip}>
      <div className="first" data-alone={!editing || undefined}>
      <Lanes
        area={area}
        tap={(figure) => <button type="button" className="bar-tap" aria-label={`${spoken(published(area))} a month at EU-average prices. How we work it out`} onClick={() => show("working")}>{figure}</button>}
        {...(editing && { own: { name: mine || !held ? "Your version" : "Reader’s version", form, ...(working && { working, buys: buys(area, working, true), home: homePay(area, working, true) }) } })}
      />
      {!editing && <FirstWords area={area} show={show} />}
      </div>
      {removed && <Removed mine={removed.mine} back={own.undo} />}
      <Explained area={area} steps={{ ...(step && { step }), onStep: setStep, ...(!editing && { better: (key) => href(`/country/${area.code}`, { change: key }) }) }} />
    </div>
  );
}
