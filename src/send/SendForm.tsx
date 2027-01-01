import { type FormEvent, useRef } from "react";
import type { Area, Change } from "../lib/types.ts";
import { Line } from "./Line.tsx";
import { Trouble } from "./Trouble.tsx";
import type { useLetter } from "./useLetter.ts";
import { figureWords } from "./words.ts";

interface Props {
  area: Area;
  change?: Change;
  letter: ReturnType<typeof useLetter>;
}

/** The questions, in the order a person would answer them. Only the first is required, and without a figure it also asks what is wrong. */
export function SendForm({ area, change, letter: { typed, type, state, problems, send } }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const hidden = new FormData(form.current!).get("subject");
    const first = await send(String(hidden ?? ""));
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };
  const sending = state === "sending";
  return (
    <form ref={form} noValidate onSubmit={submit} className="sheet send-form" aria-busy={sending}>
      <dl>
        <dt className="font-semibold">Country</dt>
        <dd>{area.name}</dd>
        {change && <dt className="mt-2 font-semibold">Figure</dt>}
        {change && <dd className="font-semibold text-pen">{figureWords(area, change)}</dd>}
      </dl>
      <Line name="how" label={change ? "How do you know?" : "What looks wrong, and how do you know?"} hint="A link is best, but a few words will do. Please don’t send a payslip." long required value={typed.how} onType={(how) => type({ how })} error={problems.how} />
      <Line name="name" label="Name (optional)" type="text" autoComplete="name" value={typed.name} onType={(name) => type({ name })} error={problems.name} />
      <Line name="email" label="Email (optional)" hint="Only if you want an answer." type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={typed.email} onType={(email) => type({ email })} error={problems.email} />
      <div aria-hidden="true" className="send-trap"><label>Leave this empty <input name="subject" tabIndex={-1} autoComplete="off" /></label></div>
      {state !== "typing" && state !== "sending" && state !== "sent" && <Trouble outcome={state} />}
      <div>
        <p>We look for an official figure behind it. The map changes only when we find one.</p>
        <button type="submit" aria-disabled={sending} data-own={change ? true : undefined} className="poster-button send-button mt-3">{sending ? "Sending…" : "Send"}</button>
      </div>
    </form>
  );
}
