# What a month's pay buys in Europe

A map of typical pay after tax in 35 European countries, adjusted for local prices. The large figure is what a month's pay buys at EU-average prices, and the small one is the pay itself, for a single full-time worker without children in 2025. Tap a country for its figure and the official source behind it. Its payslip shows every step from the published number to the figure on the map, and lets you put in a figure of your own and send someone the map you made.

**[Open the map](https://projects.bottaro.me/take-home/)**

![A map of Europe coloured by what a month's pay buys at EU-average prices, with each figure printed large on its country and the pay after tax small under it.](docs/map.png)

Stripes mean that two official sources disagree, `~` marks an estimate, and blue is always a reader's own change.

## Run it

You need [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 24 or newer.

```bash
git clone https://github.com/marcothedeveloper123/take-home-map.git
cd take-home-map
npm install
npm run site
```

Then open http://localhost:4180. Other devices on your network can open it too, at your computer's address and port 4180. `npm run dev` starts a version that reloads as you edit, and `npm test` runs the tests.

## Help with it

The most useful thing you can do is correct a figure. Send it from the country's page with "Does this look wrong?", [report it in an issue](https://github.com/marcothedeveloper123/take-home-map/issues/new/choose) with a link to an official source, or change it yourself: one country is one line in [`data/medians.csv`](data/medians.csv). [CONTRIBUTING.md](CONTRIBUTING.md) goes through an example file by file and says what makes a good source.

Please don't post your own payslip. One person's pay can't show the median, and everything in an issue is public.

## Read more

- [The method](docs/method.md) covers the calculation, rounding, ranking and the three kinds of figure.
- [The data](docs/data.md) explains each column of the table, and decisions about single countries.
- [The sources](docs/sources.md) lists the official source of every figure.
- [The architecture](docs/architecture.md) shows how data becomes a figure on the map, and where to change what.

## Credits and licence

The code is under the [MIT licence](LICENSE). Our own text and calculated figures are under [CC BY 4.0](LICENSE-CONTENT.md), which also says what to credit.

The publishers' data, the outlines and the fonts belong to others and keep their own terms. [The credits](docs/credits.md) name them, and say where a publisher's terms are not confirmed.
