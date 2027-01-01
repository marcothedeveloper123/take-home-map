import { ten } from "../lib/format.ts";
import type { Area } from "../lib/types.ts";
import { nameOf } from "./compare.ts";
import { Sentence } from "./Sentence.tsx";
import { priceSentence } from "./prices.ts";
import { monthOf, sentence, type StepKey, taxOf } from "./slip.ts";
import { type Step, StepDetail } from "./Step.tsx";

export interface Steps {
  step?: Step;
  onStep: (step: Step | undefined) => void;
  /** Where a reader who knows better goes from a step. Left out once their own bar is open. */
  better?: (key: StepKey) => string;
}

/** The step that is open in one source's working, and what a tap on another does. */
export function stepsOf({ step, onStep }: Steps, source: number) {
  const open = step?.source === source ? step.key : undefined;
  return { open, pick: (key: StepKey) => onStep(open === key ? undefined : { key, source }) };
}

/** How one source reaches its figure, in words. Every number explains itself when tapped. */
export function Working({ area, source, steps }: { area: Area; source: number; steps: Steps }) {
  const s = area.sources[source]!;
  const { open, pick } = stepsOf(steps, source);
  const tax = taxOf(s);
  return (
    <>
      <Sentence parts={sentence(s)} name={nameOf(s)} open={open} onStep={pick} />
      {tax && <p>Before {tax.name}, that is €{ten(monthOf(s).before)} a month.</p>}
      <Sentence parts={priceSentence(area, s)} name={nameOf(s)} open={open} onStep={pick} />
      {steps.step && open && <StepDetail area={area} step={steps.step} {...(steps.better && { better: steps.better(open) })} />}
    </>
  );
}
