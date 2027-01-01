import type { InputHTMLAttributes } from "react";
import type { Area, Basis } from "../lib/types.ts";
import { BASES, basesFor, type Draft, yearsFor } from "./draft.ts";

const box = "own-box bg-white font-semibold text-pen";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  label: string;
  unit?: string;
  onType: (text: string) => void;
  error: string | undefined;
};

/** A number to type, with its question above it. The unit stands beside it. */
export const Field = ({ label, unit, onType, error, ...rest }: FieldProps) => (
  <label className="block">
    <span className="block font-semibold">{label}</span>
    <span className="mt-1 flex items-center gap-2">
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "own-error" : undefined}
        onChange={(e) => onType(e.target.value)}
        className={`own-field ${box} ${error ? "border-2 border-alarm" : "border border-pen"}`}
        {...rest}
      />
      {unit}
    </span>
    {error && <span id="own-error" role="alert" className="mt-1 block font-semibold text-alarm">{error}</span>}
  </label>
);

interface PickProps<T extends string | number> {
  name: string;
  label: string;
  value: T;
  options: [T, string][];
  onPick: (value: T) => void;
}

/** A choice, or plain text where this country leaves nothing to choose. */
function Pick<T extends string | number>({ name, label, value, options, onPick }: PickProps<T>) {
  if (options.length === 1) return <span className="px-1 font-semibold text-pen">{options[0]![1]}</span>;
  return (
    <select name={name} aria-label={label} value={value} onChange={(e) => onPick(options[e.target.selectedIndex]![0])} className={`own-pick border border-pen ${box}`}>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );
}

/** What the typed amount covers. */
export function Choices({ area, draft, set }: { area: Area; draft: Draft; set: (d: Partial<Draft>) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">What the amount covers</legend>
      <Pick name="period" label="Period" value={draft.period} options={[["month", "a month"], ["year", "a year"]]} onPick={(period) => set({ period })} />
      <Pick<Basis> name="basis" label="Before or after tax" value={draft.basis} options={basesFor(area).map((b) => [b, BASES[b]])} onPick={(basis) => set({ basis })} />
      <Pick name="year" label="Year" value={draft.year} options={yearsFor(area).map((y) => [y, String(y)])} onPick={(year) => set({ year })} />
    </fieldset>
  );
}
