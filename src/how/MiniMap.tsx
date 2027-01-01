import { useMemo } from "react";
import { rank } from "../lib/rank.ts";
import type { Area } from "../lib/types.ts";
import { outline } from "../map/atlas.ts";
import { closeUp } from "../map/frames.ts";
import { AtlasMap } from "../map/AtlasMap.tsx";
import { useSize } from "../state/useSize.ts";

/** One published country as an example, whatever the reader has changed. */
export function MiniMap({ code, areas }: { code: string; areas: Area[] | undefined }) {
  const [frame, { w, h }] = useSize<HTMLDivElement>();
  const figures = useMemo(() => areas && new Map(rank(areas).map((r) => [r.area.code, r.figure])), [areas]);
  return (
    <div ref={frame} className="h-[150px] overflow-hidden bg-sea pane:h-44">
      {w > 0 && <AtlasMap w={w} h={h} view={closeUp(code, w, h, 1.1)} {...(figures && { figures })} most={30} focus={code} title={`${outline(code)?.name} on the map`} />}
    </div>
  );
}
