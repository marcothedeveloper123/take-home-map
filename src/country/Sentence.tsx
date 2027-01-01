import { Fragment } from "react";
import type { Part, StepKey } from "./slip.ts";

interface Props {
  parts: Part[];
  /** The source the sentence is about, for a reader who only hears the figures. */
  name: string;
  /** The step whose explanation is open. */
  open?: StepKey;
  /** Left out for the reader's own figure, which needs no explaining. */
  onStep?: (key: StepKey) => void;
}

/** The sum in words. Its figures are large, and a tap explains them. */
export const Sentence = ({ parts, name, open, onStep }: Props) => (
  <p className="said">
    {parts.map((p, i) => (
      <Fragment key={i}>
        {p.key && onStep ? <button type="button" className="said-figure" aria-expanded={open === p.key} aria-label={`${p.text}, ${name}`} onClick={() => onStep(p.key!)}>{p.text}</button> : p.key ? <span className="said-figure">{p.text}</span> : p.text}
      </Fragment>
    ))}
  </p>
);
