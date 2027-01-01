# How to help

You can help with a figure, with the text or with the code. Ideas and reports of anything broken are welcome in [an issue](https://github.com/marcothedeveloper123/take-home-map/issues/new/choose).

When you open a pull request, you agree that your work is published under the same licences as the rest: [MIT](LICENSE) for code, and [CC BY 4.0](LICENSE-CONTENT.md) for text and calculated figures. Send only what you made yourself or may pass on.

Everything you write in an issue or a pull request is public. Leave out your own payslip, your employer and other personal details.

Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md). Report a security problem privately, as [SECURITY.md](SECURITY.md) says. Wrong figures and ordinary faults go through the issue forms.

## What makes a good source

The best source meets all five of these. Few countries have one that does, so say which it meets.

1. It is official: a statistics office, a ministry, Eurostat or the OECD. Job sites and salary surveys by companies don't count.
2. It gives a median, where half earn more and half earn less. An average is higher, because a few very large salaries pull it up.
3. It counts full-time staff, or counts part-time pay as if the person worked full-time.
4. It is for 2025. An older figure can be raised by pay growth.
5. It says whether the figure is before or after tax, and whether it is for a month or a year.

Link to the page or table where the number can be read, not to a news article about it.

## Correct a country's figure

If you would rather not edit files, tap "Does this look wrong?" on the country's page of the site. Type your figure and send it to us, or tell us what looks wrong without one, and say how you know. It reaches us privately. You can also [report the figure](https://github.com/marcothedeveloper123/take-home-map/issues/new/choose) in public, and someone else can make the change.

To change it yourself, start with the steps under "Run it" in the [README](README.md). This example uses Norway. Suppose the statistics office had revised its monthly median from NOK 57,970 to NOK 58,500. That second number is made up for the example.

**1. Change the line in `data/medians.csv`.** Norway's line starts with `NO`. Replace `57970` with `58500`, without a comma or a space in the number. Check the rest of the line against the source as well: the year, whom it counts, whether it is before or after tax, the payments a year and the link. [docs/data.md](docs/data.md) explains every column. If you use a spreadsheet program, save the file as CSV in UTF-8 with a point in decimals, and check that only your line changed.

**2. Read `data/countries/NO.json`.** It holds the words on Norway's page. Correct any sentence that the new figure makes untrue. Here, nothing changes.

**3. Build the site's data.**

```bash
npm run data
```

This writes `public/areas.json` and `docs/sources.md`. Don't edit those two yourself. If a cell can't be used, the command names the country and the column.

**4. Work the figure out by hand.** Before tax, NOK 58,500 a month ÷ 11.7173 is €4,992.62. Norway's share kept after tax is 0.737, which leaves €3,679.56, so the pay after tax is €3,680. Before the change it was €3,650. The large figure on the map then follows from Norway's price level in `data/price-levels.json`: €3,679.56 ÷ 137.2 × 100 is €2,681.89, shown as €2,680.

**5. Look at it and run the checks.** Run `npm run site`, open http://localhost:4180/country/NO, and read the payslip. Then run:

```bash
npm test
npm run build
```

**6. Open a pull request.** For this change, `git diff --stat` lists `data/medians.csv` and `public/areas.json`. In the pull request, give the link to the source, and say where on that page the number is.

The share kept after tax is for a single person without children at that level of pay. A much higher or lower median needs a new share. Say so in the pull request if you don't know it.

## Add a source

A second source checks the first. When the two give take-home pay more than 10% apart, the map shows both.

- For Eurostat's 2022 survey, fill in the three "Survey" columns of `data/medians.csv`.
- For any other second source, add `"second"` to the country's file in `data/countries/`. `data/countries/CY.json` is an example to copy. A country can't have both, and `"second"` wins.
- For a page that is worth reading but gives no figure for the map, add its title and link to `"also"` in the same file.

When a country's figure comes from a new publisher, change its credit in `data/credits.json` as well. Read the publisher's terms first, and use the wording they ask for.

To add a country, please open an issue first. It needs an outline on the map as well as a figure.

## Change the code

For anything larger than a fix, open an issue first, so that nobody builds something that doesn't fit.

[docs/architecture.md](docs/architecture.md) says how the site is put together and where to change what. Change a test together with the code it checks. A test that names a figure uses the fixed copy in `src/testing/`, so that correcting a country never breaks it.

## The checks

`npm test` and `npm run build` must both pass, and GitHub runs them on every pull request. It also runs `npm run data` and fails if that changes a file, which means that step 3 was left out.
