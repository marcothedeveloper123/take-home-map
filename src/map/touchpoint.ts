import type { Point } from "./geometry.ts";

export interface Hands {
  /** A finger or the mouse button went down. */
  grab: () => void;
  move: (from: Point[], to: Point[]) => void;
  zoom: (factor: number, at: Point) => void;
  twice: (at: Point) => void;
}

/** Further than this is a drag, in pixels. */
export const SLOP = 8;
export const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const stop = (e: Event) => e.cancelable && e.preventDefault();

/** What the fingers and the mouse share while they act on one map. */
export class Touchpoint {
  /** Until then, a click is the end of a drag or a pinch and picks nothing. */
  quiet = 0;
  /** When a finger last left the map. */
  touched = -1000;
  /** How many fingers are on the map. */
  fingers = 0;
  private off = new AbortController();
  readonly el: HTMLElement;
  readonly hands: Hands;

  constructor(el: HTMLElement, hands: Hands) {
    this.el = el;
    this.hands = hands;
  }
  on<E extends Event>(target: EventTarget, type: string, act: (e: E) => void, more: AddEventListenerOptions = {}) {
    target.addEventListener(type, act as EventListener, { passive: false, signal: this.off.signal, ...more });
  }
  /** Where something is on the map, in pixels. */
  spot = (p: { clientX: number; clientY: number }): Point => {
    const box = this.el.getBoundingClientRect();
    return [p.clientX - box.left, p.clientY - box.top];
  };
  end = () => this.off.abort();
}
