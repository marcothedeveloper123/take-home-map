import { outward } from "../state/base.ts";
import { ENDPOINT } from "./endpoint.ts";
import type { Letter } from "./letter.ts";

/** How a try ended. "unsure" means that no answer came, so the letter may have arrived. */
export type Outcome = "sent" | "offline" | "busy" | "unsure" | "failed";

/** Sends one letter. Only the server's own "204" counts as sent, because a host without the Worker may answer with a page. */
export async function post(letter: Letter): Promise<Outcome> {
  if (!navigator.onLine) return "offline";
  try {
    const res = await fetch(outward(ENDPOINT), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(letter),
      credentials: "omit",
      // The server asks which site a letter comes from. This names the site, and not the page or its figures.
      referrerPolicy: "strict-origin",
      signal: AbortSignal.timeout(20_000),
    });
    if (res.status === 204) return "sent";
    return res.status === 429 ? "busy" : "failed";
  } catch (e) {
    return (e as Error).name === "TimeoutError" ? "unsure" : "failed";
  }
}
