import type { CSSProperties } from "react";
import type { View } from "./geometry.ts";
import type { Figures } from "../lib/types.ts";
import { outline } from "./atlas.ts";
import { Raised } from "./Land.tsx";
import type { Lifted } from "./useLift.ts";

interface Props {
  w: number;
  h: number;
  view: View;
  figures?: Figures;
  focus?: string;
  lifted: Lifted[];
}

/** The country under the pointer or a finger, drawn over the land so that the land itself isn't drawn again. */
export const Lift = ({ w, h, view: { x, y, z }, figures, focus, lifted }: Props) => (
  <svg width={w} height={h} viewBox={`${x} ${y} ${w / z} ${h / z}`} aria-hidden="true" className="pointer-events-none absolute inset-0">
    {lifted.map(({ code, up }) => {
      const o = outline(code);
      // The picked country is up already.
      if (!o || code === focus) return null;
      return <g key={code} className={up ? "lift" : "lift lift-down"} style={{ "--up": `${-3 / z}px` } as CSSProperties}><Raised o={o} f={figures?.get(code)} z={z} faded={Boolean(focus)} /></g>;
    })}
  </svg>
);
