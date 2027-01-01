// @vitest-environment jsdom
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { address, freshTab, open } from "../testing/browser.tsx";

freshTab();

describe("the landing screen", () => {
  it("is the map alone, with what is needed to read it", async () => {
    open("/");
    await screen.findByText("Estimate from 2022 data");
    expect(screen.getByText("Typical pay after tax, adjusted for local prices")).toBeTruthy();
    expect(screen.getByText("Official sources disagree")).toBeTruthy();
    expect(screen.getByText("For a single full-time worker without children, 2025")).toBeTruthy();
    expect(screen.getByText(/^Euros a month at EU-average prices\.$/), "no small figure is on the screen").toBeTruthy();
    expect(screen.getByText("Small:").parentElement!.className).toContain("invisible");
    expect(screen.queryByRole("list", { name: /countries/i })).toBeNull();
    expect(screen.queryByText("Switzerland")).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(document.body.textContent).not.toMatch(/change|wrong|better|disagree with/i);
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual(["Skip to the main part", "All countries"]);
  });
  it("keeps the list, search and How we check behind All countries, and gives the keyboard back", async () => {
    open("/");
    await userEvent.click(await screen.findByRole("link", { name: "All countries" }));
    expect(document.activeElement?.textContent).toBe("All countries");
    const list = (await screen.findByText("€3,580")).closest("ol")!;
    expect(within(list).getAllByRole("link")).toHaveLength(35);
    expect(screen.getByRole("link", { name: "How we check" })).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    expect(address()).toBe("/");
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "All countries" }));
  });
});

describe("finding a country", () => {
  it("is found by typing, and closing it goes back to the list", async () => {
    open("/?list");
    await screen.findByText("Switzerland");
    await userEvent.type(screen.getByLabelText("Find a country"), "malt{Enter}");
    expect(await screen.findByRole("heading", { name: "Malta" })).toBeTruthy();
    expect(screen.getByText(/14th of 35/)).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    expect(address()).toBe("/?list");
  });
  it("says when a country isn't on the map yet", async () => {
    open("/?list");
    await userEvent.type(await screen.findByLabelText("Find a country"), "Ukraine");
    expect(screen.getByText("Ukraine isn’t on the map yet")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Switzerland")).toBeTruthy();
  });
});
