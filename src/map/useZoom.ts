import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { View } from "./geometry.ts";
import { still } from "../lib/device.ts";
import { isHome, limit, type Limits, partWay, refit } from "./zoom.ts";

const GLIDE = 320;

/** A view, and the size of the frame it was for. */
interface Framed {
  view: View;
  w: number;
  h: number;
}

/** Where the map is. It glides to `target` when `chosen` names one, and back when it no longer does. */
export function useZoom(limits: Limits, chosen: string | undefined, target: View | undefined) {
  const { w, h, home } = limits;
  /** Empty while the whole map shows, so that it keeps fitting a frame that changes size. */
  const [own, setOwn] = useState<Framed | null>(null);
  const held = useRef(own);
  held.current = own;
  // A view in a frame of the same size stays exactly as it is, even when the words over the map take less room than before.
  const view = !own ? home : own.w === w && own.h === h ? own.view : limit(refit(own.view, own, { w, h }), limits);
  const now = useRef({ view, limits });
  now.current = { view, limits };
  const run = useRef(0);

  const halt = useCallback(() => cancelAnimationFrame(run.current), []);
  /** `exact` keeps a view that the widest one would otherwise take over. */
  const show = useCallback((next: View, exact = false) => {
    const { limits } = now.current;
    now.current.view = next;
    setOwn(!exact && isHome(next, limits.home) ? null : { view: next, w: limits.w, h: limits.h });
  }, []);
  /** Changes the view at once. Several changes before the next drawing add up. */
  const change = useCallback((step: (v: View, l: Limits) => View) => {
    halt();
    show(step(now.current.view, now.current.limits));
  }, [halt, show]);
  const glide = useCallback((step: (v: View, l: Limits) => View, exact = false) => {
    halt();
    const from = now.current.view;
    const next = step(from, now.current.limits);
    const to = exact ? next : limit(next, now.current.limits);
    if (still()) return show(to, exact);
    // The widest view may change before the first step, and the glide still starts from what is on the screen.
    show(from, true);
    let began: number | undefined;
    const frame = (time: number) => {
      began ??= time;
      const t = Math.min((time - began) / GLIDE, 1);
      if (t < 1) show(partWay(from, to, 1 - (1 - t) ** 3), true);
      else show(to, exact);
      if (t < 1) run.current = requestAnimationFrame(frame);
    };
    run.current = requestAnimationFrame(frame);
  }, [halt, show]);
  useEffect(() => halt, [halt]);

  const before = useRef<Framed | null>(null);
  const was = useRef<string | undefined>(undefined);
  const begun = useRef(false);
  const ready = w > 0 && h > 0;
  // The phone was turned, or a panel took another size: the chosen spot moves to the middle of what is open.
  const spot = target && [target.x, target.y, target.z].map((n) => n.toFixed(3)).join();
  useLayoutEffect(() => {
    if (!ready) return;
    const first = !begun.current;
    begun.current = true;
    if (!chosen && !was.current) return;
    if (chosen && !was.current) before.current = first ? null : held.current;
    was.current = chosen;
    const go = first ? change : glide;
    const back = before.current;
    const same = !chosen && back !== null && back.w === limits.w && back.h === limits.h;
    go((_, l) => (chosen && target ? limit(target, l) : back ? refit(back.view, back, l) : l.home), same);
  }, [ready, chosen, spot]);

  return { view, zoomed: own !== null && own.view !== home, change, glide, halt };
}
