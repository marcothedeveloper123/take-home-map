import type { CSSProperties } from "react";
import type { Source } from "../lib/types.ts";
import { fit } from "../map/lettering.ts";
import { alreadyOff, monthOf, tallOf, taxOf } from "./slip.ts";

interface Props {
  s: Source;
  /** What it buys at EU-average prices, and the pay after tax behind it. */
  buys: string;
  home: string;
  /** The reader's own figure is blue. */
  own?: boolean;
}

/** A month's pay as a bar. The striped part goes to tax, where the source gives pay before tax. */
export function Bar({ s, buys, home, own }: Props) {
  const off = alreadyOff(s);
  const tax = off ? undefined : taxOf(s);
  const style = { "--kept": monthOf(s).home / tallOf(s) } as CSSProperties;
  return (
    <div className="bar" style={style} data-own={own || undefined}>
      {tax && (
        <div className="bar-tax">
          <p><span className="bar-share">−{tax.share}</span><span className="bar-long">{tax.name}</span><span className="bar-short">tax</span></p>
        </div>
      )}
      <div className="bar-home">
        {off && <span className="bar-off">{off}</span>}
        <span className="bar-figure fit" style={fit(buys)}>{buys}</span>
        <span className="bar-words">at EU-average prices</span>
        <span className="bar-pay">{home} after tax</span>
      </div>
    </div>
  );
}
