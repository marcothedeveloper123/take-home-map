import { listenToFingers } from "./fingers.ts";
import { listenToMouse, listenToWheel } from "./mouse.ts";
import { type Hands, Touchpoint } from "./touchpoint.ts";

export type { Hands };

/** Turns fingers, mouse, wheel and trackpad into moves of the map. Returns how to stop listening. */
export function listen(el: HTMLElement, hands: Hands): () => void {
  const map = new Touchpoint(el, hands);
  listenToFingers(map);
  listenToMouse(map);
  listenToWheel(map);
  return map.end;
}
