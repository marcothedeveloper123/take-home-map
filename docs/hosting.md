# Hosting

The site is a folder of files and one small program that stores what readers send with the form. It is set up to run on Cloudflare as a Worker at https://projects.bottaro.me/take-home. It isn't online yet.

- `wrangler.jsonc` describes the Worker. Its `base_path` is the only place that says which path the site lives under. `npm run build:hosted` builds the site for that path into `dist-hosted/`, and every other build stays at the root in `dist/`.
- `public/_headers` holds the headers sent with each file. Its rules start with the same path, and a test compares the two.
- `worker/` is the program. `run_worker_first` gives it the address `/take-home/send` and no other, so every page and file is sent without it. The list must stay: without it, Cloudflare would also run the program for other addresses that have no file.
- Cloudflare gives every address without a file `index.html`, which then shows the right page, or says that the page doesn't exist.

Nothing in this repository can put the site online by itself. The Worker has no route, and its `workers.dev` and preview addresses are off. A deploy by mistake would store the files in the owner's account, where no address reaches them.

## Test it on your computer

Neither command needs a Cloudflare account.

- `npm run hosting:check` builds the site and does a dry run, which uploads nothing. Until there is a route, it warns that the base path "is not reachable", and that is intended.
- `npm run hosting:local` serves the hosted site at http://127.0.0.1:8787/take-home/ with the real headers. Open a country, `/privacy`, `/credits` and a link with `?my=` directly, reload each, and look for errors in the console. The form works there too, with a database on your own computer. `npm run inbox -- --local` then writes what you sent to `.wrangler/feedback.csv`.

## First release (the owner only)

1. Make the repository public, because the credits link to its licence files. Set the date in `src/about/PrivacyPage.tsx` to today, and remove the `noindex` line from `index.html`.
2. In the domain's DNS settings, add one record: type `AAAA`, name `projects`, address `100::`, proxied. That address is a placeholder that Cloudflare documents for sites without a server of their own.
3. Add these lines to `wrangler.jsonc`, and change the test in `scripts/hosting.test.ts` that forbids them:

   ```jsonc
   "routes": ["projects.bottaro.me/take-home", "projects.bottaro.me/take-home/*"],
   ```

   One pattern, `take-home*`, would also catch the address of any project whose name starts the same way.
4. Run `SITE_ORIGIN=https://projects.bottaro.me npm run hosting:check`. The warning about the base path is now gone. The address gives shared links their picture, `public/share.png`, and a build without it leaves the picture out.
5. Run `npx wrangler login`, and set up the form's database as the next section says. The deploy needs it.
6. Run `npx wrangler deploy`.
7. Open the site in a private window. It must set no cookie, load nothing from another host, and show no error in the console.
8. Send one message with the form, then run `npm run inbox`. The message must be in `private/feedback.csv`, and a second run must add nothing.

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
- **Web Analytics stays off.** It would make the privacy page wrong. Cloudflare can add its script to a page by itself, so check after the first release. The policy in `public/_headers` blocks that script in any case.
- **Logs stay off** in `wrangler.jsonc`, because the privacy page says that we keep none.

## More projects on the same host

Each project is its own Worker with its own `base_path`, such as `/NAME`, and two routes like those above. They share the one DNS record. They also share the browser's storage, so each names its keys after itself, as `src/state/madeHere.ts` does.

Until there is a page that lists the projects, https://projects.bottaro.me itself can forward to the map. Add a redirect rule with the expression `http.host eq "projects.bottaro.me" and http.request.uri.path eq "/"`, the target `https://projects.bottaro.me/take-home/` and the status 302. A browser remembers a 301, which would get in the way of a later list.
