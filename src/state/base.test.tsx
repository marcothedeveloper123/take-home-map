// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { address, freshTab, open } from "../testing/browser.tsx";
import { inward, outward } from "./base.ts";
import { readRoute } from "./route.ts";

freshTab();

describe("a site at the root", () => {
  it("leaves its addresses as they are", () => {
    expect(outward("/country/PT")).toBe("/country/PT");
    expect(inward("/country/PT")).toBe("/country/PT");
  });
});

describe("a site under a path", () => {
  beforeEach(() => void vi.stubEnv("BASE_URL", "/take-home/"));
  afterEach(() => void vi.unstubAllEnvs());

  it("finds each page under the path, with and without the last slash, and none beside it", () => {
    expect(readRoute("/take-home").page).toBe("map");
    expect(readRoute("/take-home/?pick=pt")).toEqual({ page: "map", list: false, pick: "PT" });
    expect(readRoute("/take-home/country/PT")).toEqual({ page: "country", code: "PT" });
    expect(readRoute("/take-home/privacy/").page).toBe("privacy");
    for (const other of ["/", "/privacy", "/take-homes", "/take-home-two/privacy", "/take-home/take-home/"]) expect(readRoute(other).page, other).toBe("missing");
  });
  it("keeps every link, file, change and the way back under the path", async () => {
    open("/take-home/country/PT?change=amount");
    await userEvent.type(await screen.findByLabelText(/The median you know/), "958.80");
    await waitFor(() => expect(address()).toBe("/take-home/country/PT?change=amount&my=PT_958.8_14_gross_2025"));
    expect(vi.mocked(fetch).mock.calls[0]![0]).toBe("/take-home/areas.json");
    const own = () => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")!).filter((to) => to.startsWith("/"));
    expect(own().length).toBeGreaterThan(4);
    expect(own().filter((to) => !/^\/take-home\/(?!take-home)/.test(to))).toEqual([]);
    await userEvent.click(screen.getByRole("link", { name: "Credits" }));
    expect(address()).toBe("/take-home/credits?my=PT_958.8_14_gross_2025");
    expect(screen.getByRole("link", { name: /^Anton’s copy/ }).getAttribute("href")).toBe("/take-home/licences/anton.txt");
    await userEvent.click(screen.getByRole("link", { name: "Back to map" }));
    expect(await screen.findByText("Your map, with 1 change.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(address()).toBe("/take-home/");
  });
});
