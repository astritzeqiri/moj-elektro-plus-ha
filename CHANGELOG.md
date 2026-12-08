# Changelog

## 0.7.0

A clearer Moj Elektro page, and costs that keep working when automatic prices can't be refreshed.

**The Moj Elektro page**

- **The answer comes first.** With billing on, the top of the page shows what the period costs: for the current month the cost so far and the projected bill, with a bar showing how far the month has got; for a past month its bill next to your real one. Beside it are the average per day, the effective price, peak demand and export. Without prices it leads with your kWh, never with 0.00 €.
- **One period switch.** Choose **Day**, **Week**, **Month**, **Year** or **Custom**, and step with the **‹ ›** arrows next to the period's name. Under the name you see how recent the data is. *Previous month* and *Last 30 days* are now reached with the arrows.
- **Meter, Refresh and Export CSV** moved into the header bar.
- **A chart you can read at a glance.** The current month keeps all its days, with the days to come as empty slots. Weekends are shaded, a dashed line marks the average day, and the bars have rounded tops. Pointing at a bar names it under the chart, with a button to open its 15-minute values.
- **The bill without tabs.** *How the bill adds up* is shown directly below the chart, with the projected column in grey. **Prices** and **Past bills** open in place. Daily costs are in the chart's table when it shows €. Missing prices are now a calm note with a link to the integration options for administrators, not a red error.
- Data freshness, the history download and *Re-download this period* are collected once at the bottom of the page.

**Dashboard card**

- Fixed: days with high consumption were all drawn at the same height. Bars now show the real differences.
- A dashed line marks the average day, and the bar under the totals now says how far the month is, e.g. *23 % of the projected use*.

**Automatic prices (Selectra)**

- When prices can't be refreshed (for example the free plan's calls are used up, or Selectra is down), or the retrieved prices have ended, costs keep using the **last prices that were retrieved**, and the page and card say from which day. Dynamic packages reuse the latest full day of market prices for hours that are still missing. Real prices replace them as soon as a refresh succeeds. While the retrieved prices have ended, Home Assistant asks for new ones daily instead of weekly.

## 0.6.3

- Switching months on the dashboard card no longer scrolls the page. The card used to be rebuilt on every switch and collapsed for a moment, which made the page jump up when it was the last card on a dashboard (seen in the iOS app). It now updates in place and keeps its height while the month loads.

## 0.6.2

Fixes for phones and tablets.

- Tapping a day bar on the dashboard card or the Moj Elektro page now opens the day straight away. Before, iOS treated the first tap as a hover and dropped it, so taps on bars seemed to miss and other parts of the card reacted instead.
- The month arrows on the dashboard card no longer scroll the page, and closing the day dialog leaves the page where it was.

## 0.6.1

- The dashboard card is clearer when some prices are missing. Instead of dashes, it now leads with your **kWh** (so far and projected for the current month, or the month's consumption), and the bars show daily kWh. A note names exactly what is missing (for example your contracted power or the network tariff). When you have entered supplier prices, the card shows your supplier price and the supplier energy cost (excl. VAT). For a past month with your actual bill recorded, it shows that bill and the €/kWh you paid. Nothing is estimated: unknown totals stay hidden.

## 0.6.0

- The Moj Elektro page now opens on **this month** instead of the latest day (or on last month on the 1st, before the new month has any data).
- Click a day bar, on the page or on the dashboard card, to open that **day in a dialog**: its kWh with coverage, peak power, a 15-minute chart (energy or average power), the day's energy cost when billing is on, and arrows to step to the previous or next day. Escape or a click outside closes it. Clicking a month bar opens that month. With the keyboard, Enter on a highlighted bar does the same.

## 0.5.0

- Record the amount of your **actual bill** for a month on the Moj Elektro page (administrators). The bill shows it next to the calculated total with the difference, the History tab adds a *Your bill* column, and the dashboard card shows it for past months. Your bill has its own colour, and the difference is red when you paid more than calculated and green when you paid less or the same. See [Record what you actually paid](docs/billing-setup.md#record-what-you-actually-paid).

## 0.4.0

- New **Moj Elektro: this month** dashboard card: the bill so far and the projected bill, each with its kWh, daily costs, the price now and the effective price for the current month, with arrows to step back to the bills of earlier months. Hovering a day shows its cost and kWh, and wide cards label each day with its kWh. It loads automatically and can be added from the card picker. See the [dashboard guide](docs/dashboard.md), which also has a ready-made Electricity view built from Home Assistant's own cards.

## 0.3.0

Electricity costs and bill forecasting (optional, off until you turn it on).

- New **Electricity billing** options: network user group, supplier prices (single tariff, VT/MT or dynamic), contributions, excise duty and VAT, contracted power per time block, and an optional network tariff override. Prices are versions with a start date, so changing them never rewrites earlier days.
- Network tariffs for user groups 0–4 from the URO tariffs (from October 2024), including the new time-block scheme from 1 January 2027 and the temporary block 1 reductions.
- Optional automatic supplier prices from Selectra (free token for Home Assistant), checked about once a week and kept when the service is unreachable. Dynamic packages need Selectra's market prices, which require a paid Selectra plan.
- Cost sensors in EUR: daily, weekly, monthly and yearly cost, total energy cost, projected monthly bill and consumption, average daily cost and effective price, current prices and time block, the month-to-date bill breakdown, and tariff and billing status diagnostics.
- A new Energy dashboard statistic, *name* energy cost, with the energy-dependent cost at the hour it was used (fixed charges and forecasts excluded), backfilled from stored history.
- The Moj Elektro page gets an Electricity costs section that follows the period you pick: a past month shows that month's bill, the current month shows month to date and the projected bill, and any other range shows its cost with fixed charges counted for its days. Each shows the full bill (every charge, subtotal, VAT, total), plus a € view of the charts, daily costs, tariffs and a monthly history where a month opens its bill.
- Missing prices are reported, never counted as zero. Excess power is shown for information only, as URO's rules require.
- A [step-by-step setup guide](docs/billing-setup.md) explains where each value is on your bill and how to answer Selectra's questions.
- The options are now a menu; the existing settings are under **General settings**. Stored data is migrated automatically (storage version 1.2).

## 0.2.1

Fixes found while testing 0.2.0.

- "This month" and "Last 12 months" now end on the latest day Moj Elektro has published (for example "1 – 27 Nov 2026"), so days that are simply not published yet no longer show as missing or make the period look partial.
- Custom ranges are checked before loading: a missing date, an end date before the start date, more than 800 days, or a range before the oldest available data each get a clear message in English or Slovenian. The dates you typed stay so you can correct them, and the date pickers stop at the latest day with data.
- If a period cannot be loaded, the page no longer shows the previous period's figures under the new heading, and range errors from the server appear in the page's language.
- Messages about a rejected range disappear when you choose another period.
- The History download sensor no longer stays on "running" after the download has finished.

## 0.2.0

A clearer Moj Elektro page.

- The period you are looking at is now the page heading ("Thu, 19 November 2026", "October 2026"), with ‹ › arrows to step back and forward by the same length (a day, 7 or 30 days, or a calendar month). Stepping never goes past the newest reading or before the two-year history limit.
- One summary instead of five separate cards: the imported total leads, with a Complete or Partial badge and the number of readings; exported energy, peak 15-minute demand and, for longer periods, the daily average sit beside it. Figures keep two decimals.
- The chart only reserves room below zero when energy was actually exported, so meters that report zero export get a full-height chart.
- Presets sit in one row (one swipeable row on phones); Custom opens the date fields only when needed. The meter picker only shows with more than one meter.
- The latest measurement shows under the heading; the delayed-data explanation, last refresh, history status and re-download sit in a quiet section at the bottom. Refresh and Export CSV are next to the heading.
- Material Design icons, consistent hover and focus states, aligned numerals and theme-coloured text selection.
- README: tip that the Energy dashboard opens on today, which stays empty until Moj Elektro publishes the day.

## 0.1.0

First version.

- Setup in the UI with an API token and meter ID, validated before saving; options, re-authentication and reconfiguration; several meters, duplicates refused.
- Background history download in calendar months (up to two years), resumable after restarts; the last 7 days are re-read on every refresh to pick up late readings and corrections.
- Sensors for the latest interval (energy and delayed average power), the latest complete day, this month and last month, for imported energy and, when the meter reports it, exported energy; plus latest reading, last refresh, data age, coverage and history download status, and a Refresh button.
- Hourly statistics for the Energy dashboard at the time of measurement.
- The Moj Elektro sidebar page: presets and custom ranges, summaries, 15-minute, daily and monthly charts, quality and coverage markers, data table, CSV export, English and Slovenian.
- `mojelektro_plus.refresh_range` action and redacted diagnostics.
