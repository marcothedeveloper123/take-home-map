import type { View } from "./geometry.ts";
import type { Figures } from "../lib/types.ts";
import { Ground } from "./Ground.tsx";
import { Labels } from "./Labels.tsx";
import { useLabels } from "./visibleLabels.ts";

interface Props {
  w: number;
  h: number;
  view: View;
  figures?: Figures;
  most: number;
  focus?: string;
  title: string;
}

/** A map that stays where it is. */
export const AtlasMap = ({ w, h, view, figures, most, focus, title }: Props) => (
  <div className="relative">
    <Ground w={w} h={h} view={view} figures={figures} focus={focus} title={title} />
    <Labels w={w} h={h} view={view} labels={useLabels(figures, most, view, w, h)} focus={focus} />
  </div>
);
