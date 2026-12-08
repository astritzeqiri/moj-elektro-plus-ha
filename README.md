<p align="center">
  <img src="custom_components/mojelektro_plus/brand/icon.png" alt="Moj Elektro Plus" width="112" />
</p>

<h1 align="center">Moj Elektro Plus</h1>

<p align="center">
  Your Slovenian electricity meter, 15 minutes at a time, in Home Assistant.
</p>

<p align="center">
  <a href="https://github.com/astritzeqiri/moj-elektro-plus-ha/releases/latest"><img src="https://img.shields.io/github/v/release/astritzeqiri/moj-elektro-plus-ha?style=flat-square" alt="Latest release" /></a>
  <a href="https://www.home-assistant.io/integrations/marketplace/"><img src="https://img.shields.io/badge/Marketplace-Custom%20repository-41BDF5?style=flat-square" alt="Home Assistant Marketplace" /></a>
  <a href="https://www.hacs.xyz/"><img src="https://img.shields.io/badge/HACS-Custom%20integration-41BDF5?style=flat-square" alt="HACS custom integration" /></a>
  <a href="https://github.com/astritzeqiri/moj-elektro-plus-ha/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/astritzeqiri/moj-elektro-plus-ha/validate.yml?branch=main&style=flat-square&label=validate" alt="Validate" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT license" /></a>
</p>

Bring your **Moj Elektro** meter data into Home Assistant: 15-minute readings, up to two years of history, the **Energy dashboard** at the right times, and a **Moj Elektro** page in the sidebar with charts, summaries and CSV export.

**The integration, the sidebar page and the Energy dashboard statistics come together in one install.** There is no extra card, YAML or add-on to set up.

> [!NOTE]
> **Readings are delayed.** Moj Elektro publishes them with a delay, usually the next day and sometimes later. 15-minute values are not live, and refreshing more often does not make them arrive sooner.

## Features

- **Set up in the UI** — your API token and meter ID, checked before anything is saved. Add as many meters as you like; each is its own entry.
- **History** — up to two years, downloaded in the background month by month. Progress shows on the sidebar page, and a restart picks up where it stopped.
- **Late readings and corrections** — every refresh re-reads the last 7 days, so readings Moj Elektro adds or corrects later replace the old values instead of being counted twice.
- **Energy dashboard** — hourly statistics placed at the hour the energy was used, never at download time, so yesterday's consumption never shows up as a spike today.
- **The Moj Elektro page** — latest day, last 7 or 30 days, this or last month, last 12 months or any range. 15-minute, daily and monthly charts, a data table, and CSV export.
- **Honest numbers** — missing readings stay missing (never zero), partial periods are labelled with their coverage, and Moj Elektro's quality flags (estimated, unread, …) are shown.
- **Import and export** — exported energy appears when your meter reports it. A meter without an export register says so instead of showing zero.
- **Slovenian time** — days and months follow Europe/Ljubljana whatever timezone Home Assistant runs in, including daylight-saving days with 92 or 100 intervals.
- **Electricity costs (optional)** — month-to-date cost, projected monthly bill, daily costs and a bill breakdown for Slovenian households: supplier energy, network energy and power per time block, contributions, excise duty, supplier fee and VAT. Off until you turn it on.
- **Private** — your token stays on the Home Assistant server; the browser, logs and diagnostics never see it.
- **English and Slovenian.**

## Installation

You'll need a Home Assistant administrator account. The repository declares Home Assistant **2026.3.0** as its minimum version; runtime checks have been performed on **Core 2026.11.0**.

Since **Home Assistant 2026.11**, HACS is built in as the **Marketplace** (**Settings → Marketplace**); there is nothing extra to install. On older versions, use [HACS](https://www.hacs.xyz/docs/use/). Both use this repository the same way.

### 1. Download the integration

#### Home Assistant 2026.11 or newer: Marketplace

[![Open Moj Elektro Plus in the Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=astritzeqiri&repository=moj-elektro-plus-ha&category=integration)

Open the button above. Because this repository is added from a link (it is not in the catalog yet), Home Assistant first asks you to **Connect GitHub**: you get a code to enter on GitHub, and you never type your GitHub password into Home Assistant. Then open the button again, select **Install**, check the version, and select **Install** again.

<details>
<summary>Add the repository in the Marketplace manually</summary>

1. Go to **Settings → Marketplace**.
2. Select **Add from link** (upper right).
3. Under **GitHub link**, enter `https://github.com/astritzeqiri/moj-elektro-plus-ha`, then select **Add**. If you're asked for a **Type**, choose **Integration** and select **Add** again.
4. Open **Moj Elektro Plus** from the list, select **Install**, review the version and select **Install**.

The first time you use the Marketplace, Home Assistant asks you to accept that community projects are not reviewed by the Home Assistant project (**I understand the risks and agree**). Repositories added from a link need the Marketplace's GitHub connection; if you skipped it, set it up under **Settings → Devices & services → Marketplace → ⋮ → Reconfigure**.

If you used HACS before upgrading to 2026.11, an existing install moves to the Marketplace by itself and keeps getting updates.

</details>

#### Home Assistant 2026.3 – 2026.10: HACS

[![Open Moj Elektro Plus in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=astritzeqiri&repository=moj-elektro-plus-ha&category=integration)

Open the button above, add the repository if prompted, then download **Moj Elektro Plus**.

<details>
<summary>Add the repository in HACS manually</summary>

In **HACS → ⋮ → Custom repositories**, enter:

| Setting | Value |
| --- | --- |
| Repository | `https://github.com/astritzeqiri/moj-elektro-plus-ha` |
| Type | **Integration** |

Add the repository, then find **Moj Elektro Plus** in HACS and download it.

</details>

<details>
<summary>Install without the Marketplace or HACS</summary>

Copy `custom_components/mojelektro_plus/` from this repository into your Home Assistant `config/custom_components/` folder.

</details>

### 2. Restart Home Assistant

Restart Home Assistant itself after the download completes. (On 2026.11, the Marketplace may open the setup straight away when no restart is needed; otherwise it offers the restart as a repair.)

### 3. Get your token and meter ID

1. Sign in at [mojelektro.si](https://mojelektro.si).
2. Open **Moj profil → Kreiraj žeton** and create an API token. Copy it.
3. Note your meter identifier (EIMM) under **Merilna mesta**. It looks like `4-93571`.

### 4. Add the integration

[![Add Moj Elektro Plus to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=mojelektro_plus)

Or go to **Settings → Devices & services → Add integration** and search for **Moj Elektro Plus**. Enter the token and meter ID, then submit. Refresh your browser to see **Moj Elektro** in the sidebar.

| Field | Default | Meaning |
| --- | --- | --- |
| API token | — | From **Moj profil → Kreiraj žeton** (input is masked) |
| Meter ID (EIMM) | — | For example `4-93571` |
| Friendly name | `Moj Elektro <meter>` | Name of the device and its entities |
| Historical import | 12 months | Complete calendar months to download, up to 24 |
| Refresh interval | 6 hours | How often to check for new readings, at least 1 hour |
| Show the Moj Elektro sidebar page | on | One shared page for all meters |

If something is wrong, the form says what: invalid token, meter not accessible with this token, invalid meter ID, timeout, rate limited, or a Moj Elektro service error.

Recent days appear within seconds. Older months download in the background over a few minutes.

## Dashboard card

With billing on, add the **Moj Elektro: this month** card to any dashboard (**Edit dashboard → Add card**, search for *Moj Elektro*). It shows the bill so far, the projected bill, daily costs and the price now, with arrows to step back through earlier months' bills. It is loaded automatically with the integration, with no extra resource to add. **[Dashboard guide](docs/dashboard.md)**: the card, plus a ready-made *Electricity* view that combines it with Home Assistant's own cards.

## The Moj Elektro page

Open **Moj Elektro** in the sidebar. It opens on **this month** (on the 1st, before the new month has data, on last month).

- **Period** — the period's name with **‹ ›** arrows, how fresh the data is, and one switch for its length: **Day**, **Week**, **Month**, **Year** or **Custom** dates. The arrows step back and forward by that length.
- **Header** — the meter picker (with more than one meter), **Refresh** (administrators) and **Export CSV**.
- **At the top** — with billing on and prices complete, what the period costs: the cost so far and the projected bill for the current month (with how far the month has got), or a past month's bill next to your real one. Beside it the average per day, effective price, peak demand and export. Without prices it leads with the imported kWh, the readings and their coverage instead.
- **Chart** — 15-minute energy or average power for up to 3 days, daily bars up to 92 days and monthly bars beyond. The current month keeps all its days, with the days to come as empty slots; weekends are shaded and a dashed line marks the average of complete days. Point at a bar to see it under the chart, and click it to open the day (or month). Use the arrow keys on the chart, or **Show table**, to read every value.
- **Status** (bottom) — the delayed-data notice, latest measurement, last refresh, readings, the history download progress and **Re-download this period** (administrators).
- **Export CSV** — UTC and Europe/Ljubljana timestamps, kWh and kW averages, and a status per interval: `ok`, `flagged` or `missing`, with the quality codes.

- **Electricity costs** (when billing is on) — below the chart, **how the bill adds up**: every charge, the subtotal, VAT and total (with a projected column for the current month). A past month shows that month's bill, and any other range its cost with monthly fixed charges counted only for its days. **Prices** and **Past bills** open in place; selecting a month in Past bills opens its bill. The € switch on the daily and monthly charts shows costs, and **Show table** then lists the daily costs. Every amount is calculated by Home Assistant, not in the browser. When your real bill arrives, administrators can enter its amount on that month's bill to compare it with the calculation.

The page follows your Home Assistant theme and language (English or Slovenian) and works on phones.

## Entities

One device per meter, with:

| Entity | Notes |
| --- | --- |
| Latest interval imported energy | kWh of the most recent available 15-minute interval |
| Latest interval average import power (delayed) | interval kWh × 4 — an average over the interval, not instantaneous power |
| Latest complete day imported energy | the newest day with every interval present |
| This month imported energy (partial) | with coverage attributes |
| Last month imported energy | the `complete` attribute shows whether every interval is present |
| Export equivalents | created only once Moj Elektro returns an export register |
| Latest available reading | when the newest interval ended |
| Last successful refresh, Data age, This month data coverage, History download | diagnostic entities |
| Refresh (button) | checks for new readings now |

With billing on, the device also gets cost sensors (EUR): daily, weekly, monthly, yearly and total energy cost, projected monthly bill and consumption, average daily cost; current electricity, network-energy and total variable price, current tariff block and average effective price; the month-to-date breakdown (supplier energy, network energy, network power, excess power, contributions, supplier fee, VAT); and diagnostic tariff source, tariff last updated, billing data coverage and billing status. See [Costs](#costs).

None of the energy or cost sensors has a state class, on purpose: Home Assistant would otherwise record yesterday's consumption at the moment it arrives. Long-term history comes from the statistics below.

## Energy dashboard

The integration adds two statistics per meter, at the hours the energy was measured:

- **Imported energy** — `mojelektro_plus:<meter>_energy_consumption`
- **Exported energy** — `mojelektro_plus:<meter>_energy_return` (when your meter reports export)

Go to **Settings → Dashboards → Energy**, add a grid connection, and choose "*name* imported energy" for consumption and "*name* exported energy" for return to grid.

> [!TIP]
> The Energy dashboard opens on **today**, which stays empty because Moj Elektro publishes readings a day or more later. Use the **‹** arrow at the bottom to go back a day, or the **⋮** menu to switch to a week, month or year.

With billing on, a third statistic holds the **energy cost**: `mojelektro_plus:<meter>_energy_cost` (EUR). In the grid consumption's settings choose **Use an entity tracking the total costs** and pick "*name* energy cost". It contains only the energy-dependent charges including VAT (supplier energy, network energy, contributions, excise duty) at the hour the energy was used. Monthly fixed charges (network power, OVE-SPTE, supplier fee) and forecasts are never part of it, so it never jumps when a month starts or a forecast changes. Hours without a complete price are left out rather than counted as free. When you change a tariff, the statistic is rewritten from the stored readings.

When Moj Elektro adds or corrects readings, the affected hours are rewritten, so restarts and repeated downloads never count anything twice. The Energy dashboard groups days by Home Assistant's own timezone, while the sidebar page uses Europe/Ljubljana days.

## Costs

Billing is **optional and off by default**; upgrading changes nothing until you turn it on. Open the entry's **Configure** → **Electricity billing**, switch it on and pick your network user group (group 0 for most households), then add your prices under the other menu entries. **[Step-by-step setup guide](docs/billing-setup.md)**: where each value is on your bill, and how to answer Selectra's questions. Costs are **estimates** from delayed readings and the prices you configure; your invoice stays authoritative.

### Where the prices come from

| Part of the bill | Source |
| --- | --- |
| Network energy and network power (omrežnina, transmission + distribution) for user groups 0–4 | A versioned dataset bundled with the integration, transcribed from the Energy Agency's (URO) published tariffs, from 1 October 2024 (the five time blocks). It includes the temporary reductions for block 1. An **override** lets you enter your own rates from any date. |
| Supplier energy price and monthly fee | **Entered manually** (single tariff ET, VT/MT, or dynamic = market price + margin), or **automatic** from [Selectra's electricity planning API](https://api.selectra.com/ha/register) |
| Market operator, energy efficiency and OVE-SPTE contributions, excise duty, VAT | Entered manually from your bill (VAT defaults to 22 %) |
| Contracted (agreed billing) power per block and OVE-SPTE billing power | Entered manually from your bill. Moj Elektro only reports the connection power, which is not the billing power. |

Every price list is stored as **versions with a start date**: a new version applies from its date and earlier days keep their prices, so past bills and statistics stay correct. A missing price is never treated as zero: the affected totals show as unknown, and the **Billing status** sensor and the page say which price is missing.

### What is calculated

- **Time blocks, seasons and holidays:** the five network blocks follow the URO schedule for the date (the 2024 scheme until 31 December 2026, the new scheme from 1 January 2027), with the high season November–February, Slovenian public holidays and weekends as work-free days, and daylight-saving days of 92 or 100 intervals. VT/MT follows the supplier schedule (VT on working days 6:00–22:00).
- **Network power** is charged for the blocks that occur in the month, prorated by day when the contracted power or tariff changes mid-month.
- **Excess power** is shown for information only. Under the URO rules it is not charged until you change your contracted power yourself; if your distributor does charge it, tick that option: the integration cannot verify the calculation, so it then leaves it out and says so.
- Each invoice line is rounded to the cent and VAT is calculated on their sum, as on the bill. A real Petrol invoice (November 2026, €175.42) is reproduced to the cent in the tests.
- **The projected bill** extends the average of complete days (this month, or the last 7 or 30 days, or a weekday profile) over the remaining days of the month, using the same tariffs, and adds the full monthly fixed charges once. Incomplete days are never counted as low-consumption days.

### Automatic supplier prices (Selectra)

Under **Automatic supplier prices (Selectra)** enter a token ([free for Home Assistant](https://api.selectra.com/ha/register); the free plan allows 60 requests a month) and answer Selectra's questions to choose your supplier and package. Choosing the package uses a few requests once. After that the integration checks the price about **once a week** (fixed supplier prices rarely change), retries the next day after a failure, and waits a week after errors that cannot fix themselves, such as a rejected token. It keeps the last prices if Selectra is unreachable and flags them as out of date after two missed weekly checks. The token is stored like the Moj Elektro token and never leaves the server.

**Dynamic packages** (market price + margin) need Selectra's raw 15-minute day-ahead prices, which are only in Selectra's **paid plans**; the free Home Assistant token does not include them. With a paid plan they are fetched daily. Without one, the billing status and the page say so, and the affected costs stay unknown. Fixed-price packages (single tariff or VT/MT) work with the free token.

### Limitations

- URO's tariff API documentation could not be loaded when this was built, so network tariffs come from the bundled dataset. It has to be updated in a new release when URO publishes new tariffs; until then, use the network override.
- Selectra's catalogue decides which packages can be imported. Petrol Osnovni paket (single tariff) has been imported from the live service; other packages have not been checked. Packages Selectra prices as dynamic or demand-response cannot be imported automatically; enter them manually.
- Contributions, excise duty and contracted power have no automatic source and must be entered.
- Prosumer (net metering) settlement, reactive energy and one-off charges are not calculated.

## History limits

- Moj Elektro serves at most **two years** of history, at most 35 days per request. The default download is 12 complete calendar months plus the current month.
- Local storage is bounded to about 26 months per meter.
- To fetch a period again, use **Re-download this period** on the page, or the action below.

```yaml
# Re-download readings for a date range (Europe/Ljubljana days, both inclusive).
action: mojelektro_plus.refresh_range
data:
  config_entry_id: <your entry>   # pick the meter in the action editor
  start_date: "2026-10-01"
  end_date: "2026-10-31"
```

## Update

Install the new version from **Settings → Marketplace → Moj Elektro Plus** (2026.11+) or **HACS → Moj Elektro Plus** (older versions), restart **Home Assistant** itself, then refresh your browser. Downloaded history and statistics stay in place. See the [changelog](CHANGELOG.md) for what each release changed.

## Change the token or options

- **Token:** **Settings → Devices & services → Moj Elektro Plus → ⋮ → Reconfigure**. When a token stops working, Home Assistant asks for a new one by itself.
- **History, refresh interval and sidebar page:** the entry's **Configure** button → **General settings**.
- **Billing, prices and contracted power:** the entry's **Configure** button → the billing entries. **Remove a price version** brings back the previous version.

## Storage, privacy and permissions

- **The token** is stored in Home Assistant's configuration storage (`.storage/core.config_entries`), like other integrations' credentials. Home Assistant does not encrypt that file, so keep your backups safe. The token is only used by the server; it never reaches the browser, entity attributes, logs or diagnostics.
- **The Selectra token** (optional) is stored the same way and redacted from diagnostics, together with the answers you gave Selectra (such as a postcode).
- **Readings** live in `config/.storage/mojelektro_plus.<entry>` and in Home Assistant's statistics, so backups include them.
- **Every signed-in user** can open the Moj Elektro page and see the data. **Refreshing, re-downloading and entering actual bill amounts** need an administrator. Nothing is public.

## Removal

**Settings → Devices & services → Moj Elektro Plus → ⋮ → Delete** removes the meter's entities, its stored readings and its Energy statistics (remove it from the Energy dashboard first). The sidebar page disappears with the last meter. Then uninstall it in the Marketplace (repository page → ⋮ → **Uninstall**) or in HACS, and restart.

## Diagnostics and troubleshooting

- **Diagnostics:** **Settings → Devices & services → Moj Elektro Plus → ⋮ → Download diagnostics**. The token, meter ID and GSRN are redacted, so it's safe to attach to bug reports.
- **Data age** is normally 10–40 hours. Larger values usually mean Moj Elektro hasn't published new readings yet.
- **Debug logs:**

  ```yaml
  logger:
    logs:
      custom_components.mojelektro_plus: debug
  ```

## Help and development

- [Report a bug or request a feature](https://github.com/astritzeqiri/moj-elektro-plus-ha/issues)
- [Releases](https://github.com/astritzeqiri/moj-elektro-plus-ha/releases) · [changelog](CHANGELOG.md)
- [Development guide](docs/DEVELOPMENT.md) · [Release process](docs/RELEASING.md) · [Contributor and agent guide](AGENTS.md)

## Credits

The API behaviour follows the official [Moj Elektro API specification](https://docs.informatika.si/mojelektro/api/mojelektro-openapi.yaml) by Informatika d.o.o. Thanks to [frlequ/homeassistant-mojelektro](https://github.com/frlequ/homeassistant-mojelektro), the first Moj Elektro integration, which was read for context; no code was copied, and the two can be installed side by side. This project is not affiliated with Informatika d.o.o. or the Slovenian distribution companies.

Licensed under the [MIT license](LICENSE). See [NOTICE.md](NOTICE.md) for attribution.
