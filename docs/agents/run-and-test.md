# Run, test and rebuild

Run `npm install` once after cloning. The tests need a Git clone, because one of them searches the tracked files.

- `npm test` runs every test. It needs nothing from `private/`.
- `npm run site` builds the site and serves it at http://localhost:4180 and on the home network at port 4180. Use this for the phone.
- `npm run dev` serves the site at http://localhost:5180 and reloads as you edit. It answers on your own computer only and refuses `private/`, because a development server can hand out any file in the folder. Never open it to the network.
- `npm run hosting:local` serves the site as Cloudflare would, under its path and with its headers. [Hosting](../hosting.md) says more.
- `npm run data` rebuilds `public/areas.json`, `docs/sources.md` and `docs/credits.md` from the files in `data/`. Run it after every change there. It stops at the first area it can't follow to a source.
- `npm run data:growth` downloads Eurostat's pay growth again. Run `npm run data` after it.
- `npm run data:prices` downloads Eurostat's price levels again. Run `npm run data` after it.

Browsers give a page the modern clipboard only on localhost or https. Test "Copy a link" on the network address as well, because the phone uses the fallback.
- `scripts/private.test.ts` fails when a staged file holds a path to somebody's home folder, a computer's name or address on a home network, an email address, the owner's first name, or a reader's name or comment. The names are checked only where `private/` exists.

The tests run without layout, so they can't see one element covering another. After moving large lettering, click the links near it in a real browser.
