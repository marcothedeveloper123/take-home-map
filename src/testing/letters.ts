import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, vi } from "vitest";
import { ok } from "./browser.tsx";

/** The one field of the form that must be filled in, and its button. */
export const link = () => screen.findByLabelText<HTMLInputElement>("Link to the official source");
export const press = () => userEvent.click(screen.getByRole("button", { name: "Send" }));

/** Answers the form with these, one for each try, and the figures as usual. */
export function answers(...list: (number | Error | DOMException)[]) {
  const letters: Record<string, string>[] = [];
  vi.stubGlobal("fetch", vi.fn(async (to: string, how?: RequestInit) => {
    if (how?.method !== "POST") return ok();
    expect(to).toBe("/send");
    letters.push(JSON.parse(String(how.body)));
    const next = list.shift()!;
    if (typeof next !== "number") throw next;
    return new Response(next === 200 ? "<!doctype html>" : null, { status: next });
  }));
  return letters;
}
