import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { App } from "../App.tsx";
import { forgetAll } from "../send/kept.ts";
import { forgetOpened } from "../state/opened.ts";
import { SiteProvider } from "../state/site.tsx";
import { fixedFile } from "./figures.ts";

export const ok = () => Promise.resolve(new Response(fixedFile));

/** Gives every test in a file a fresh browser tab with the fixed figures. */
export function freshTab() {
  beforeEach(() => {
    sessionStorage.clear();
    forgetOpened();
    forgetAll();
    vi.stubGlobal("fetch", vi.fn(ok));
    vi.stubGlobal("scrollTo", () => {});
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} unobserve() {} });
  });
  afterEach(cleanup);
}

export const open = (address: string) => {
  history.replaceState(null, "", address);
  return render(<SiteProvider><App /></SiteProvider>);
};
export const address = () => location.pathname + location.search;
