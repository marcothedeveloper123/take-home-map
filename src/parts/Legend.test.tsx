// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Legend } from "./Legend.tsx";

afterEach(cleanup);
const words = () => [...document.querySelectorAll(".key-large > span:not(.invisible)")].map((s) => s.textContent).join();

it("explains the small figures only while some are on the map, and keeps their room", () => {
  const { rerender } = render(<Legend small />);
  expect(words()).toBe("Large: euros a month at EU-average prices.");
  expect(screen.getByText("Small:").parentElement!.className).toBe("key-small");
  rerender(<Legend small={false} />);
  expect(words()).toBe("Euros a month at EU-average prices.");
  expect(screen.getByText("Small:").parentElement!.className).toBe("key-small invisible");
});
