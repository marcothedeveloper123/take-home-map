import { HIGHEST, LOWEST, payColour } from "../lib/colour.ts";
import { euro } from "../lib/format.ts";

const STEPS = Array.from({ length: 41 }, (_, i) => payColour(LOWEST * (HIGHEST / LOWEST) ** (i / 40)));
const RAMP = `linear-gradient(to right, ${STEPS.join(",")})`;

const Striped = () => (
  <svg width="26" height="14" viewBox="0 0 28 16" preserveAspectRatio="none" aria-hidden="true" className="shrink-0">
    <path d="M0 0H28V16H0Z" fill={payColour(1550)} />
    <path d="M1 8L8 1M1 15L15 1M8 15L22 1M15 15L27 3M22 15L27 10" stroke="#8d8656" strokeWidth="1.1" fill="none" />
  </svg>
);

interface Props {
  /** The year the estimates start from. */
  since?: number;
  /** Whether any pay after tax stands on the map. Its line keeps its room without it, so that zooming moves nothing. */
  small: boolean;
}

/** What the colours and marks on the map mean. */
export function Legend({ since, small }: Props) {
  return (
    <section aria-label="Key to the map" className="key">
      <div className="flex max-w-[360px] items-center gap-2">
        <span>€{euro(LOWEST)}</span>
        <span aria-hidden="true" className="swatch h-3 flex-1" style={{ background: RAMP }} />
        <span>€{euro(HIGHEST)}</span>
      </div>
      <p className="key-sizes"><span className="key-large"><span className={small ? "" : "invisible"}><strong>Large:</strong> euros a month at EU-average prices.</span>{!small && <span>Euros a month at EU-average prices.</span>}</span><span className={small ? "key-small" : "key-small invisible"}><strong>Small:</strong> after tax.</span></p>
      <p>For a single full-time worker without children, 2025</p>
      <ul className="flex flex-wrap gap-x-4">
        <li className="flex items-center gap-2"><Striped />Official sources disagree</li>
        <li className="flex items-center gap-2"><span aria-hidden="true" className="font-semibold">~</span>{since ? `Estimate from ${since} data` : "Estimate"}</li>
      </ul>
    </section>
  );
}
