# Where the figures come from

Four places in `data/` are the source of truth for every figure. `npm run data` joins them into `public/areas.json`, which the site loads in one request, and writes [the list of sources](sources.md). Never edit those two by hand, because the next run replaces them. A test fails when they don't match `data/`.

1. `data/medians.csv` has one line per country with its figure, its working and the link to its source. Any spreadsheet program can open it. Save it again as comma-separated text in UTF-8, with a point in decimals.
2. `data/countries/CODE.json` gives the words readers see: the source's name, the introduction, the notes and links to further sources. A second source that is not Eurostat's survey is written out there in full, under `second`.
3. `data/pay-growth.json` gives pay growth for each year from 2022. It is Eurostat's average full-time salary (`nama_10_fte`), downloaded by `npm run data:growth`.
4. `data/price-levels.json` says how dear each country is in 2025, with the average of the 27 EU countries at 100. It is Eurostat's price level index for household final consumption (`prc_ppp_ind_1`, category `E011`), downloaded by `npm run data:prices`. Eurostat published it on 17 December 2026.

`data/credits.json` holds no figures. It says who published them and how each publisher wants to be credited, and `npm run data` writes [the credits](credits.md) from it. The page at `/credits` reads the same file.

## The columns of `data/medians.csv`

| Column | What goes in it |
|---|---|
| Code, Country | The European region code (NUTS), so Greece is EL and the United Kingdom UK |
| In the EU | `yes` for the 27 members of the European Union. Otherwise empty |
| Year | The year of the figure, with a detail where it matters, such as "2025, ten months" |
| Whom it counts | One or two sentences: full-time or everyone, which firms, bonuses or not |
| Estimate | `yes` when the figure is from an older year and no newer official median exists. Otherwise empty |
| Median | The figure exactly as the source publishes it, without separators |
| Currency | The three-letter code |
| Before or after tax | `before tax`, `after contributions` (income tax still to pay) or `after tax` |
| Payments a year | 12, or 13 or 14 where extra salaries come on top, or 1 when the figure is for a year |
| Pay growth to 2025 | 1 for a figure from 2025. 1.05 means pay has grown by 5% since |
| Currency per euro | Eurostat's average for 2025, or 1 for the euro |
| Share kept after tax | What is left for a single person without children. 1 when the figure is already after tax |
| Survey median, growth and share | Eurostat's survey of 2022, shown as the second source. Empty when it isn't shown |
| Source | The page or file the figure can be read from |

## Decisions about single countries

Cyprus's second source is written out in `data/countries/CY.json`. The statistics office's release of 19 October 2026 gives a median of €1,953 a month before tax for 2025, with 13th and 14th salaries included. €1,953 × 12 is €23,436 a year. Social insurance (8.8%) and the health contribution (2.65%) leave €20,752, and income tax at 20% above €19,500 takes €250. That leaves €20,502, which is 87.5% of the gross, or about €1,710 a month. Two points are not confirmed by an official page: that the median assumes 12 payments, and the tax rates, which come from PwC's tax summaries.

France's first source already has contributions taken off, so its 95.3% covers income tax only. A reader's figure before tax therefore keeps the survey's 74.6%. A reader can also say that contributions are already off, and then the 95.3% applies.

A reader's older figure is raised by `data/pay-growth.json`. Countries that don't use the euro use growth in their own currency. Eurostat has no series for Albania, Bosnia and Herzegovina, Iceland, the Netherlands, North Macedonia, Norway, Serbia, Switzerland or the United Kingdom, so those offer 2025 and, where its own source gives pay growth, that source's year.

Exchange rates are Eurostat's averages for 2025 (`ert_bil_eur_a`).
