import { type KeyboardEvent, useRef } from "react";

interface Props {
  zoomed: boolean;
  closest: boolean;
  onZoom: (factor: number) => void;
  onHome: () => void;
  onPan: (dx: number, dy: number) => void;
  className?: string;
}

const box = "h-11 bg-white text-ink shadow-[0_1px_5px_rgb(23_49_63/0.35)] hover:bg-band active:bg-hair";
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
const STEP = 90;

const Sign = ({ d }: { d: string }) => <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>;

/** The same moves without a gesture. The arrow keys move the map while one of these has the focus. */
export function ZoomButtons({ zoomed, closest, onZoom, onHome, onPan, className = "" }: Props) {
  const closer = useRef<HTMLButtonElement>(null);
  const button = (name: string, d: string, off: boolean, act: () => void, more: string) => (
    <button ref={name === "Zoom in" ? closer : undefined} type="button" aria-label={name} title={name} aria-disabled={off} onClick={() => !off && act()} className={`${box} grid w-11 place-items-center ${more} ${off ? "cursor-default! [&>svg]:opacity-35" : ""}`}><Sign d={d} /></button>
  );
  const keys = (e: KeyboardEvent) => {
    const way = ARROWS[e.key];
    if (!way || !zoomed) return;
    e.preventDefault();
    onPan(way[0] * STEP, way[1] * STEP);
  };
  return (
    <div role="group" aria-label="Zoom the map" aria-describedby="zoom-keys" onKeyDown={keys} className={`flex gap-2 ${className}`}>
      <span id="zoom-keys" className="sr-only">When zoomed in, the arrow keys move the map.</span>
      <div className="flex h-fit gap-px rounded-[3px] bg-hair max-[359px]:flex-col">
        {button("Zoom in", "M9 2.5V15.5M2.5 9H15.5", closest, () => onZoom(1.8), "rounded-l-[3px]")}
        {button("Zoom out", "M2.5 9H15.5", !zoomed, () => onZoom(1 / 1.8), "rounded-r-[3px]")}
      </div>
      {zoomed && (
        <button type="button" className={`${box} rounded-[3px] px-3.5 text-small font-semibold`} onClick={() => { closer.current?.focus({ preventScroll: true }); onHome(); }}>All of Europe</button>
      )}
    </div>
  );
}
