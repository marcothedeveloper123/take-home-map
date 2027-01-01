import { alreadyOff } from "../country/slip.ts";
import { listNumber } from "../lib/format.ts";
import type { Figure, Source } from "../lib/types.ts";
import { fit } from "../map/lettering.ts";

/** The figure, as wide as the panel. Beside a tall map there is room to set a range on two lines. */
export function LargeFigure({ figure }: { figure: Figure }) {
  const line = listNumber(figure);
  const two = figure.kind === "disagree" && line.replace("–", "–€").split("–");
  return (
    <div aria-hidden="true" className="picked-figure">
      <p className={`fit ${two ? "picked-short" : ""}`} style={fit(line)}>{line}</p>
      {two && <div className="picked-tall"><p className="fit" style={fit(two[0]!)}>{two[0]}</p><p>to</p><p className="fit" style={fit(two[1]!)}>{two[1]}</p></div>}
    </div>
  );
}

/** What the source had taken off already, where that leaves no tax to draw. */
export function offNote(s: Source): string {
  const off = alreadyOff(s);
  return off ? `${s.label.join(" ")}: ${off[0]!.toLowerCase() + off.slice(1)}.` : "";
}

/** How much of the pay is left after tax, as on the payslip. */
export function TaxStrip({ s }: { s: Source }) {
  if (alreadyOff(s)) return null;
  return <div aria-hidden="true" className="strip"><span style={{ width: `${s.kept * 100}%` }}>Take-home</span><span>{s.kept < 0.86 && <b>Tax</b>}</span></div>;
}
