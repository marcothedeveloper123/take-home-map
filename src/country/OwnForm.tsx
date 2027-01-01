import { type ReactNode, useState } from "react";
import type { Area } from "../lib/types.ts";
import type { Draft, Reading } from "./draft.ts";
import { Choices, Field } from "./Fields.tsx";

interface Props {
  area: Area;
  draft: Draft;
  result: Reading;
  set: (part: Partial<Draft>) => void;
  /** This reader made the change, or is about to. */
  mine: boolean;
  /** For a reader without a figure. It stands right under the amount, because a phone's keyboard covers everything further down. */
  without?: ReactNode;
}

/** The questions behind a reader's own bar. Problems are named once the reader has left a field. */
export function OwnForm({ area, draft, result, set, mine, without }: Props) {
  const [left, setLeft] = useState<Record<string, boolean>>({});
  const problem = (field: string) => ("problem" in result && result.field === field && left[field] ? result.problem : undefined);
  const currency = area.sources[0]?.currency;
  return (
    <div className="space-y-3">
      <Field name="amount" label={mine ? "The median you know" : "This reader’s median"} unit={currency === "EUR" ? "euros" : currency} value={draft.amount} onType={(amount) => set({ amount })} onBlur={() => setLeft({ ...left, amount: true })} error={problem("amount")} />
      {without}
      <Choices area={area} draft={draft} set={set} />
      {draft.period === "month" && <Field name="payments" label="Payments a year" value={draft.payments} onType={(payments) => set({ payments })} onBlur={() => setLeft({ ...left, payments: true })} error={problem("payments")} />}
    </div>
  );
}
