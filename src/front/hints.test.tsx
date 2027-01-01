// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { address, freshTab, open } from "../testing/browser.tsx";

freshTab();

describe("the hints", () => {
  const line = () => {
    const at = screen.queryByText(/a country to see where its figure comes from/);
    return !at ? "gone" : at.className.includes("invisible") ? "waiting" : "shown";
  };
  const at = (timeZone: string) => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(function (this: HTMLElement) {
      return this.closest("#map") ? 900 : 100;
    });
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({ timeZone } as Intl.ResolvedDateTimeFormatOptions);
  };
  afterEach(() => vi.restoreAllMocks());

  it("go once a country is opened, and nothing is stored on the device", async () => {
    open("/");
    await waitFor(() => expect(line()).toBe("shown"));
    await userEvent.click(screen.getByRole("link", { name: "All countries" }));
    expect(line(), "the list is not a country").toBe("shown");
    await userEvent.click(screen.getByText("Switzerland"));
    expect(line(), "its room goes to the map").toBe("gone");
    await userEvent.keyboard("{Escape}{Escape}");
    expect(address()).toBe("/");
    expect(line(), "its room goes to the map").toBe("gone");
    expect([sessionStorage.length, document.cookie]).toEqual([0, ""]);
  });
  it("don't show while there are no figures to open", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
    open("/");
    await screen.findByRole("alert");
    expect(line(), "its room is kept").toBe("waiting");
  });
  it("raise one country, whose tag opens it, without changing the address", async () => {
    at("Europe/Malta");
    open("/");
    const tag = await screen.findByRole("link", { name: /^Malta.*, about €2,150 at EU-average prices, about €2,000 a month after tax$/ });
    expect(address()).toBe("/");
    expect(document.body.textContent).not.toMatch(/your country/i);
    await userEvent.click(tag);
    expect(address()).toBe("/?pick=MT");
    expect(screen.queryByRole("link", { name: /^Malta.*after tax$/ })).toBeNull();
  });
  it("say Click to a mouse, and keep the raised country out of a link with changes", async () => {
    at("Europe/Malta");
    open("/?my=PT_958.8_14_gross_2025");
    await screen.findByText(/A reader’s map/);
    expect(screen.getByText(/^Click a country/)).toBeTruthy();
    expect(screen.queryByRole("link", { name: /a month after tax/ })).toBeNull();
  });
});
