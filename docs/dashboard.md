# An electricity dashboard for this month

Moj Elektro Plus comes with a dashboard card, **Moj Elektro: this month**. This guide shows how to add it on its own, or as part of a complete *Electricity* dashboard built with Home Assistant's own cards.

The costs need electricity billing to be turned on and your prices entered (see the [setup guide](billing-setup.md)). Without billing, the card says that costs are off.

## The card

The card shows, for the current month:

- **So far:** the bill for the days with readings, including VAT, fixed charges for those days, the kWh used and the date of the latest data.
- **Projected bill:** the estimate for the whole month with its projected kWh, marked *Estimate*, with the change against last month.
- A bar showing how much of the projected bill is already used.
- **Daily cost bars** for every day of the month. Grey stubs are days not published yet; a grey block is a day without a price. Hover over a bar to see that day's cost and kWh. With the keyboard, focus the chart and use the arrow keys. On a wide card, each bar also shows its kWh.
- The **average cost per day** (energy-dependent charges), the **price now** with its time block, and the **effective price** per kWh (all charges included).
- A **Details** link to the Moj Elektro page in the sidebar.

Use the **‹ ›** arrows next to the month to step through earlier months, back to the oldest month with readings. A past month shows its **bill** (with the change against the month before) and, if you entered it on the Moj Elektro page, **your actual bill** with the difference. It also shows its consumption and how many days had complete readings. Below are the daily costs, the average cost per day and the effective price. The **›** arrow stops at the current month. After a page reload the card opens on the current month again.

All amounts come from Home Assistant, the same as on the Moj Elektro page and in the sensors. Readings arrive with a delay (usually the next day), so the card never shows live consumption.

### Add it to a dashboard

1. Open a dashboard and choose **Edit dashboard**.
2. Choose **Add card** and search for **Moj Elektro**.
3. Pick **Moj Elektro: this month**. If you have more than one meter, choose it under **Meter**. Optionally set a **Title**.

The card is installed with the integration and loaded automatically. You don't add a resource or download anything else. If it doesn't appear in the card picker after updating, refresh the browser (or clear the app's cache in the companion app).

In YAML:

```yaml
type: custom:mojelektro-plus-card
# Optional: which meter (the config entry ID); the first meter with billing otherwise.
# entry_id: 01JABCDEF...
# Optional: card title, "Electricity" by default.
# title: House
```

## A complete Electricity dashboard

This view places the card next to Home Assistant's own cards: current prices, the bill breakdown, and daily cost and consumption graphs from the Energy dashboard statistics.

### 1. Find your names

You need two names:

- **Entity prefix** (`PREFIX` below). Open **Settings → Devices & services → Moj Elektro Plus**, open your meter's device and click any cost sensor, e.g. *Monthly cost*. Its entity ID looks like `sensor.moj_elektro_4_93571_monthly_cost`, so the prefix is `moj_elektro_4_93571`.

  Consumption sensors may have a different prefix, e.g. `sensor.house_this_month_imported_energy_partial`. If yours does, use that prefix for the two consumption tiles.
- **Meter ID** (`METER` below). Your meter number with the dash as an underscore, e.g. `4-93571` becomes `4_93571`. It is used in the statistic IDs `mojelektro_plus:4_93571_energy_cost` and `mojelektro_plus:4_93571_energy_consumption`.

### 2. Create the dashboard

1. **Settings → Dashboards → Add dashboard → New dashboard from scratch**. Name it *Electricity* with the icon `mdi:lightning-bolt`.
2. Open it, choose **Edit dashboard**, then the three dots menu → **Raw configuration editor**.
3. Replace the contents with the YAML below.
4. Replace every `PREFIX` and `METER` (most editors have *find and replace*), then **Save**.

```yaml
views:
  - title: This month
    path: this-month
    icon: mdi:lightning-bolt
    type: sections
    max_columns: 3
    sections:
      # Column 1: the month at a glance
      - type: grid
        cards:
          - type: heading
            heading: This month
            heading_style: title
          - type: custom:mojelektro-plus-card
            grid_options:
              columns: full

      # Column 2: prices and the bill so far
      - type: grid
        cards:
          - type: heading
            heading: Prices now
          - type: tile
            entity: sensor.PREFIX_current_total_variable_price
            name: Price per kWh (incl. VAT)
            icon: mdi:cash-clock
          - type: tile
            entity: sensor.PREFIX_current_tariff_block
            name: Time block
            icon: mdi:timetable
          - type: heading
            heading: Bill so far
          - type: entities
            show_header_toggle: false
            state_color: false
            entities:
              - entity: sensor.PREFIX_supplier_energy_cost
                name: Electricity (supplier)
              - entity: sensor.PREFIX_network_energy_cost
                name: Network energy
              - entity: sensor.PREFIX_network_power_cost
                name: Network power
              - entity: sensor.PREFIX_contributions_cost
                name: Contributions and excise
              - entity: sensor.PREFIX_supplier_fee
                name: Supplier fee
              - entity: sensor.PREFIX_vat
                name: VAT
              - type: divider
              - entity: sensor.PREFIX_monthly_cost
                name: Total so far
              - entity: sensor.PREFIX_projected_monthly_bill
                name: Projected bill
          - type: tile
            entity: sensor.PREFIX_billing_status
            name: Billing status
            icon: mdi:receipt-text-check

      # Column 3: daily cost and consumption
      - type: grid
        cards:
          - type: heading
            heading: Day by day
          - type: statistics-graph
            title: Daily energy cost (€)
            chart_type: bar
            period: day
            days_to_show: 31
            stat_types:
              - change
            entities:
              - entity: mojelektro_plus:METER_energy_cost
                name: Energy cost
          - type: statistics-graph
            title: Daily consumption (kWh)
            chart_type: bar
            period: day
            days_to_show: 31
            stat_types:
              - change
            entities:
              - entity: mojelektro_plus:METER_energy_consumption
                name: Imported
          - type: tile
            entity: sensor.PREFIX_this_month_imported_energy_partial
            name: Imported this month
          - type: tile
            entity: sensor.PREFIX_this_month_data_coverage
            name: Readings received
```

If you'd rather add it as a view on an existing dashboard, copy only the part from `- title: This month` down. In the raw configuration editor, paste it under that dashboard's own `views:` list.

### What each part shows

| Card | Shows | Notes |
| --- | --- | --- |
| Moj Elektro: this month | Bill so far, projected bill, daily costs, price now | Same figures as the Moj Elektro page |
| Price per kWh | The energy-dependent price for the current 15 minutes: supplier and network energy, contributions, excise duty and VAT | Fixed monthly charges are not included. Changes with the time block. |
| Time block | The current network time block (1–5) | Block 1 is the most expensive |
| Bill so far | This month's charges, excluding VAT, then VAT and the total | Fixed charges are prorated up to the latest day with data |
| Billing status | `ok`, or what is missing | Says which price to add |
| Daily energy cost | The Energy dashboard cost statistic, per day | Energy-dependent costs incl. VAT only; fixed charges are not in it, so the bars add up to less than the bill |
| Daily consumption | The Energy dashboard consumption statistic, per day | Placed at the hour the energy was used |

### Tips

- **Energy dashboard:** to see costs there too, add the consumption statistic under **Settings → Dashboards → Energy → Electricity grid** and choose *Use an entity tracking the total costs* with the *Moj Elektro … energy cost* statistic. The README's Energy dashboard section has the details.
- **Two meters:** add the card twice with a different **Meter**, and repeat the sections with the second prefix.
- **Phone:** sections views stack into one column on narrow screens, with the card first.
