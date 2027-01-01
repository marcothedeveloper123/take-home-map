import { useCallback, useEffect, useState } from "react";
import type { Area, AreaFile } from "../lib/types.ts";
import { outward } from "./base.ts";

export type Loading = { status: "loading" } | { status: "failed" } | { status: "ready"; areas: Area[] };

async function load(signal: AbortSignal): Promise<Area[]> {
  const res = await fetch(outward("/areas.json"), { signal });
  if (!res.ok) throw new Error(`The figures answered ${res.status}.`);
  const file = (await res.json()) as AreaFile;
  if (!Array.isArray(file.areas) || !file.areas.length) throw new Error("The figures file is empty.");
  return file.areas;
}

/** All the figures, in one request. A wait of 15 seconds counts as a failure. */
export function useFigures(): [Loading, () => void] {
  const [state, setState] = useState<Loading>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const left = new AbortController();
    setState({ status: "loading" });
    let gone = false;
    const limit = setTimeout(() => left.abort(), 15_000);
    load(left.signal)
      .then((areas): Loading => ({ status: "ready", areas }), (): Loading => ({ status: "failed" }))
      .then((next) => {
        clearTimeout(limit);
        if (!gone) setState(next);
      });
    return () => {
      gone = true;
      clearTimeout(limit);
      left.abort();
    };
  }, [attempt]);
  return [state, useCallback(() => setAttempt((n) => n + 1), [])];
}
