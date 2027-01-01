# Method

The map shows what a month's typical pay buys in each country, for a single full-time worker without children in 2025. It starts from the pay in the middle, where half earn more and half earn less, takes off tax, and adjusts what is left for local prices.

Each country has two numbers. The large one is what the pay buys at the average prices of the EU, in euros a month. It sets the colour and the rank. The small one is the pay itself, in euros a month after tax.

## Calculation

Every figure starts from a median published by an official source and goes through the same steps:

> pay after tax = published median × payments a year × pay growth to 2025 ÷ exchange rate × share kept after tax ÷ 12
>
> what it buys = pay after tax ÷ price level × 100

- **Payments a year** covers 13th and 14th salaries. When the published figure already covers the year, this step is 1.
- **Pay growth** raises an older figure to 2025.
- **The exchange rate** is the average for 2025.
- **The share kept** is for a single person without children at that level of pay. Where Eurostat and the OECD give different rates, the lower share kept is used. Eurostat's rates for low pay include benefits, and the OECD's leave out compulsory pension payments in the Netherlands and Poland.
- **The price level** says how dear a country is for what households buy, with the average of the 27 EU countries at 100. It is [Eurostat's index for household final consumption](https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table?lang=en) for 2025. Czechia's is 89.8, so €1,430 there buys what €1,590 buys at EU-average prices. Switzerland's is 174.8, so €6,260 buys what €3,580 does.

Each country's page says one thing first: what a month's pay buys, in one bar, with the pay after tax small under it. The striped part of the bar goes to tax. One sentence joins the two numbers through the country's price level. A level within 2% of the EU average counts as close to it. How sure the figure is comes below.

Below, in this order, stand the sum, the sources, what the figure counts and leaves out, and how the sources compare. The sum is in sentences, so anyone can work the figure out again. A test does this for all 35 countries, using only the words on the page.

Where two sources agree, the second one is a check. The page gives its figure and the distance between the two, and opens its own steps. Where two sources disagree, the first bar shows one range that fades between its two ends, and each source has a bar of its own further down. The value halfway is never printed. A reader's own figure is a blue bar beside the map's, on the same scale, and goes through the same steps.

Some sources publish a figure with contributions, or all deductions, already taken off. Their bars have no part for tax, because it would look far smaller than in other countries. The sum and the country's panel say what was taken off.

## Rounding

The map and the list round to the nearest €10. A monthly median that its source publishes in euros after tax keeps its exact value on the country's page. Everything is calculated and ranked with unrounded numbers.

## The distance between countries

"All countries" says how many times the lowest typical pay in the EU the highest is, after tax and then at EU-average prices. It uses the published figures of the 27 EU countries only, whatever a reader changed. Where two sources disagree it uses the value halfway, as the ranking does. A test fails if prices stop bringing the countries closer together.

## Three kinds of figure

A **clear figure** has one official source, or two within 10% of each other. The first source is shown, and the country's page says what the second one gives.

With **sources that disagree**, two official sources are more than 10% apart. The gap is measured between the two unrounded figures after tax, as a share of the lower one. Prices don't change it, because both are divided by the same number. The map prints both as a range. The value halfway between them only sets the colour and the rank, and is never printed.

An **estimate** is raised from a 2022 figure, because no newer official full-time median could be used. It is marked with `~` and stays an estimate even when a second source agrees.

## Figures on the map

A figure is printed as large as its country allows, in one of eight sizes, so its size says how much room the country has and nothing about pay. Colour shows what the pay buys. The pay after tax stands small under the figure where the country has room for both, and never makes the large figure smaller. On the whole map no figure has a € sign, because the signs would push up to four countries' figures off it. Closer by, every figure has one. The key says "euros a month" at every zoom, and explains the small figures only while some are on the screen. Each doubling moves the same distance along the scale from green through sand to clay, and equal distances look like equal changes of colour, so countries with similar pay look alike. Figures on a country are a deep shade of its own colour, or white where the country is dark. Their contrast is at least 7 to 1 where the colour allows it, and never below 4.5 to 1. Only the darkest clay, which is Switzerland's, stays under 7. A payslip's bars always reach 7 to 1, and use a slightly lighter or darker shade of the country's colour where they need to. Sentences about a country stand on pale paper in its hue, with a contrast of at least 10 to 1. Tests check all of this, for every country and for every colour of the scale. A figure that would be smaller than 12 pixels, or cut by an edge, is left out until the reader zooms in. A picked country gets a white border and a shadow while the others fade. A reader's own blue figure never fades.

## The country raised at first

When the map opens, one country stands out with a tag, to show that countries can be opened. It is the country of the device's time zone, or Germany when that zone belongs to no country on the map. The page reads the zone on the device, and neither sends nor stores it. Overseas parts count with their country. Places that govern themselves, such as Jersey and Greenland, do not. The list is in `src/lib/zones.ts`. The tag and the line under the title go once a country has been opened, until the page is loaded again.

## A reader's own figure

The site offers a change only on a country's payslip, under "How we work it out" and inside the explanation that opens when a reader taps a figure. The link there reads "Does this look wrong?". Nothing is sent to the project unless the reader uses the form, and the published figures stay as they are.

A reader's figure goes through the same steps. It can be for a month or a year, before or after tax, and for the years with known pay growth. The page's address keeps it after `my=`, as the reader typed it and before the step for prices, so it is shared only by sending the link.

## What the map leaves out

Each country has one price level. It hides that a capital is dearer than a village, and it includes housing only as a national average. Sources also differ in whom they count, for example in leaving out small firms or public administration. Each country's page says so.

Decisions about single countries are in [data.md](data.md), and every source is listed in [sources.md](sources.md).
