import { spawnSync } from "node:child_process";
import type { Row } from "../../worker/row.ts";
import type { Waiting } from "./move.ts";

/** As named in wrangler.jsonc. */
const NAME = "take-home-map";
/** Letters in one go. Whatever is left comes with the next. */
export const MOST = 500;
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function ask(where: string[], sql: string): unknown[] {
  const run = spawnSync("npx", ["wrangler", "d1", "execute", NAME, ...where, "--json", "--command", sql], {
    encoding: "utf8",
    maxBuffer: 100_000_000,
    stdio: ["ignore", "pipe", "pipe"],
    // Wrangler keeps log files of its own, and readers' words must not end up in them.
    env: { ...process.env, WRANGLER_WRITE_LOGS: "false", WRANGLER_SEND_METRICS: "false" },
  });
  if (run.status !== 0) throw new Error(`The database didn't answer.\n${run.stdout}${run.stderr}`.trim());
  const [answer] = JSON.parse(run.stdout) as { results: unknown[] }[];
  return answer?.results ?? [];
}

/** The real database with "--remote", or the one that `npm run hosting:local` fills with "--local". */
export const database = (...where: string[]): Waiting => ({
  read: () => ask(where, `SELECT * FROM letters ORDER BY received, id LIMIT ${MOST}`) as Row[],
  remove: (ids) => {
    // The command is built from text, so only our own kind of ID may enter it.
    if (!ids.every((id) => ID.test(id))) throw new Error("A letter has an unexpected ID. It stays in the database.");
    ask(where, `DELETE FROM letters WHERE id IN (${ids.map((id) => `'${id}'`).join(", ")})`);
  },
});
