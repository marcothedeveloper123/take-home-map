import file from "../public/areas.json" with { type: "json" };
import type { AreaFile } from "../src/lib/types.ts";
import { checkLetter } from "../src/send/letter.ts";
import { ENDPOINT } from "../src/send/endpoint.ts";
import { readBody } from "./body.ts";
import { type Email, write } from "./email.ts";

interface Limit {
  limit: (by: { key: string }) => Promise<{ success: boolean }>;
}

export interface Env {
  EMAIL: { send: (email: Email) => Promise<unknown> };
  PER_READER: Limit;
  EVERYONE: Limit;
}

const { areas } = file as unknown as AreaFile;

const answer = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers } });

/** An address counts for a minute, in Cloudflare's memory and nowhere else. The second limit protects the mailbox from many addresses at once. */
async function tooMany(request: Request, env: Env): Promise<boolean> {
  const reader = await env.PER_READER.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
  return !reader.success || !(await env.EVERYONE.limit({ key: "all" })).success;
}

async function receive(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (!url.pathname.endsWith(ENDPOINT)) return answer(404);
  if (request.method !== "POST") return answer(405, { Allow: "POST" });
  if (request.headers.get("Origin") !== url.origin) return answer(403);
  if (await tooMany(request, env)) return answer(429, { "Retry-After": "60" });
  const checked = checkLetter(await readBody(request), areas);
  if ("problems" in checked) return answer(400);
  await env.EMAIL.send(write(checked, url.origin + url.pathname.slice(0, -ENDPOINT.length)));
  return answer(204);
}

/**
 * The only code of ours that runs on the server. It turns what the form sends into one email. It keeps nothing, writes
 * nothing to a log and never opens the reader's link. Every other address is a file, which Cloudflare sends without it.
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
