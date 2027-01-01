import { createContext, type ReactNode, useContext, useEffect, useMemo, useRef, useState } from "react";
import { PARAM, readChanges, writeChanges } from "../lib/share.ts";
import type { Area, Change, Changes } from "../lib/types.ts";
import { outward } from "./base.ts";
import { madeHere, remember } from "./madeHere.ts";
import { type Loading, useFigures } from "./figures.ts";
import { go, readRoute, type Route, useAddress } from "./route.ts";

export interface Site {
  loading: Loading;
  retry: () => void;
  route: Route;
  changes: Changes;
  /** True for changes made in this tab. False for a map somebody sent. */
  mine: boolean;
  /** The address holds changes that could not be read. */
  damaged: boolean;
  /** The address holds changes, whether or not the figures have arrived to check them. */
  linkHasChanges: boolean;
  setChange: (code: string, change?: Change) => void;
  /** `own` says whose changes these are, for when an undone map comes back. */
  replaceChanges: (changes: Changes, own?: boolean) => void;
  /** An address on this site that keeps the reader's changes. */
  href: (path: string, params?: Record<string, string>) => string;
}

const Context = createContext<Site | null>(null);
const NONE: Area[] = [];
const paramOf = (address: string) => new URL(address, "http://site").searchParams.get(PARAM);

function build(path: string, params: Record<string, string>, changes: string) {
  const query = Object.entries(params).map(([k, v]) => (v ? `${k}=${encodeURIComponent(v)}` : k));
  if (changes) query.push(`${PARAM}=${changes}`);
  return path + (query.length ? `?${query.join("&")}` : "");
}

/** Swaps the changes in the current address and leaves the rest of it alone. */
function withChanges(address: string, changes: string) {
  const url = new URL(address, "http://site");
  url.searchParams.delete(PARAM);
  return build(url.pathname, Object.fromEntries(url.searchParams), changes);
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [loading, retry] = useFigures();
  const address = useAddress();
  const areas = loading.status === "ready" ? loading.areas : NONE;
  const fromLink = paramOf(address);
  const [typed, setTyped] = useState<Changes | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const link = useMemo(() => readChanges(areas.length ? fromLink : null, areas), [fromLink, areas]);
  const changes = typed ?? link.changes;
  // Until the figures arrive the link can't be checked, so it is carried along as it is.
  const carried = typed ? writeChanges(typed) : link.damaged ? "" : (fromLink ?? "");

  // With no changes there is nobody else's map to name.
  const mine = typed !== null || !fromLink || madeHere(fromLink);

  // The address already holds what was typed, or the reader went back: the address decides again.
  useEffect(() => {
    clearTimeout(timer.current);
    setTyped(null);
    return () => clearTimeout(timer.current);
  }, [address]);

  const setChange = (code: string, change?: Change) => {
    const { [code]: _, ...rest } = changes;
    const next = change ? { ...rest, [code]: change } : rest;
    remember(writeChanges(next));
    setTyped(next);
    clearTimeout(timer.current);
    // Browsers limit how often an address may change, so typing waits for a pause.
    timer.current = setTimeout(() => go(withChanges(location.pathname + location.search, writeChanges(next)), { replace: true }), 300);
  };

  const site: Site = {
    loading,
    retry,
    route: readRoute(address),
    changes,
    mine,
    damaged: link.damaged,
    linkHasChanges: carried !== "",
    setChange,
    replaceChanges: (next, own = mine) => {
      // Drops anything typed but not yet in the address, which would otherwise undo this a moment later.
      clearTimeout(timer.current);
      setTyped(null);
      if (own) remember(writeChanges(next));
      go(withChanges(location.pathname + location.search, writeChanges(next)), { stay: true });
    },
    href: (path, params = {}) => build(outward(path), params, carried),
  };
  return <Context value={site}>{children}</Context>;
}

export function useSite(): Site {
  const site = useContext(Context);
  if (!site) throw new Error("useSite needs a SiteProvider around it.");
  return site;
}
