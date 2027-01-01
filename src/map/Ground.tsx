import { memo } from "react";
import type { View } from "./geometry.ts";
import type { Figures } from "../lib/types.ts";
import { PEN } from "../lib/colour.ts";
import { AROUND, ATLAS, COAST, outline } from "./atlas.ts";
import { Land, Raised } from "./Land.tsx";

/** Printed shorelines, widest first, as in an old atlas. */
const SHORES = [["#9dc7d9", 34], ["#b4d7e4", 26], ["#a3cbdc", 18], ["#bcdce7", 11], ["#d3e9ef", 4]] as const;

const Surroundings = memo(({ z }: { z: number }) => (
  <g className="pointer-events-none">
    {SHORES.map(([colour, width]) => (
      <path key={width} d={COAST} fill="none" stroke={colour} strokeWidth={width / z} strokeLinejoin="round" />
    ))}
    <path d={AROUND} fill="#dfe5df" stroke="#cdd6d0" strokeWidth={0.8 / z} />
  </g>
));

interface Props {
  w: number;
  h: number;
  view: View;
  /** Left out while the figures load or when they failed. */
  figures?: Figures;
  focus?: string;
  /** A country that stands out as an example, while the others keep their colour. */
  raised?: string;
  onPick?: (code: string) => void;
  title: string;
}

const extent = (code: string) => {
  const box = outline(code)?.box;
  return box ? Math.max(box.w, box.h) : 0;
};

/** The land and the sea, without any words. */
export const Ground = memo(function Ground({ w, h, view, figures, focus, raised, onPick, title }: Props) {
  const { x, y, z } = view;
  // Every country keeps its circle, because a finger on one that vanished would lose the map.
  const target = (r: number) => onPick && ATLAS.map((o) => (
    <circle key={o.code} cx={o.middle[0]} cy={o.middle[1]} r={extent(o.code) * z < 30 ? r / z : 0} fill="transparent" data-code={o.code} className="cursor-pointer" onClick={() => onPick(o.code)} />
  ));
  const chosen = focus && outline(focus);
  const up = chosen || (raised && outline(raised));
  // A change too small to see gets a ring around it.
  const ringed = ATLAS.filter((o) => extent(o.code) * z < 16 && figures?.get(o.code)?.kind === "changed");
  return (
    <svg width={w} height={h} viewBox={`${x} ${y} ${w / z} ${h / z}`} role="img" aria-label={title} className="block bg-sea">
      <Surroundings z={z} />
      {target(22)}
      {ATLAS.map((o) => <Land key={o.code} o={o} f={figures?.get(o.code)} z={z} faded={Boolean(chosen) && o !== chosen} onPick={onPick} />)}
      {target(8)}
      {up && <Raised o={up} f={figures?.get(up.code)} z={z} />}
      {ringed.map((o) => (
        <circle key={o.code} cx={o.middle[0]} cy={o.middle[1]} r={13 / z} className="pointer-events-none" fill="none" stroke={PEN} strokeWidth={2.4 / z} />
      ))}
    </svg>
  );
});
