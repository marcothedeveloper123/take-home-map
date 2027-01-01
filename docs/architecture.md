# How the site is put together

The site is a set of static files, with one small program on the server that stores what readers send with the form. Readers have no account. The site loads one file of figures, draws the map from outlines that are part of the page, and keeps a reader's changes in the page's address.

## From a published number to the map

1. `data/` holds the published medians, the words about each country, pay growth and price levels. People edit these files. [data.md](data.md) explains them.
2. `npm run data` runs `scripts/build-areas.ts`. It reads the table (`scripts/areas/table.ts`), joins it with the words (`assemble.ts`), stops at anything that can't be followed to a source (`validate.ts`), and writes `public/areas.json` and `docs/sources.md`.
3. The browser loads `public/areas.json` once, in `src/state/figures.ts`. The shape of that file is in `src/lib/types.ts`.
4. `src/lib/pay.ts` turns each source into pay after tax a month, and then into what that buys at EU-average prices. It also decides whether a country has one clear figure, two that disagree, or an estimate. `src/lib/rank.ts` puts the countries in order.
5. `src/lib/format.ts` rounds a figure for the screen, and `src/lib/colour.ts` gives it a colour. Everything before this step uses unrounded numbers.

A reader's own figure enters at step 4. `src/lib/share.ts` writes it into the address and reads it back, and it then goes through the same calculation as a published one.

## From the form to our file

1. A reader opens the form at `/country/CODE/send`, from a version of a figure with "Send it to us", or without a figure from "Tell us what looks wrong". The map itself never mentions it. `src/send/` holds the form. What they type stays in the page's memory (`kept.ts`), never in the address or on their device.
2. `src/send/letter.ts` checks what they typed. `post.ts` sends it to one address, `/send` under the path the site lives under.
3. `worker/index.ts` answers that address. It accepts only our own site, limits how often anyone can send, and runs the same check again, because anyone can send it anything.
4. `worker/row.ts` adds our own figure at that moment and a link to the map, and `store.ts` adds the row to a small database at Cloudflare. The Worker logs nothing, never opens a link in the text, and has no address that gives a row back.
5. `npm run inbox` moves the rows to `private/feedback.csv` on our own computer. `scripts/inbox/move.ts` takes a row out of the database only after reading it back from the file.

Only the answer 204 counts as sent. On a host without the Worker, such as `npm run site`, the form therefore says that the message wasn't sent and gives our email address.

## The folders in `src/`

| Folder | What it holds |
|---|---|
| `lib/` | Calculation, rounding, colours, search and the words for a figure. Nothing here draws anything |
| `state/` | What the whole site shares: the figures, the address, and the reader's changes (`useSite` in `site.tsx`) |
| `front/` | The first screen: title, key, and the panels that open over the map |
| `map/` | The map: its outlines, zooming, and where each figure fits |
| `country/` | A country's payslip, its explanations and the form for a reader's own figure |
| `send/` | The form with which a reader says that a figure looks wrong. The Worker uses its check too |
| `how/` | The page "How we check" |
| `parts/` | Small pieces that several screens use, such as links and the key |
| `testing/` | What tests share, with a copy of the figures that never changes |

`App.tsx` picks the screen for an address. Tests lie beside the code they test.

`map/` draws in layers. `Ground.tsx` is the land, and it is drawn again only when the map rests, because drawing it is slow. `Labels.tsx` puts the figures over it. `tag.ts` finds a free place for the tag of the country that stands out at first. `usePointer.ts` collects what fingers and the mouse do. `ZoomMap.tsx` joins these parts.

## Where to change what

| To change | Look in |
|---|---|
| A figure, its year, tax or link | `data/medians.csv`, then run `npm run data` |
| The path the site lives under, and what the host sends with it | `wrangler.jsonc` and `public/_headers`. See [hosting](hosting.md) |
| Who is credited, and how | `data/credits.json`, then run `npm run data`. It writes `docs/credits.md`, and the page at `/credits` reads the same file |
| What the site says about readers' data | `src/about/PrivacyPage.tsx`. Change its date too |
| The words about a country, or a second source | `data/countries/CODE.json`, then run `npm run data` |
| The limit above which two sources disagree | `DISAGREE_ABOVE` in `src/lib/pay.ts` |
| The steps of the calculation | `takeHome` in `src/lib/pay.ts`, and `docs/method.md` with it |
| How many bars a country has, and the words about its second source | `src/country/compare.ts` |
| The sentence that explains a payslip | `src/country/slip.ts` |
| The step for prices, and the sentence under the figure | `src/country/prices.ts` |
| The sentence above "All countries" | `src/lib/spread.ts` |
| What opens when a step is tapped | `src/country/explain.ts` |
| The colours of pay | `src/lib/colour.ts`. `src/lib/tone.ts` picks readable text for each |
| What the form asks, and what it accepts | `src/send/SendForm.tsx` and `src/send/letter.ts` |
| What a message is stored as | `worker/row.ts`, a new file in `worker/migrations/`, and `scripts/inbox/table.ts` |
| The questions on "How we check" | `src/how/HowPage.tsx` |
| The sizes of figures on the map | `src/map/lettering.ts` and `src/map/labels.ts` |
| Which time zone belongs to which country | `src/lib/zones.ts` |
| Fonts, spacing and the look of the screens | `src/style.css`, `src/front/poster.css` and `src/country/slip.css` |

## Rules the code keeps

- Areas are found by their code and never by name, because regions may come later.
- No figure or count is typed into a page. It comes from `public/areas.json`.
- Blue (`PEN` in `src/lib/colour.ts`) means a reader's own change and nothing else.
- Every wait has a loading state, and every failure says what the reader can do.
- A source file stays under 200 lines and does one job. Most import five project files or fewer. A file that joins a screen together, such as `ZoomMap.tsx`, imports more.
