import { useEffect, useRef, useState } from "react";
import { writeChanges } from "../lib/share.ts";
import type { Area, Change } from "../lib/types.ts";
import { forget, keep, typedFor } from "./kept.ts";
import { checkLetter, type Letter, type Typed } from "./letter.ts";
import { type Outcome, post } from "./post.ts";

type State = "typing" | "sending" | Outcome;

/** One letter from the first word to the answer. Whatever goes wrong, what the reader typed stays. */
export function useLetter(area: Area, areas: Area[], change?: Change) {
  const [typed, setTyped] = useState(() => typedFor(area.code));
  const [state, setState] = useState<State>("typing");
  /** Problems are named after the first try, and each goes as soon as it is solved. */
  const [tried, setTried] = useState(false);
  const busy = useRef(false);

  const letter: Letter = { code: area.code, figure: change ? writeChanges({ [area.code]: change }) : "", ...typed, subject: "" };
  const checked = checkLetter(letter, areas);
  const problems = tried && "problems" in checked ? checked.problems : {};

  const waiting = state !== "sent" && Object.values(typed).some((t) => t.trim());
  useEffect(() => {
    if (!waiting) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [waiting]);

  // The line about being offline goes once it is no longer true.
  useEffect(() => {
    if (state !== "offline") return;
    const back = () => setState("typing");
    addEventListener("online", back);
    return () => removeEventListener("online", back);
  }, [state]);

  const type = (part: Partial<Typed>) => {
    const next = { ...typed, ...part };
    keep(area.code, next);
    setTyped(next);
  };
  /** Sends, or gives the name of the first field to correct. `subject` is the field that only programs fill in. */
  const send = async (subject: string): Promise<string | undefined> => {
    if (busy.current) return undefined;
    setTried(true);
    if ("problems" in checked) return Object.keys(checked.problems)[0];
    busy.current = true;
    setState("sending");
    const outcome = await post({ ...letter, subject });
    busy.current = false;
    if (outcome === "sent") forget(area.code);
    setState(outcome);
    return undefined;
  };
  return { typed, type, state, problems, send };
}
