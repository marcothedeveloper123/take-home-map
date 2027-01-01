import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { still } from "../lib/device.ts";

export interface Lifted {
  code: string;
  /** False while it settles back. */
  up: boolean;
}

/** As long as the movement in style.css. */
const SETTLE = 140;
/** A tapped country stays up until the tap counts, a little longer than in useSingleTap.ts. */
const TAPPED = 340;

const under = (e: Event) => (e.target as Element).closest<Element & { dataset: DOMStringMap }>("[data-code]")?.dataset.code;

/** Which country answers the pointer, and how to let it go. `on` is false for a map without figures. */
export function useLift(frame: RefObject<HTMLElement | null>, on: boolean) {
  const [lifted, setLifted] = useState<Lifted[]>([]);
  const up = useRef<string>(undefined);
  const timers = useRef<{ settle?: ReturnType<typeof setTimeout>; tap?: ReturnType<typeof setTimeout> }>({});

  const lift = useCallback((code?: string) => {
    clearTimeout(timers.current.tap);
    const before = up.current;
    if (code === before) return;
    up.current = code;
    clearTimeout(timers.current.settle);
    const next = code ? [{ code, up: true }] : [];
    setLifted(before && !still() ? [{ code: before, up: false }, ...next] : next);
    timers.current.settle = setTimeout(() => setLifted(next), SETTLE);
  }, []);
  const drop = useCallback(() => lift(), [lift]);

  useEffect(() => {
    if (!on) return;
    const el = frame.current!;
    const off = new AbortController();
    const listen = (type: string, act: (e: PointerEvent) => void) => el.addEventListener(type, act as EventListener, { signal: off.signal });
    listen("pointerover", (e) => e.pointerType === "mouse" && !e.buttons && lift(under(e)));
    listen("pointerleave", (e) => e.pointerType === "mouse" && drop());
    listen("pointerdown", (e) => e.pointerType !== "mouse" && lift(e.isPrimary ? under(e) : undefined));
    for (const end of ["pointerup", "pointercancel"])
      listen(end, (e) => {
        if (e.pointerType !== "mouse") timers.current.tap = setTimeout(drop, TAPPED);
      });
    const held = timers.current;
    return () => {
      off.abort();
      clearTimeout(held.settle);
      clearTimeout(held.tap);
      up.current = undefined;
      setLifted([]);
    };
  }, [frame, on, lift, drop]);
  return [lifted, drop] as const;
}
