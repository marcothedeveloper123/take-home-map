import type { Point } from "./geometry.ts";
import { far, SLOP, stop, type Touchpoint } from "./touchpoint.ts";

type Squeeze = Event & { scale: number; clientX: number; clientY: number };

/** Dragging, double clicks, and clicks that are only the end of something else. */
export function listenToMouse(map: Touchpoint) {
  let from: Point | undefined;
  let dragging = false;
  map.on<PointerEvent>(map.el, "pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button) return;
    map.hands.grab();
    dragging = false;
    from = map.spot(e);
  });
  map.on<PointerEvent>(window, "pointermove", (e) => {
    if (!from || e.pointerType !== "mouse") return;
    const now = map.spot(e);
    if (!dragging && far(from, now) < SLOP / 2) return;
    dragging = true;
    map.el.dataset.dragging = "";
    map.hands.move([from], [now]);
    from = now;
  });
  for (const end of ["pointerup", "pointercancel"])
    map.on<PointerEvent>(window, end, (e) => {
      if (dragging) map.quiet = e.timeStamp + 100;
      from = undefined;
      dragging = false;
      delete map.el.dataset.dragging;
    });
  map.on<MouseEvent>(map.el, "dblclick", (e) => {
    stop(e);
    if (e.timeStamp - map.touched > 1000) map.hands.twice(map.spot(e));
  });
  map.on<MouseEvent>(map.el, "click", (e) => (e.timeStamp < map.quiet || e.detail > 1) && e.stopPropagation(), { capture: true });
}

/** Zooming with the wheel or a trackpad. */
export function listenToWheel(map: Touchpoint) {
  // A trackpad pinch arrives as a wheel with Ctrl held, except in Safari.
  map.on<WheelEvent>(map.el, "wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    stop(e);
    const turn = e.deltaY * (e.deltaMode ? 16 : 1);
    map.hands.zoom(Math.exp(-Math.max(-30, Math.min(30, turn)) * 0.01), map.spot(e));
  });
  let scale = 1;
  map.on<Squeeze>(map.el, "gesturestart", (e) => {
    stop(e);
    scale = 1;
  });
  map.on<Squeeze>(map.el, "gesturechange", (e) => {
    stop(e);
    if (!map.fingers) map.hands.zoom(e.scale / scale, map.spot(e));
    scale = e.scale;
  });
}
