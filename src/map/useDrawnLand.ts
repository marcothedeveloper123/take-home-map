import type { View } from "./geometry.ts";
import { useEffect, useRef, useState } from "react";

/** The land is drawn this much wider than the frame on each side, so a drag has something to show. */
const SPARE = 0.3;
/** True once the drawn land no longer covers the view, or is stretched too far. */
function strays(drawn: View, v: View, w: number, h: number): boolean {
  const k = v.z / drawn.z;
  if (k > 1.5 || k < 0.72) return true;
  const [mx, my] = [(SPARE * w) / drawn.z, (SPARE * h) / drawn.z];
  return v.x < drawn.x - mx || v.y < drawn.y - my || v.x + w / v.z > drawn.x + w / drawn.z + mx || v.y + h / v.z > drawn.y + h / drawn.z + my;
}

/**
 * The land as last drawn. While the map moves, it is only shifted and stretched, which a phone does smoothly.
 * It is drawn again once the map rests.
 */
export function useDrawnLand(view: View, w: number, h: number) {
  const [drawn, setDrawn] = useState(view);
  if (drawn !== view && strays(drawn, view, w, h)) setDrawn(view);
  const { x, y, z } = view;
  useEffect(() => {
    const rest = setTimeout(() => setDrawn({ x, y, z }), 120);
    return () => clearTimeout(rest);
  }, [x, y, z]);
  const [left, top] = [drawn.x - (SPARE * w) / drawn.z, drawn.y - (SPARE * h) / drawn.z];
  return {
    drawn,
    sheet: useSame({ x: left, y: top, z: drawn.z }),
    size: { w: w * (1 + 2 * SPARE), h: h * (1 + 2 * SPARE) },
    transform: `translate(${(left - x) * z}px, ${(top - y) * z}px) scale(${z / drawn.z})`,
  };
}

/** The same object for as long as the view stays the same, so that the land isn't drawn again. */
function useSame(v: View): View {
  const last = useRef(v);
  if (last.current.x !== v.x || last.current.y !== v.y || last.current.z !== v.z) last.current = v;
  return last.current;
}
