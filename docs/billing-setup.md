# Setting up electricity costs, step by step

This guide walks through turning on cost calculation in Moj Elektro Plus. It shows where each value is on your electricity bill and how to answer every question in the setup.

You need:

- Moj Elektro Plus installed and showing your consumption.
- A **recent electricity bill** (račun za električno energijo) from your supplier, ideally a full month. Almost every value below is on it.
- Optional: a free **Selectra token**, if you want your supplier's prices filled in automatically.

Every setting is in **Settings → Devices & services → Moj Elektro Plus → Configure**. Each step below is one entry in that menu.

> Costs are estimates calculated from delayed readings and the prices you enter. Your bill is always what you actually owe.

## How prices work: versions with a start date

Each price you enter is a **version** that applies from its **Valid from** date onwards. Earlier days keep their earlier prices. That way:

- When prices change, add a new version from the change date. Past months stay as they were billed.
- **The first time** you enter a kind of price, the date starts at your **first stored reading**, so all your history gets priced. Keep that date unless you have a reason not to.
- **Later** the date starts empty and you choose it. Entering a date that already has a version replaces that version.
- To undo a mistake, use **Remove a price version**. The previous version then applies again.

If a price is missing for some days, those totals show as **—** and never as zero. The **Billing status** sensor and the Moj Elektro page say what is missing.

---

## Step 1 — Turn on billing

Menu: **Electricity billing**

| Field | What to choose | Where to find it |
| --- | --- | --- |
| Calculate electricity costs | On | — |
| Supplier prices | **Entered manually**, or **Automatic (Selectra)** if you will do step 3 | — |
| Network user group | **0** for almost every household | On the bill, near the network charges (*omrežnina*): *uporabniška skupina 0*. Group 0 means low voltage without power measurement. |
| Forecast method | **Average of this month's complete days** is a good start | Only affects the projected bill. Try *Last 30 complete days* if your use varies a lot from week to week. |
| My distributor charges excess power | Leave **off** | Under the URO rules, excess power (*presežna moč*) is shown for information only and is not charged. Turn this on only if your bill actually charges it. |

Network prices (*omrežnina*) come with the integration, from the Energy Agency's (URO) published tariffs. You don't enter them.

---

## Step 2 — Supplier prices (manual)

Skip this step if you use Selectra (step 3).

Menu: **Supplier prices (add version)**

Find the electricity line from your supplier, e.g. *električna energija* or *energija – enotna tarifa*.

| Field | What to enter |
| --- | --- |
| Valid from | Keep the suggested date the first time. When your supplier changes prices, use the first day of the new price. |
| Supplier / Package | Free text for your own reference, e.g. `Petrol` / `Osnovni paket`. |
| Tariff type | **Single tariff (ET)** if the bill has one energy line (*enotna tarifa*, ET). **Two tariffs (VT/MT)** if it has a higher and a lower rate (*višja tarifa* VT, *manjša tarifa* MT). **Dynamic** only for market-price packages (*dinamični cenik*), which need a paid Selectra plan. |
| Single tariff (ET) | The price per kWh, e.g. `0.11795`. |
| Higher tariff (VT) / Lower tariff (MT) | For two-tariff packages, the two prices per kWh. |
| Monthly supplier fee | The fixed monthly fee (*mesečno nadomestilo*, *pristojbina*), e.g. `1.98`. Leave empty if there is none. |
| Prices include VAT | Bills list prices **without VAT** (*brez DDV*): leave this off. Tick it only if you copied prices from a price list that includes VAT (*z DDV*). |

Tip: to check you have the price without VAT, multiply it by 1.22. You should get the price with VAT from the supplier's price list.

---

## Step 3 — Supplier prices from Selectra (optional)

Selectra can supply your package's energy price and monthly fee and check them once a week.

### 3a. Get a token

1. Open <https://api.selectra.com/ha/register> and sign up for the free Home Assistant plan.
2. Copy the token.

The free plan allows **60 requests a month**:

- Choosing your package uses about one request per question you answer, around 10–15 in total.
- After that, the weekly price check uses about 4–5 a month.
- Avoid repeating the whole setup several times in one month.

The free plan does **not** include market prices, so **dynamic packages** need a paid Selectra plan. Fixed-price packages (ET or VT/MT) work with the free token.

### 3b. Enter the token

Menu: **Automatic supplier prices (Selectra)**. Paste the token and submit. To keep a token you already saved, leave the field empty.

### 3c. Answer the questions

Selectra then asks a series of questions, usually one per screen, in Slovenian. Each answer starts empty; choose one and press **Submit**. Your bill or contract tells you the right answers. The questions seen so far:

| Selectra's question | What it means | How to answer |
| --- | --- | --- |
| *Izberite dobavitelja* (supplier) | Your electricity supplier | The company on your bill, e.g. *PETROL d.d., Ljubljana*. |
| *Distributor / način merjenja* (e.g. "Za uporabnike s 15-minutnimi meritvami") | How your meter is read | Choose the **15-minute measurements** option. Moj Elektro Plus already uses your 15-minute readings, so you have such a meter. |
| *Izberite ponudbo* (offer / price list) | Your package | The **regular** price list for your package, e.g. *REDNI CENIK … – PETROL OSNOVNI* for Petrol Osnovni paket. Avoid the options below unless they match your contract. |
| *Vaša tarifna izbira* (tariff option) | Single or two tariffs | **Enotna tarifa** if your bill has one energy price; **Višja tarifa / Manjša tarifa** if it has VT and MT lines. |
| *cena za kWh … Da, te cene so pravilne / Ne, želim vnesti svoje cene* | Selectra shows the price it found | Compare it with your bill. Selectra may round to four decimals, e.g. 0.1180 for 0.11795. If it matches, choose **Da**. |
| *Pogodba o oddaji v omrežje* (feed-in contract) | Whether you sell surplus solar power into the grid | **Ne**, unless you have solar panels with a feed-in or self-supply contract. |

How to recognise the offers to avoid:

- **Akcijski cenik** — a promotional price list. Choose it only if your contract is on that promotion.
- **Samooskrba** — self-supply (net metering) for households with solar. Prosumer settlement is not calculated.
- **Dinamični cenik** — market price; needs a paid Selectra plan.
- **FIKS 2026** and similar — fixed-price offers. Choose one only if that is the package you signed.

Selectra may ask questions not listed here. Their wording comes from Selectra, so answer them from your contract.

When the questions are done, the setup saves and fetches the prices.

### 3d. Check the result

On the Moj Elektro page, open **Prices** below the chart (next to *How the bill adds up*):

- **Price source** should say *Selectra (automatic)*.
- **Prices last updated** should show today.
- Compare the energy price and monthly fee with your bill. If your bill differs, e.g. Selectra shows an older monthly fee, switch **Supplier prices** back to **Entered manually** in step 1 and enter them as in step 2.

If a later refresh fails (for example the free plan's monthly calls are used up, or Selectra is down), costs keep using the **last prices that were retrieved**, and the page and card say from which day. The same applies to market prices of a dynamic package: missing hours reuse the latest full day of market prices. Real prices replace them, and the cost statistic is rewritten, as soon as a refresh succeeds.

---

## Step 4 — Contributions, excise duty and VAT

Menu: **Contributions, excise duty and VAT (add version)**

These are set by law and appear as separate lines on the bill, usually near the bottom. Copy the **rate** (price per unit), not the amount.

| Field | Line on the bill (Slovenian) | Unit | Example (November 2026 bill) |
| --- | --- | --- | --- |
| Market operator contribution | *Prispevek za delovanje operaterja trga* | €/kWh | 0.00013 |
| Energy efficiency contribution | *Prispevek za energetsko učinkovitost* (URE) | €/kWh | 0.00080 |
| Excise duty | *Trošarina* | €/kWh | 0.00153 |
| Renewables and CHP contribution (OVE-SPTE) | *Prispevek za zagotavljanje podpor proizvodnji električne energije iz OVE in SPTE* | € per kW per month | 0.77562 |
| VAT rate | *DDV* | % | 22 |
| Valid from | — | — | Keep the suggested date the first time. |

The example values come from one real bill and may have changed since. Always copy the rates from your own, recent bill.

Without these, totals and VAT stay empty and the page says *Add contributions and excise duty. VAT is missing.*

---

## Step 5 — Contracted power

Menu: **Contracted power (add version)**

Since the 2024 network tariff reform, every household has an **agreed billing power** (*dogovorjena obračunska moč*) for each of the five time blocks (*časovni blok* 1–5). It is on the bill next to the network power charge (*omrežnina za moč*) and in the Moj Elektro portal under your metering point.

| Field | What to enter |
| --- | --- |
| Valid from | Keep the suggested date the first time. |
| Block 1 … Block 5 | Agreed power in kW per block, e.g. `3.4`, `5.0`, `5.0`, `5.0`, `5.0`. A higher block number may not have **less** power than a lower one; the form checks this. |
| Contribution billing power (OVE-SPTE) | The kW used for the OVE-SPTE contribution, shown on that bill line, e.g. `3.4`. |

The form also shows Moj Elektro's **connection power** (*priključna moč*). That is the limit of your connection, not the billing power, so don't copy it here.

**If your agreed power changes** (for example the new 2027 values on your bill), add another version with the new values and the date they start, e.g. `2027-01-01`.

---

## Step 6 — Network tariff override (rarely needed)

Menu: **Network tariff override (add version)**

Skip this step unless the network prices on your bill differ from the bundled URO tariffs, for example right after URO publishes new tariffs and before an integration update includes them. Enter the energy (€/kWh) and power (€/kW per month) rates for each block, without VAT, with transmission and distribution combined. The date starts empty here on purpose: choose the day the different rates start.

---

## Step 7 — Check against your bill

1. Open the **Moj Elektro** page in the sidebar.
2. Choose **Month** and use the **‹** arrow to go to the month of your bill.
3. The top of the page shows *Bill for <month>*, and **How the bill adds up** below the chart lists each charge, the subtotal, VAT and the total. Compare it line by line with your bill.

| If this differs | Check |
| --- | --- |
| Electricity (supplier) | Price without VAT, tariff type (ET vs VT/MT), the version's start date |
| Supplier fee | Monthly fee in step 2, or the fee Selectra stored |
| Network energy / power | User group (step 1), contracted power per block (step 5) |
| Contributions and excise | The rates in step 4 |
| Everything a bit lower | Missing readings: see **Coverage** on the card. Days without readings are not priced. |

Small differences of a cent or two come from rounding. Larger differences almost always come from a price, start date or power value.

### Record what you actually paid

When the bill arrives, open that month's bill on the Moj Elektro page and choose **Add the amount from your bill**. Enter the total to pay, including VAT, e.g. `175.42` or `175,42`, then **Save** (or press Enter).

The bill then shows **Your bill**, in its own colour with a bar on the left, next to the calculated total. Below it is the difference, in red when you paid more than calculated and in green when you paid less or the same, e.g. *+0.68 € (+0.4 %) vs calculated*. **Past bills** lists it for every month, and the dashboard card shows it for past months. Use **Edit** to correct it, or **Remove** to delete it.

- Only administrators can enter or change amounts. Everyone can see them.
- It can be entered for this month or earlier months, but the comparison only appears once the month is complete.
- The amount is only stored for comparison. It does not change the calculated bill, the sensors or the Energy dashboard.

## Troubleshooting

| Message | Fix |
| --- | --- |
| *Some prices are missing, so totals are not shown* | The rest of the message names what is missing; add it in the step above. |
| *Add contributions and excise duty. VAT is missing.* | Step 4. If you already did it, check its **Valid from** date: days before it have no rates. |
| *Add your contracted power.* | Step 5 |
| *Market prices for dynamic packages need a paid Selectra plan* | Use a paid Selectra plan, or enter the package as ET or VT/MT if that matches your contract. |
| *Automatic prices could not be refreshed for over a week* | Selectra was unreachable or the token was rejected. The last known prices are still used. Check the token in step 3b. |
| *Selectra's request limit was reached* | The free plan's 60 requests are used up for this month. Try again next month, or enter the prices manually. |
| A price version starts on the wrong day | **Remove a price version**, then add it again with the right date. |
