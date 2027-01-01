// @vitest-environment jsdom
import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { address, freshTab, ok, open } from "./testing/browser.tsx";

freshTab();

describe("zooming the map", () => {
  it("offers the same moves as buttons and arrow keys, and keeps the reader's changes", async () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(390);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(398);
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    open("/?my=PT_958.8_14_gross_2025");
    const land = () => screen.getByRole("img", { name: /^Map of what/ }).getAttribute("viewBox");
    const closer = await screen.findByRole("button", { name: "Zoom in" });
    await screen.findByText("A reader’s map, with 1 change.");
    const whole = land();
    expect(screen.queryByRole("button", { name: "All of Europe" })).toBeNull();
    await userEvent.click(closer);
    await userEvent.click(closer);
    await waitFor(() => expect(land()).not.toBe(whole));
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.click(screen.getByRole("button", { name: "All of Europe" }));
    await waitFor(() => expect(land()).toBe(whole));
    expect(document.activeElement).toBe(closer);
    expect(address()).toBe("/?my=PT_958.8_14_gross_2025");
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
});

describe("changing a figure", () => {
  it("turns €958.80 for Portugal into €878 and 34th place, and keeps it in the link", async () => {
    open("/country/PT");
    await screen.findByRole("button", { name: /^€1,186.55/ });
    await userEvent.click(screen.getByRole("button", { name: /^€1,186.55/ }));
    await userEvent.click(screen.getByRole("link", { name: "Know a better figure?" }));
    await userEvent.type(screen.getByLabelText(/The median you know/), "958.80");
    expect(screen.getByText("€878")).toBeTruthy();
    expect(screen.getAllByText("Your version moves Portugal from 27th to 34th").length).toBeGreaterThan(0);
    await waitFor(() => expect(address()).toBe("/country/PT?change=amount&my=PT_958.8_14_gross_2025"));
    await userEvent.click(screen.getAllByRole("link", { name: "See your map" })[0]!);
    expect(await screen.findByText("Your map, with 1 change.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(address()).toBe("/");
    await userEvent.click(screen.getByRole("button", { name: "Put your change back" }));
    expect(await screen.findByText("Your map, with 1 change.")).toBeTruthy();
  });
  it("explains a figure it can't use and keeps what was typed", async () => {
    open("/country/PT?change");
    const field = await screen.findByLabelText(/The median you know/);
    await userEvent.type(field, "about 900");
    await userEvent.tab();
    expect(screen.getByRole("alert").textContent).toContain("Type the amount as a number");
    expect((field as HTMLInputElement).value).toBe("about 900");
    expect(address()).toBe("/country/PT?change");
  });
  it("removes a version and puts it back", async () => {
    open("/country/PT?my=PT_958.8_14_gross_2025");
    await userEvent.click(await screen.findByRole("button", { name: "Remove this version" }));
    expect(screen.queryByText("€878")).toBeNull();
    expect(screen.getByText(/The reader’s version is removed/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Put it back" }));
    expect(screen.getByText("€878")).toBeTruthy();
    await waitFor(() => expect(address()).toContain("my=PT_958.8_14_gross_2025"));
    expect(screen.getByRole("button", { name: "Remove this version" })).toBeTruthy();
  });
});

describe("links and failures", () => {
  it("lets a keyboard skip to the main part", async () => {
    open("/how-we-check");
    await userEvent.click(screen.getByText("Skip to the main part"));
    expect(document.activeElement?.tagName).toBe("MAIN");
  });
  it("shows somebody else's map as theirs", async () => {
    open("/?my=PT_958.8_14_gross_2025");
    expect(await screen.findByText("A reader’s map, with 1 change.")).toBeTruthy();
  });
  it("still knows the changes a tab made before the storage was renamed", async () => {
    sessionStorage.setItem("made-here", JSON.stringify(["PT_958.8_14_gross_2025"]));
    open("/?my=PT_958.8_14_gross_2025");
    expect(await screen.findByText("Your map, with 1 change.")).toBeTruthy();
  });
  it("doesn't claim a sent map after the reader has made one in the same tab", async () => {
    open("/country/LV?change");
    await userEvent.type(await screen.findByLabelText(/The median you know/), "1200");
    await waitFor(() => expect(address()).toContain("my=LV_1200"));
    cleanup();
    open("/?my=PT_958.8_14_gross_2025");
    await userEvent.click(await screen.findByRole("button", { name: "Published map" }));
    await userEvent.click(screen.getByRole("button", { name: "Put the reader’s change back" }));
    expect(screen.getByText("A reader’s map, with 1 change.")).toBeTruthy();
  });
  it("works in browsers without AbortSignal.any", async () => {
    vi.stubGlobal("AbortSignal", {});
    open("/?list");
    expect(await screen.findByText("€3,580")).toBeTruthy();
    vi.unstubAllGlobals();
  });
  it("says so when a link is damaged", async () => {
    open("/?list&my=PT_958.8_14_gro");
    expect(await screen.findByText(/This link is damaged, so you see the published map/)).toBeTruthy();
    expect(screen.getByText("€1,330–1,550")).toBeTruthy();
  });
  it("offers another try when the figures don't load", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new Error("offline")).mockImplementation(ok));
    open("/?my=PT_958.8_14_gross_2025");
    const again = await screen.findByRole("button", { name: "Try again" });
    expect(screen.getByText(/The changes to this map are safe in its link/)).toBeTruthy();
    await userEvent.click(again);
    expect(await screen.findByText("A reader’s map, with 1 change.")).toBeTruthy();
  });
  it("counts the kinds of figure from the data", async () => {
    open("/how-we-check");
    expect(await screen.findByText("18 countries")).toBeTruthy();
    expect(screen.getByText("5 countries")).toBeTruthy();
    expect(screen.getByText("12 countries")).toBeTruthy();
  });
  it("handles addresses that lead nowhere", async () => {
    open("/country/UA");
    expect(await screen.findByText("Ukraine isn’t on the map yet")).toBeTruthy();
    cleanup();
    open("/nothing");
    expect(screen.getByText("This page doesn’t exist")).toBeTruthy();
  });
});
