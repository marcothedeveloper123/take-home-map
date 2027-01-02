# Hosting

The site is a folder of files and one small program that stores what readers send with the form. It runs on Cloudflare as a Worker at https://projects.bottaro.me/take-home, and went online on 1 January 2027.

- `wrangler.jsonc` describes the Worker. Its `base_path` is the only place that says which path the site lives under. `npm run build:hosted` builds the site for that path into `dist-hosted/`, and every other build stays at the root in `dist/`.
- `public/_headers` holds the headers sent with each file. Its rules start with the same path, and a test compares the two.
- `worker/` is the program. `run_worker_first` gives it `/take-home/send`, so every page and file under `/take-home` is sent without it. Cloudflare also runs it for the rest of the host, where it sends the bare address on to the map and answers 404 to everything else. The list must stay: without it, Cloudflare would also run the program for other addresses that have no file.
- Cloudflare gives every address without a file `index.html`, which then shows the right page, or says that the page doesn't exist.

The Worker has one address, `projects.bottaro.me`, as a custom domain. Cloudflare made its DNS record and certificate with the first deploy. Its `workers.dev` and preview addresses are off. No command in `package.json` and no GitHub workflow deploys, so only the owner can, by hand.

## Test it on your computer

Neither command needs a Cloudflare account.

- `npm run hosting:check` builds the site and does a dry run, which uploads nothing.
- `npm run hosting:local` serves the hosted site at http://127.0.0.1:8787/take-home/ with the real headers. Open a country, `/privacy`, `/credits` and a link with `?my=` directly, reload each, and look for errors in the console. The form works there too, with a database on your own computer. `npm run inbox -- --local` then writes what you sent to `.wrangler/feedback.csv`.

## Release (the owner only)

Release only what is merged into `main`, so that the live site always matches a commit.

1. Sign in once with `npx wrangler login`.
2. When `worker/migrations/` has a new file, apply it first, as the next section says.
3. Build and deploy in one go. The address gives shared links their picture, `public/share.png`, and a build without it leaves the picture out.

   ```bash
   SITE_ORIGIN=https://projects.bottaro.me npm run build:hosted && npx wrangler deploy
   ```

4. Open the site in a private window. It must set no cookie, load nothing from another host, and show no error in the console.
5. When the form or the Worker changed, send one message with the form, then run `npm run inbox`. The message must be in `private/feedback.csv`, and a second run must add nothing.

To go back to the version before, run `npx wrangler rollback`.

## The form's database (the owner only)

What readers send waits in a small D1 database, Cloudflare's own kind, until `npm run inbox` moves it to `private/feedback.csv`. This changes no DNS record and sends no email.

1. Create the database in the EU. The place can't be changed afterwards. If Wrangler offers to add it to `wrangler.jsonc`, answer no, because it is there already and its id stays out of the repository.

   ```bash
   npx wrangler d1 create take-home-map --jurisdiction=eu
   ```

2. Add its one table, which `worker/migrations/` describes.

   ```bash
   npx wrangler d1 migrations apply take-home-map --remote
   ```

3. Check that it is empty and answers. This must say "0 new messages".

   ```bash
   npm run inbox
   ```

The deploy finds the database by its name, and stops if a database with that name is outside the EU.

The Workers Free plan covers it: 500 MB in one database and 100,000 written rows a day. Beyond that the form says that the message wasn't sent, and nothing is charged. Our limit of 30 messages a minute stays below it.

**Cloudflare can restore a removed row** for 7 days on the free plan and 30 days on the paid one. This can't be turned off. The privacy page says "up to 30 days".

To stop the form at once, run `npm run inbox` and then the command below. The form then says that the message wasn't sent and gives our address. The same command with the two names swapped opens it again.

```bash
npx wrangler d1 execute take-home-map --remote --command "ALTER TABLE letters RENAME TO closed"
```

Cloudflare's own pages on this: [the EU and other places](https://developers.cloudflare.com/d1/configuration/data-location/), [limits](https://developers.cloudflare.com/d1/platform/limits/), [prices](https://developers.cloudflare.com/d1/platform/pricing/) and [restoring](https://developers.cloudflare.com/d1/reference/time-travel/). They were read on 1 January 2027.

## Settings that must stay as they are

The domain serves other sites, so change nothing that applies to all of it.

- **Bot Fight Mode stays off.** It covers the whole domain and can't be limited to one address. It sets the cookie `__cf_bm`, and the privacy page says that we set none.
- **Web Analytics stays off.** It would make the privacy page wrong. Cloudflare adds its script to every page of this domain by itself, as the first release showed. `no-transform` in `public/_headers` stops that here, and the policy in the same file blocks the script in any case.
- **Always Use HTTPS stays on.** It is under SSL/TLS, Edge Certificates in Cloudflare's dashboard, and covers the whole domain. Without it the site also answers at `http://`, and a message sent from there isn't encrypted on its way.
- **Logs stay off** in `wrangler.jsonc`, because the privacy page says that we keep none.

## More projects on the same host

Each project is its own Worker with its own `base_path`, such as `/NAME`. This Worker holds the host as a custom domain, so another project adds no DNS record. It takes two routes, `projects.bottaro.me/NAME` and `projects.bottaro.me/NAME/*`, and Cloudflare runs a route before a custom domain. The projects share the browser's storage, so each names its keys after itself, as `src/state/madeHere.ts` does.

Until there is a page that lists the projects, `worker/index.ts` forwards https://projects.bottaro.me itself to the map with a 302. A browser remembers a 301, which would get in the way of a later list.
