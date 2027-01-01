import { move } from "../lib/rank.ts";
import { moved, passed } from "../lib/sentences.ts";
import type { Area } from "../lib/types.ts";
import { useSite } from "../state/site.tsx";

/** What the reader's figure does to the ranking. */
export function MoveCard({ area, areas }: { area: Area; areas: Area[] }) {
  const { changes, mine } = useSite();
  const m = move(areas, changes, area.code);
  return (
    <>
      <p className="text-large font-semibold text-pen">{moved(area, m, mine ? "Your version" : "This version")}</p>
      {m.from !== m.to && <p className="mt-1">{passed(m)}</p>}
    </>
  );
}
