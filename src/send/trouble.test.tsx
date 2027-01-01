// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ADDRESS } from "../lib/contact.ts";
import { freshTab, open } from "../testing/browser.tsx";
import { answers, link, press } from "../testing/letters.ts";

freshTab();
afterEach(() => vi.restoreAllMocks());

const PAGE = "/country/PT/send?my=PT_958.8_14_gross_2025";

describe("a letter that doesn't go", () => {
  it("keeps everything when it fails, and can send it again", async () => {
    const letters = answers(502, new TypeError("gone"), 404, 200, 429, 204);
    open(PAGE);
    await userEvent.type(await link(), "https://www.ine.pt/pay");
    for (const title of ["It wasn’t sent", "It wasn’t sent", "It wasn’t sent", "It wasn’t sent", "Too many messages at once"]) {
      await press();
      await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(title));
      expect(screen.getByRole("link", { name: ADDRESS }).getAttribute("href")).toBe(`mailto:${ADDRESS}`);
      expect((await link()).value).toBe("https://www.ine.pt/pay");
    }
    await press();
    expect(await screen.findByRole("heading", { name: "Sent" })).toBeTruthy();
    expect(new Set(letters.map((l) => JSON.stringify(l))).size).toBe(1);
  });
  it("says when nobody answered, because the letter may have arrived", async () => {
    answers(new DOMException("late", "TimeoutError"));
    open(PAGE);
    await userEvent.type(await link(), "https://www.ine.pt/pay");
    await press();
    expect((await screen.findByRole("alert")).textContent).toContain("It may have arrived");
  });
  it("doesn't try while the device is offline, and drops that line once it is back", async () => {
    const letters = answers();
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    open(PAGE);
    await userEvent.type(await link(), "https://www.ine.pt/pay");
    await press();
    expect((await screen.findByRole("alert")).textContent).toContain("You’re offline");
    expect(letters).toEqual([]);
    online.mockReturnValue(true);
    dispatchEvent(new Event("online"));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect((await link()).value).toBe("https://www.ine.pt/pay");
  });
});
