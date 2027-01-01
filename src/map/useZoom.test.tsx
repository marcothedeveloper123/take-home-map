// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CLOSEST, DRAWN } from "./atlas.ts";
import { closeUp, europe } from "./frames.ts";
import { useZoom } from "./useZoom.ts";
import { limit, zoomAt } from "./zoom.ts";

const [w, h] = [402, 680];
/** The words over the map, before a country is opened and after, when one line is gone. */
const [TALL, SHORT] = [161, 140];
const limits = (top: number) => ({ w, h, home: europe(w, h, { top, bottom: 100 }), closest: CLOSEST, paper: DRAWN });
const spot = closeUp("CZ", w, h);

const map = () => renderHook(({ top, chosen }: { top: number; chosen?: string }) => useZoom(limits(top), chosen, chosen ? spot : undefined), { initialProps: { top: TALL } as { top: number; chosen?: string } });
const openAndClose = ({ rerender }: ReturnType<typeof map>) => {
  rerender({ top: TALL, chosen: "CZ" });
  rerender({ top: SHORT, chosen: "CZ" });
  rerender({ top: SHORT });
};

// Without motion each move ends at once.
beforeEach(() => void vi.stubGlobal("matchMedia", () => ({ matches: true })));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("gives the whole map the room that the words leave", () => {
  const m = map();
  openAndClose(m);
  expect(m.result.current.view).toEqual(limits(SHORT).home);
  expect(m.result.current.zoomed).toBe(false);
});

it.each([1.02, 1.3, 3])("returns to exactly the view a reader had, zoomed in %s times and moved to the top", (factor) => {
  const m = map();
  act(() => m.result.current.change((v, l) => limit({ ...zoomAt(v, factor, [w / 2, h / 2], l), y: -1e4 }, l)));
  const mine = m.result.current.view;
  openAndClose(m);
  expect(m.result.current.view).toEqual(mine);
  expect(m.result.current.zoomed).toBe(true);
});
