// Moves what readers sent from the database to private/feedback.csv. See docs/agents/run-and-test.md.
// It prints counts only. What readers write stays in the file.
import { parseArgs } from "node:util";
import { database, MOST } from "./inbox/database.ts";
import { moveLetters } from "./inbox/move.ts";

const { values: options } = parseArgs({ options: { local: { type: "boolean", default: false }, file: { type: "string" } } });
const { local, file = local ? ".wrangler/feedback.csv" : "private/feedback.csv" } = options;
const waiting = database(local ? "--local" : "--remote");

try {
  let added = 0;
  let different = 0;
  for (let more = true; more; ) {
    const round = moveLetters(waiting, file);
    added += round.added;
    different = round.different;
    more = round.removed === MOST;
  }
  console.log(`${added} new ${added === 1 ? "message" : "messages"} in ${file}.`);
  if (different) console.log(`${different} stayed in the database as well, because ${file} holds them in other words. Compare them before you remove either.`);
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
}
