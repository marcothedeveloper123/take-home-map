import type { Row } from "./row.ts";

/** The part of Cloudflare's database that we use. */
export interface Database {
  prepare: (sql: string) => { bind: (...values: string[]) => { run: () => Promise<unknown> } };
}

/** Adds one letter. Its words travel apart from the command, so that none of them can act as one. */
export async function store(db: Database, row: Row): Promise<void> {
  const columns = Object.keys(row);
  await db.prepare(`INSERT INTO letters (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`).bind(...Object.values(row)).run();
}
