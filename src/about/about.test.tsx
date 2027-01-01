// @vitest-environment jsdom
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { address, freshTab, ok, open } from "../testing/browser.tsx";
import { CREDITS } from "./credits.ts";
import { ADDRESS } from "../lib/contact.ts";
import { RESPONSIBLE } from "./PrivacyPage.tsx";

freshTab();

const text = () => document.body.textContent!;

describe("the credits", () => {
  it("names every office with its credit and a link to its source", async () => {
    open("/credits");
    const source = await screen.findByRole("link", { name: /^Source of Portugal: Madeira statistics office/ });
    expect(source.getAttribute("href")).toContain("estatistica.madeira.gov.pt");
    for (const o of [...CREDITS.offices, ...CREDITS.unconfirmed]) expect(screen.getByRole("heading", { level: 3, name: new RegExp(`^${o.name}`) })).toBeTruthy();
    expect(text()).toContain("Prepared by the author using data extracted from the INE website: www.ine.es");
    expect(text()).toContain("Eurostat isn’t responsible for our changes, and neither is CYSTAT");
    expect(text()).toContain("This is our reading of an English translation.");
    expect(screen.getAllByRole("link", { name: /^CC BY 4.0/ })[0]!.getAttribute("href")).toBe("https://creativecommons.org/licenses/by/4.0/");
  });
  it("shows its words while the links load, and offers another try when they don't", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new Error("offline")).mockImplementation(ok));
    open("/credits");
    expect(text()).toContain("STATISTIK AUSTRIA");
    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("link", { name: /^Source of Portugal/ })).toBeTruthy();
  });
});

describe("the privacy page", () => {
  it("is the only page that names who runs the site", async () => {
    open("/privacy");
    expect(text()).toContain(`${RESPONSIBLE} runs this site`);
    expect(document.title).toBe("Privacy · What a month’s pay buys in Europe");
    for (const page of ["/", "/?list", "/?pick=PT", "/country/PT", "/country/PT?change", "/country/PT/send", "/how-we-check", "/credits", "/nothing"]) {
      cleanup();
      open(page);
      await screen.findAllByRole("link");
      for (const own of [...RESPONSIBLE.split(" "), ADDRESS]) expect(text().toLowerCase(), page).not.toContain(own.toLowerCase());
    }
  });
});

describe("what the privacy page says about the form", () => {
  it("tells where a message is kept, and that changing a figure alone saves nothing", () => {
    open("/privacy");
    expect(text()).toContain("in a database in the EU until we move it to a file on our own computer");
    expect(text()).toContain("We delete your name and email address once we have answered you or decided");
    expect(text()).toContain("We don’t save it, and it reaches us only if you send it");
    expect(text()).not.toMatch(/iCloud|as one email/);
  });
});

describe("the links at the foot", () => {
  it("are on every page and in the list, keep the reader's changes, and are not on the opening map", async () => {
    for (const page of ["/?list", "/country/PT", "/how-we-check", "/credits", "/privacy"]) {
      open(`${page}${page.includes("?") ? "&" : "?"}my=PT_958.8_14_gross_2025`);
      const foot = within(screen.getByRole("navigation", { name: "About this site" }));
      expect(foot.getByRole("link", { name: "Credits" }).getAttribute("href"), page).toBe("/credits?my=PT_958.8_14_gross_2025");
      await userEvent.click(foot.getByRole("link", { name: "Privacy" }));
      expect(address()).toBe("/privacy?my=PT_958.8_14_gross_2025");
      cleanup();
    }
    open("/");
    expect(screen.queryByRole("navigation", { name: "About this site" })).toBeNull();
  });
});
