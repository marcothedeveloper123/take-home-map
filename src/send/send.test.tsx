// @vitest-environment jsdom
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { address, freshTab, ok, open } from "../testing/browser.tsx";
import { answers, how, press } from "../testing/letters.ts";

freshTab();
afterEach(() => vi.restoreAllMocks());

const PAGE = "/country/PT/send?my=PT_958.8_14_gross_2025";

describe("the way to the form", () => {
  it("is beside the reader's own version", async () => {
    open("/country/PT?change");
    await userEvent.type(await screen.findByLabelText(/The median you know/), "958.80");
    await userEvent.click(screen.getByRole("link", { name: "Send it to us" }));
    expect(address()).toBe(PAGE);
    expect(await screen.findByText("€958.80 a month before tax, paid 14 times a year, for 2025")).toBeTruthy();
  });
  it("is beside a version that came with a link as well, because its maker may have closed the tab", async () => {
    open("/country/PT?my=PT_958.8_14_gross_2025");
    await screen.findByText(/This is a reader’s version/);
    expect(screen.getByRole("link", { name: "Send it to us" }).getAttribute("href")).toBe(PAGE);
    expect(screen.queryByText("Does this look wrong?")).toBeNull();
  });
  it.each(["/", "/?pick=PT", "/?list", "/?my=PT_958.8_14_gross_2025"])("is not on the map at %s", async (page) => {
    open(page);
    await screen.findAllByRole("link");
    expect(document.querySelector('a[href^="/country/PT/send"]')).toBeNull();
  });
});

describe("the form", () => {
  it("sends what was typed, and says so", async () => {
    const letters = answers(204);
    open(PAGE);
    await userEvent.type(await how(), "Table 3 of www.ine.pt");
    await userEvent.type(screen.getByLabelText("Email (optional)"), "ana@example.org");
    expect(address() + JSON.stringify({ ...sessionStorage, ...localStorage })).not.toMatch(/ine\.pt|Table|ana/);
    await press();
    const title = await screen.findByRole("heading", { level: 1, name: "Sent" });
    expect(document.activeElement).toBe(title);
    expect(letters).toEqual([{ code: "PT", figure: "PT_958.8_14_gross_2025", how: "Table 3 of www.ine.pt", name: "", email: "ana@example.org", subject: "" }]);
    expect(address()).toBe(PAGE);
  });
  it.each([[PAGE, "How do you know?", "Say how you know."], ["/country/PT/send", "What looks wrong, and how do you know?", "Say what looks wrong."]])("asks at %s: %s", async (page, question, missing) => {
    open(page);
    await screen.findByLabelText(question);
    await press();
    expect(screen.getByText(`${missing} A few words will do.`)).toBeTruthy();
  });
  it("needs a few words, and takes the reader to it", async () => {
    const letters = answers();
    open("/country/PT/send");
    const field = await how();
    expect(screen.queryByText("Figure")).toBeNull();
    await press();
    expect(document.activeElement).toBe(field);
    expect(screen.getByText(/Say what looks wrong/).id).toBe(field.getAttribute("aria-describedby")!.split(" ")[1]);
    await userEvent.type(field, "I do payroll");
    expect(screen.queryByText(/Say what looks wrong/)).toBeNull();
    expect(letters).toEqual([]);
  });
  it("sends once, however often the button is pressed", async () => {
    let finish = (_: Response) => {};
    const tries = vi.fn(() => new Promise<Response>((done) => { finish = done; }));
    vi.stubGlobal("fetch", (_: string, how?: RequestInit) => (how?.method === "POST" ? tries() : ok()));
    open(PAGE);
    await userEvent.type(await how(), "My union says so");
    await press();
    await userEvent.click(await screen.findByRole("button", { name: "Sending…" }));
    expect(tries).toHaveBeenCalledTimes(1);
    finish(new Response(null, { status: 204 }));
    expect(await screen.findByRole("heading", { name: "Sent" })).toBeTruthy();
  });
  it("still has what was typed after a look at the country's page", async () => {
    open(PAGE);
    await userEvent.type(await how(), "My union says so");
    await userEvent.click(screen.getByRole("link", { name: "Back to Portugal" }));
    await userEvent.click(await screen.findByRole("link", { name: "Send it to us" }));
    expect((await how()).value).toBe("My union says so");
  });
  it("says when a country isn't on the map, and when the figures don't load", async () => {
    open("/country/XX/send");
    expect(await screen.findByRole("link", { name: "See all countries" })).toBeTruthy();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new Error("offline")).mockImplementation(ok));
    open("/country/PT/send");
    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await how()).toBeTruthy();
  });
});
