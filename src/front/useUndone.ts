import { useState } from "react";
import { changedValue } from "../lib/pay.ts";
import type { Area } from "../lib/types.ts";
import { useSite } from "../state/site.tsx";

/** After an undo, offers the changes back until the reader makes another. */
export function useUndone(areas: Area[] | undefined) {
  const { changes, mine } = useSite();
  const [last, setLast] = useState({ changes, mine });
  const [gone, setGone] = useState<typeof last | null>(null);
  if (last.changes !== changes) {
    setLast({ changes, mine });
    if (Object.keys(last.changes).some((c) => !changes[c])) setGone(last);
    else if (Object.keys(changes).length) setGone(null);
  }
  const usable = gone && Object.entries(gone.changes).every(([code, c]) => {
    const area = areas?.find((a) => a.code === code);
    return area && changedValue(area, c) !== undefined;
  });
  return usable && !Object.keys(changes).length ? { back: gone.changes, mine: gone.mine } : null;
}
