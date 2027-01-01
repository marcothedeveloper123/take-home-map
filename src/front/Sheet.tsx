import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { standOn } from "../lib/tone.ts";
import { Link } from "../parts/Link.tsx";
import { go } from "../state/route.ts";

/** How far the panel reaches over the map, in pixels. */
export interface Reach {
  left: number;
  bottom: number;
}

interface SheetProps {
  name: string;
  tall: boolean;
  close: string;
  /** The reader came from the list and goes back to it. */
  back: boolean;
  /** A country's panel stands on its colour. */
  fill?: string;
  onReach: (reach: Reach) => void;
  children: ReactNode;
}

/** The paper that a panel lies on. It takes the keyboard when it opens, closes with Escape, and says how much of the map it covers. */
export function Sheet({ name, tall, close, back, fill, onReach, children }: SheetProps) {
  const sheet = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && go(close, { stay: true });
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [close]);
  useLayoutEffect(() => {
    const read = () => {
      const [me, map] = [sheet.current!.getBoundingClientRect(), document.getElementById("map")!.getBoundingClientRect()];
      const beside = me.width < map.right - me.left - 40 && me.top <= map.top;
      onReach(beside ? { left: Math.max(0, Math.round(me.right - map.left)), bottom: 0 } : { left: 0, bottom: Math.max(0, Math.round(map.bottom - me.top)) });
    };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(sheet.current!);
    watch.observe(document.body);
    return () => {
      watch.disconnect();
      onReach({ left: 0, bottom: 0 });
    };
  }, [onReach]);
  return (
    <section ref={sheet} aria-labelledby="panel" className={`panel ${tall ? "panel-tall" : ""} ${fill ? "panel-picked" : ""}`} style={fill ? standOn(fill) : undefined}>
      <div className="mx-auto max-w-[560px]">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="panel" ref={heading} tabIndex={-1} className="panel-name outline-none">{name}</h2>
          <Link href={close} stay className="link shrink-0 py-2 text-small">{back ? "All countries" : "Close"}</Link>
        </div>
        {children}
      </div>
    </section>
  );
}
