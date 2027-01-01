import { useEffect, useRef } from "react";
import type { View } from "./geometry.ts";
import type { Figures } from "../lib/types.ts";
import { CLOSEST, DRAWN, outline } from "./atlas.ts";
import { below, closeUp, openPart } from "./frames.ts";
import { Ground } from "./Ground.tsx";
import { Labels } from "./Labels.tsx";
import { Lift } from "./Lift.tsx";
import { RaisedTag } from "./RaisedTag.tsx";
import { type Covered, useLabels } from "./visibleLabels.ts";
import { useDrawnLand } from "./useDrawnLand.ts";
import { usePointer } from "./usePointer.ts";
import { useRaisedTag } from "./useRaisedTag.ts";
import { useZoom } from "./useZoom.ts";
import { pan, zoomAt } from "./zoom.ts";
import { ZoomButtons } from "./ZoomButtons.tsx";

interface Props {
  w: number;
  h: number;
  home: View;
  covered: Covered;
  figures?: Figures;
  focus?: string;
  /** The country that shows what a tap does, and where its tag leads. */
  raised?: string;
  hrefOf: (code: string) => string;
  onPick?: (code: string) => void;
  title: string;
  /** Hears whether any pay after tax stands on the map. */
  onSmall?: (shown: boolean) => void;
  buttons?: string;
}

/** The map that readers zoom and move. All the parts of the map meet here, so this file imports more than others. */
export function ZoomMap({ w, h, home, covered, figures, focus, raised, hrefOf, onPick, title, onSmall, buttons }: Props) {
  const limits = { w, h, home, closest: CLOSEST, paper: DRAWN };
  const open = openPart(w, h, covered);
  const target = focus && outline(focus) ? closeUp(focus, w, h, 2.1, below(open)) : undefined;
  const { view, zoomed, change, glide, halt } = useZoom(limits, target && focus, target);
  const middle: [number, number] = [open.x + open.w / 2, open.y + open.h / 2];

  const { drawn, sheet, size, transform } = useDrawnLand(view, w, h);

  const labels = useLabels(figures, Math.min(120, Math.min(w, h) * 0.17), drawn, w, h, covered);
  const tagged = useRaisedTag(raised, figures, labels, drawn, w, h, covered);

  const words = tagged ? labels.filter((s) => s.code !== raised) : labels;
  const small = words.some((s) => s.l.pay);
  useEffect(() => onSmall?.(small), [onSmall, small]);

  const frame = useRef<HTMLDivElement>(null);
  const { pick, lifted } = usePointer(frame, { change, glide, halt }, onPick);

  return (
    <>
      <div ref={frame} className="zoomable relative h-full overflow-hidden select-none" data-zoomed={zoomed || undefined}>
        <div className="absolute top-0 left-0 origin-top-left will-change-transform" style={{ transform }}>
          <Ground w={size.w} h={size.h} view={sheet} figures={figures} focus={focus} raised={raised} onPick={onPick && pick} title={title} />
          <Lift w={size.w} h={size.h} view={sheet} figures={figures} focus={focus} lifted={lifted} />
        </div>
        <Labels w={w} h={h} view={view} labels={words} focus={focus} />
      </div>
      {tagged && <RaisedTag {...tagged} view={view} href={hrefOf(tagged.o.code)} />}
      <ZoomButtons
        zoomed={zoomed}
        closest={view.z >= CLOSEST * 0.99}
        onZoom={(factor) => glide((v, l) => zoomAt(v, factor, middle, l))}
        onHome={() => glide((_, l) => l.home)}
        onPan={(dx, dy) => glide((v, l) => pan(v, dx, dy, l))}
        className={buttons}
      />
    </>
  );
}
