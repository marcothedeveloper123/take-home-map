import file from "../public/areas.json" with { type: "json" };
import type { AreaFile } from "../src/lib/types.ts";
import { checkLetter } from "../src/send/letter.ts";
import { ENDPOINT } from "../src/send/endpoint.ts";
import { readBody } from "./body.ts";
import { toRow } from "./row.ts";
import { type Database, store } from "./store.ts";

interface Limit {
  limit: (by: { key: string }) => Promise<{ success: boolean }>;
}

export interface Env {
  LETTERS: Database;
  PER_READER: Limit;
  EVERYONE: Limit;
}

const { areas } = file as unknown as AreaFile;

/** Where the site lives, as in wrangler.jsonc. */
export const HOME = "/take-home";

const answer = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers } });

/** An address counts for a minute, in Cloudflare's memory and nowhere else. The second limit protects the database from many addresses at once. */
async function tooMany(request: Request, env: Env): Promise<boolean> {
  const reader = await env.PER_READER.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
  return !reader.success || !(await env.EVERYONE.limit({ key: "all" })).success;
}

async function receive(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  // The address alone, until a page lists the projects. A 302, because a browser would remember a 301.
  if (url.pathname === "/") return answer(302, { Location: `${HOME}/` });
  if (url.pathname !== HOME + ENDPOINT) return answer(404);
  if (request.method !== "POST") return answer(405, { Allow: "POST" });
  if (request.headers.get("Origin") !== url.origin) return answer(403);
  if (await tooMany(request, env)) return answer(429, { "Retry-After": "60" });
  const checked = checkLetter(await readBody(request), areas);
  if ("problems" in checked) return answer(400);
  await store(env.LETTERS, toRow(checked, url.origin + HOME));
  return answer(204);
}

/**
 * The only code of ours that runs on the server. It adds what the form sends to a database that only we can
 * read. It writes nothing to a log, never opens a link in the text and has no address that gives a letter back. It also leads from the bare host to the map. Cloudflare sends the site's files without it.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await receive(request, env);
    } catch {
      // The reader sees that it failed and still has everything they typed. The reason is not written down, because it could hold their words.
      return answer(502);
    }
  },
};
