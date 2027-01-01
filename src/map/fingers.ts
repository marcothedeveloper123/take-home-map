import type { Point } from "./geometry.ts";
import { far, SLOP, stop, type Touchpoint } from "./touchpoint.ts";

const TWICE = 300;

/** One finger moves the map, two zoom it, and two quick taps come closer. */
export function listenToFingers(map: Touchpoint) {
  let held: Point[] = [];
  let start: { at: Point; time: number } | undefined;
  let moved = false;
  let last = { at: [0, 0] as Point, time: -TWICE };
  const fingers = (e: TouchEvent) => [...e.touches].filter((t) => map.el.contains(t.target as Node)).slice(0, 2).map(map.spot);
  map.on<TouchEvent>(map.el, "touchstart", (e) => {
    if (!held.length) moved = false;
    held = fingers(e);
    map.fingers = held.length;
    if (held.length > 1) {
      moved = true;
      stop(e);
    } else start = { at: held[0]!, time: e.timeStamp };
    map.hands.grab();
  });
  map.on<TouchEvent>(map.el, "touchmove", (e) => {
    const now = fingers(e);
    if (start && now[0] && far(now[0], start.at) > SLOP) moved = true;
    stop(e);
    if (!moved) return;
    if (now.length === held.length) map.hands.move(held, now);
    held = now;
  });
  const lift = (e: TouchEvent) => {
    held = fingers(e);
    map.fingers = held.length;
    map.touched = e.timeStamp;
    if (held.length) return;
    if (moved || e.type === "touchcancel") {
      map.quiet = e.timeStamp + 400;
      if (moved) stop(e);
      return;
    }
    if (!start || e.timeStamp - start.time > 500) return;
    if (start.time - last.time < TWICE && far(start.at, last.at) < 40) {
      stop(e);
      map.quiet = e.timeStamp + 400;
      last = { at: start.at, time: -TWICE };
      map.hands.twice(start.at);
    } else last = { at: start.at, time: e.timeStamp };
  };
  map.on(map.el, "touchend", lift);
  map.on(map.el, "touchcancel", lift);
}
