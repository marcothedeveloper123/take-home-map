import type { RefObject } from "react";
import { type Moves, useGestures } from "./useGestures.ts";
import { useLift } from "./useLift.ts";
import { useSingleTap } from "./useSingleTap.ts";

/** Everything a finger or a mouse does on the map: it moves and zooms the map, lifts the country under it, and picks one with a tap. */
export function usePointer(frame: RefObject<HTMLElement | null>, moves: Moves, onPick: ((code: string) => void) | undefined) {
  const [pick, forget] = useSingleTap(onPick);
  const [lifted, drop] = useLift(frame, Boolean(onPick));
  useGestures(frame, moves, forget, drop);
  return { pick, lifted };
}
