// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { address, freshTab, open } from "../testing/browser.tsx";
import { fixedAreas } from "../testing/figures.ts";

freshTab();

describe("details first, then another figure", () => {
  const offers = /change|better figure|wrong|your/i;
  it("names a picked country's figure, rank and sources, and says nothing of changing it", async () => {
    open("/?pick=PT");
    const panel = (await screen.findByRole("heading", { name: "Portugal" })).closest("section")!;
    expect(within(panel).getByText(/27th of 35/)).toBeTruthy();
    expect(within(panel).getByRole("link", { name: /Eurostat Structure of Earnings Survey/ })).toBeTruthy();
    expect(within(panel).getByRole("link", { name: "See the full payslip" })).toBeTruthy();
    expect(panel.textContent).not.toMatch(offers);
  });
  it("asks whether a figure looks wrong only where it explains one, and starts at the step that is open", async () => {
    open("/country/PT");
    const tax = await screen.findByRole("button", { name: "21.5%, Employer records" });
    const better = () => screen.queryAllByText("Does this look wrong?");
    await waitFor(() => expect(document.body.style.background, "Safari’s bars take the page’s colour").not.toBe(""));
    expect(better().map((l) => l.closest(".part")?.querySelector("h2")?.id)).toEqual(["working"]);
    expect(better()[0]!.getAttribute("href")).toBe("/country/PT?change=amount");
    await userEvent.click(tax);
    expect(tax.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/21.5% goes to tax and contributions, for a single person/)).toBeTruthy();
    expect(better()).toHaveLength(1);
    expect(better()[0]!.closest(".step")).toBeTruthy();
    expect(better()[0]!.className).toMatch(/^link /);
    await userEvent.click(tax);
    expect(better().map((l) => l.closest(".step"))).toEqual([null]);
    await userEvent.click(tax);
    await userEvent.click(better()[0]!);
    expect(address()).toBe("/country/PT?change=tax");
    expect(document.activeElement).toBe(screen.getByLabelText("Before or after tax"));
    expect(document.querySelector("[data-own]")).toBeNull();
    expect(better()).toHaveLength(0);
  });
  it("starts at the amount from the link under the sum", async () => {
    open("/country/PT");
    await userEvent.click(await screen.findByRole("link", { name: "Does this look wrong?" }));
    expect(document.activeElement).toBe(screen.getByLabelText(/The median you know/));
    expect(screen.queryByText("Does this look wrong?")).toBeNull();
    expect(screen.getByRole("link", { name: "Tell us what looks wrong" }).getAttribute("href")).toBe("/country/PT/send");
    await userEvent.type(screen.getByLabelText(/The median you know/), "958.80");
    expect(screen.queryByText("Tell us what looks wrong"), "a figure goes to us with “Send it to us”").toBeNull();
  });
  it("explains every step of every country", async () => {
    for (const { code } of fixedAreas) {
      open(`/country/${code}`);
      const check = (await screen.findAllByRole("button", { expanded: false })).find((b) => /^Show the steps/.test(b.textContent!));
      if (check) await userEvent.click(check);
      for (const b of screen.getAllByRole("button", { expanded: false })) {
        await userEvent.click(b);
        expect(document.querySelector(".step")!.textContent, `${code} ${b.getAttribute("aria-label")}`).not.toMatch(/undefined|NaN/);
      }
      cleanup();
    }
  }, 60_000);
});
