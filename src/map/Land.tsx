import { memo } from "react";
import type { Figure } from "../lib/types.ts";
import { spoken } from "../lib/format.ts";
import { lightness, mix } from "../lib/oklab.ts";
import { fillOf, INK } from "../lib/colour.ts";
import type { Outline } from "./atlas.ts";
import { stripes } from "./geometry.ts";

const BORDER = "#fffdf5";
const stripeOf = (fill: string) => mix(fill, lightness(fill) > 0.5 ? "#000000" : "#ffffff", 0.22);

interface Props {
  o: Outline;
  f?: Figure;
  z: number;
  faded?: boolean;
  onPick?: (code: string) => void;
}

/** One country: its colour, and stripes where official sources disagree. */
export const Land = memo(function Land({ o, f, z, faded, onPick }: Props) {
  const fill = fillOf(f, faded);
  return (
    <g className={onPick && "land"} data-code={o.code} onClick={onPick && (() => onPick(o.code))}>
      <title>{f ? `${o.name}, ${spoken(f)} a month` : o.name}</title>
      <Shape o={o} f={f} z={z} fill={fill} border={1} />
    </g>
  );
});

/** Soft edges of the shadow under a picked country: width in pixels, and strength. */
const SHADOW = [[22, 0.07], [15, 0.1], [9, 0.16]] as const;

/** A country lifted off the paper: a thick white border, and a shadow on its neighbours. */
export const Raised = memo(function Raised({ o, f, z, faded }: { o: Outline; f?: Figure; z: number; faded?: boolean }) {
  return (
    <g className="pointer-events-none">
      {SHADOW.map(([width, strength]) => <path key={width} d={o.d} transform={`translate(0 ${2 / z})`} fill="none" stroke={INK} strokeOpacity={strength} strokeWidth={width / z} strokeLinejoin="round" />)}
      <path d={o.d} fill="none" stroke={BORDER} strokeWidth={7 / z} strokeLinejoin="round" />
      <Shape o={o} f={f} z={z} fill={fillOf(f, faded)} border={0} />
    </g>
  );
});

function Shape({ o, f, z, fill, border }: { o: Outline; f?: Figure; z: number; fill: string; border: number }) {
  return (
    <>
      <path d={o.d} fill={fill} stroke={border ? BORDER : "none"} strokeWidth={border / z} strokeLinejoin="round" />
      {f?.kind === "disagree" && <path d={stripes(o.all, 5.5 / z)} fill="none" stroke={stripeOf(fill)} strokeWidth={1 / z} />}
    </>
  );
}
