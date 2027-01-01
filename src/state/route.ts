import { useSyncExternalStore } from "react";
import { inward } from "./base.ts";

export type Route =
  | { page: "map"; pick?: string; list: boolean }
  | { page: "country"; code: string; change?: string }
  | { page: "send"; code: string }
  | { page: "how" | "credits" | "privacy" }
  | { page: "missing" };

const MOVED = "site:moved";

function subscribe(tell: () => void) {
  addEventListener("popstate", tell);
  addEventListener(MOVED, tell);
  return () => {
    removeEventListener("popstate", tell);
    removeEventListener(MOVED, tell);
  };
}

/** The current address, kept up to date as the reader moves. */
export const useAddress = () => useSyncExternalStore(subscribe, () => location.pathname + location.search);

export function readRoute(address: string): Route {
  const url = new URL(address, "http://site");
  const path = inward(url.pathname)?.replace(/\/+$/, "");
  if (path === undefined) return { page: "missing" };
  const country = path.match(/^\/country\/([A-Za-z0-9]{2,5})$/);
  if (country) return { page: "country", code: country[1]!.toUpperCase(), ...(url.searchParams.has("change") && { change: url.searchParams.get("change") || "amount" }) };
  const send = path.match(/^\/country\/([A-Za-z0-9]{2,5})\/send$/);
  if (send) return { page: "send", code: send[1]!.toUpperCase() };
  if (path === "/how-we-check") return { page: "how" };
  if (path === "/credits" || path === "/privacy") return { page: path === "/credits" ? "credits" : "privacy" };
  if (path !== "") return { page: "missing" };
  const pick = url.searchParams.get("pick")?.toUpperCase();
  return { page: "map", list: url.searchParams.has("list"), ...(pick && { pick }) };
}

export function go(href: string, { replace = false, stay = false } = {}) {
  if (href === location.pathname + location.search) return;
  history[replace ? "replaceState" : "pushState"](null, "", href);
  dispatchEvent(new Event(MOVED));
  if (!replace && !stay) scrollTo(0, 0);
}
