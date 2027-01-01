import type { View } from "./geometry.ts";
import type { Figure } from "../lib/types.ts";
import { textOn } from "../lib/tone.ts";
import { fillOf, INK } from "../lib/colour.ts";
import type { Label } from "./labels.ts";
import { euroSize, euroUp, FIGURES, figureWidth, LINE_GAP, nameGap, nameSize } from "./lettering.ts";
import type { Shown } from "./visibleLabels.ts";

interface Props {
  w: number;
  h: number;
  view: View;
  labels: Shown[];
  /** The picked country. The others are faded under their labels too. */
  focus?: string;
}

/** Figures and names, as large as each country allows. */
export const Labels = ({ w, h, view, labels, focus }: Props) => (
  <svg width={w} height={h} aria-hidden="true" className="pointer-events-none absolute inset-0 font-sans">
    {labels.map(({ code, f, l }) => (
      <g key={code} transform={`translate(${(l.at[0] - view.x) * view.z} ${(l.at[1] - view.y) * view.z})`}>
        {l.line && <path d={`M${l.line.from}L${(l.line.to[0] - l.at[0]) * view.z} ${(l.line.to[1] - l.at[1]) * view.z}`} stroke={INK} strokeWidth="1.2" />}
        <Words l={l} f={f} faded={Boolean(focus) && code !== focus} />
      </g>
    ))}
  </svg>
);

/** A figure with its € sign small and raised. */
function figureText(text: string, size: number) {
  const [before, after] = text.split("€");
  if (after === undefined) return text;
  return <>{before}<tspan fontSize={euroSize(size)} dy={-euroUp(size)}>€</tspan><tspan dy={euroUp(size)}>{after}</tspan></>;
}

/** Each letter has an edge in its country's colour, which shows only where a raised neighbour's white border comes under it. */
function Words({ l, f, faded }: { l: Label; f: Figure; faded: boolean }) {
  const fill = fillOf(f, faded);
  const colour = l.line ? INK : textOn(fill);
  const s = l.size;
  const small = nameSize(s);
  // The dash of a range in two lines hangs outside, so that the digits stand above each other.
  const split = l.lines.length > 1;
  const top = -l.height / 2;
  const first = top + (l.name ? small * FIGURES.tall + nameGap(s) : 0) + s * FIGURES.tall;
  return (
    <g fill={colour} textAnchor="middle" {...(!l.line && { stroke: fill, strokeWidth: 3, strokeLinejoin: "round", paintOrder: "stroke" })}>
      {f.kind === "disagree" && !l.line && <rect x={-l.width / 2 - 3} y={top - 3} width={l.width + 6} height={l.height + 6} rx={2} fill={fill} stroke="none" />}
      {l.name && <text y={top + small * FIGURES.tall} fontSize={small} fontWeight={600}>{l.name}</text>}
      {l.lines.map((text, i) => <text key={text} x={split ? l.width / 2 - (i ? figureWidth("–", s) : 0) : 0} y={first + s * (FIGURES.tall + LINE_GAP) * i} textAnchor={split ? "end" : "middle"} fontSize={s} fontWeight={FIGURES.weight} className="font-poster">{figureText(text, s)}</text>)}
      {l.pay && <text y={-top} fontSize={small} fontWeight={600}>{l.pay}</text>}
    </g>
  );
}
