// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { freshTab, open } from "../testing/browser.tsx";

freshTab();

describe("a reader's own figure", () => {
  it.each([["amount", /The median you know/], ["payments", "Payments a year"], ["rise", "Year"], ["total", /The median you know/]])("starts at the right field from %s", async (key, label) => {
    open(`/country/PT?change=${key}`);
    const field = await screen.findByLabelText(label);
    await waitFor(() => expect(document.activeElement).toBe(field));
  });
});
