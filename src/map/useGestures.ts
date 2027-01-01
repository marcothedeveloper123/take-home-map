import { type RefObject, useEffect } from "react";
import { type Hands, listen } from "./gestures.ts";
import type { useZoom } from "./useZoom.ts";
import { follow, zoomAt } from "./zoom.ts";

export type Moves = Pick<ReturnType<typeof useZoom>, "change" | "glide" | "halt">;

/** Lets fingers and the mouse move the map. `forget` drops a tap that may still count, and `drop` a lifted country. */
export function useGestures(frame: RefObject<HTMLElement | null>, { change, glide, halt }: Moves, forget: () => void, drop: () => void) {
  useEffect(() => {
    const hands: Hands = {
      grab: () => {
        halt();
        forget();
      },
      move: (from, to) => {
        drop();
        change((v, l) => follow(v, from, to, l));
      },
      zoom: (factor, at) => {
        drop();
        change((v, l) => zoomAt(v, factor, at, l));
      },
      twice: (at) => {
        forget();
        drop();
        glide((v, l) => zoomAt(v, 2, at, l));
      },
    };
    const deaf = listen(frame.current!, hands);
    return () => {
      deaf();
      forget();
    };
  }, [frame, change, glide, halt, forget, drop]);
}
