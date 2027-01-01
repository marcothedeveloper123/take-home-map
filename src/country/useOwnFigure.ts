import { useState } from "react";
import type { Area, Change } from "../lib/types.ts";
import { useSite } from "../state/site.tsx";
import { type Draft, readDraft, sameChange, startDraft } from "./draft.ts";

/** What the reader types as their own figure for a country, kept in step with the address of the page. */
export function useOwnFigure(area: Area) {
  const { changes, mine, setChange, replaceChanges } = useSite();
  const held = changes[area.code];
  const [draft, setDraft] = useState(() => startDraft(area, held));
  const [seen, setSeen] = useState(held);
  const [removed, setRemoved] = useState<{ change: Change; mine: boolean }>();
  /** Counts removals, so that the form starts again after one and never while the reader types. */
  const [fresh, setFresh] = useState(0);

  // The reader went back, or opened another link: show what the address now says.
  if (!sameChange(held, seen)) {
    setSeen(held);
    if (held) setDraft(startDraft(area, held));
  }

  const set = (part: Partial<Draft>) => {
    const next = { ...draft, ...part };
    const r = readDraft(area, next);
    const change = "change" in r ? r.change : undefined;
    setDraft(next);
    setSeen(change);
    setRemoved(undefined);
    if (!sameChange(change, held)) setChange(area.code, change);
  };
  const remove = () => {
    if (held) setRemoved({ change: held, mine });
    setSeen(undefined);
    setDraft(startDraft(area));
    setFresh(fresh + 1);
    setChange(area.code);
  };
  const undo = () => {
    setRemoved(undefined);
    if (removed) replaceChanges({ ...changes, [area.code]: removed.change }, removed.mine);
  };

  /** `fresh` changes after a removal, so that the form can start again. */
  return { held, draft, result: readDraft(area, draft), fresh, removed, set, remove, undo };
}
export type OwnFigure = ReturnType<typeof useOwnFigure>;
