import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENDPOINT } from "../src/send/endpoint.ts";

const read = (file: string) => readFileSync(file, "utf8");
const config = JSON.parse(read("wrangler.jsonc").replaceAll(/^\s*\/\/.*$/gm, ""));
const rules = [...read("public/_headers").matchAll(/^(\S+)\n((?: {2}.+\n?)+)/gm)].map((m) => ({ path: m[1]!, lines: m[2]! })).filter((r) => r.path !== "#");

describe("the hosting setup", () => {
  it("has one address, and names no account", () => {
    expect(config).toMatchObject({ workers_dev: false, preview_urls: false, routes: [{ pattern: "projects.bottaro.me", custom_domain: true }] });
    expect(config.routes).toHaveLength(1);
    for (const key of ["route", "account_id", "zone_id", "env", "vars"]) expect(config, key).not.toHaveProperty(key);
  });
  it("runs our code for the form's address alone, with one database in the EU and no other service", () => {
    expect(config.assets.run_worker_first).toEqual([`${config.assets.base_path}${ENDPOINT}`]);
    expect(config.d1_databases).toEqual([{ binding: "LETTERS", database_name: "take-home-map", jurisdiction: "eu", migrations_dir: "worker/migrations" }]);
    for (const key of ["send_email", "kv_namespaces", "r2_buckets", "durable_objects", "queues", "analytics_engine_datasets", "tail_consumers", "services"]) expect(config, key).not.toHaveProperty(key);
  });
  it("collects nothing, as the privacy page says", () => {
    expect(config).toMatchObject({ send_metrics: false, logpush: false, observability: { enabled: false, logs: { enabled: false }, traces: { enabled: false } } });
  });
  it("sends its headers for the path the site lives under", () => {
    expect(config.assets.base_path).toMatch(/^\/[a-z-]+$/);
    expect(rules.map((r) => r.path)).toEqual(["/*", "/areas.json", "/assets/*"].map((path) => config.assets.base_path + path));
  });
  it("lets a page load this site's own files and nothing else", () => {
    const policy = /Content-Security-Policy: (.+)/.exec(rules[0]!.lines)![1]!.split("; ");
    expect(policy).toContain("default-src 'none'");
    expect(policy.filter((p) => !/^[a-z-]+ '(self|none)'$/.test(p))).toEqual([]);
  });
  it("lets the host add no script to a page", () => {
    expect(rules[0]!.lines).toContain("no-transform");
  });
  it("has the picture that a shared link shows", () => {
    const png = readFileSync("public/share.png");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    for (const [, size] of read("vite.config.ts").matchAll(/og\("image:(?:width|height)", "(\d+)"/g)) expect([1200, 630]).toContain(Number(size));
  });
  it("lets no wrong answer stay in a browser for more than an hour", () => {
    expect(read("public/_headers").match(/max-age=\d+/g)).toEqual(["max-age=0", "max-age=0", "max-age=3600"]);
    expect(rules.some((r) => r.lines.includes("immutable"))).toBe(false);
  });
  it("has one exact version of Wrangler, and no command that deploys", () => {
    const { scripts, devDependencies } = JSON.parse(read("package.json"));
    expect(devDependencies.wrangler).toMatch(/^\d+\.\d+\.\d+$/);
    expect(Object.values<string>(scripts).filter((s) => /wrangler (deploy|versions|publish)/.test(s) && !s.endsWith("--dry-run"))).toEqual([]);
    for (const f of readdirSync(".github/workflows")) expect(read(`.github/workflows/${f}`), f).not.toMatch(/wrangler|cloudflare/i);
  });
});
