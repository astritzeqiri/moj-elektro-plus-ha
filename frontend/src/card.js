// "Moj Elektro: this month" dashboard card.
//
// Loaded on every dashboard by the integration, so it stays small and only
// imports the date and number helpers. Every amount comes from the backend
// (mojelektro_plus/billing); this file formats and lays them out.

import { addDays, addMonths, ljubljanaToday, monthStart } from "./dates.js";
import { escapeHtml as e, formatDay, numberFormatter } from "./format.js";

const DOMAIN = "mojelektro_plus";
const TAG = "mojelektro-plus-card";
const PANEL_PATH = "/moj-elektro";
const REFRESH_MS = 15 * 60 * 1000;
// The day dialog is shared with the sidebar page and loaded only when a day
// is opened, from next to this file (same cache key), so the card stays small.
const DAY_DIALOG_TAG = "mojelektro-plus-day-dialog";
const DAY_DIALOG_FILE = "mojelektro-day.js";

const STRINGS = {
  en: {
    name: "Moj Elektro: this month",
    description: "This month's electricity cost so far, the projected bill, daily costs and the current price.",
    title: "Electricity",
    soFar: "So far",
    projected: "Projected bill",
    through: "data through {date}",
    vsPrevious: "{pct} vs last month",
    estimate: "Estimate",
    ofProjected: "{pct} of the projected bill",
    dailyCost: "Daily cost incl. VAT, energy-dependent charges",
    notPriced: "not priced",
    consumption: "Consumption",
    priceNow: "Price now",
    block: "block {n}",
    effective: "Effective price",
    allCharges: "all charges",
    missing: "Some prices are missing, so totals are not shown.",
    stale: "Prices could not be refreshed for over a week.",
    fallback: "Prices could not be refreshed; calculated with prices from {date}.",
    error: "Costs could not be calculated.",
    noData: "No readings this month yet. Moj Elektro publishes them with a delay.",
    billingOff: "Electricity costs are off. Turn on Electricity billing in the integration's options.",
    noMeter: "No Moj Elektro Plus meter found.",
    loading: "Loading…",
    details: "Details",
    delayed: "Delayed data, not live",
    entry: "Meter",
    titleLabel: "Title",
    bill: "Bill",
    costSoFar: "Cost so far",
    averageDaily: "Average per day",
    energyOnly: "energy-dependent",
    coverage: "Readings",
    daysComplete: "{n} of {total} days",
    previousMonth: "Previous month",
    actual: "Your bill {amount}",
    actualDiff: "{diff} vs calculated",
    actualMatches: "matches",
    nextMonth: "Next month",
    noMonthData: "No readings for this month.",
    missingFor: "Totals need {list}.",
    missingHint: "Add them in the integration's Electricity billing options.",
    need_supplier_tariff: "supplier prices",
    need_dynamic_prices: "market prices",
    need_network_tariff: "the network tariff",
    need_network_blocks: "time blocks",
    need_contributions: "contributions and excise duty",
    need_vat: "VAT",
    need_contracted_power: "your contracted power",
    need_contribution_power: "the contribution billing power",
    dailyKwh: "Daily consumption",
    projectedUse: "Projected use",
    ofProjectedUse: "{pct} of the projected use",
    supplierEnergy: "Supplier energy",
    supplierPrice: "Supplier price",
    exclVat: "excl. VAT",
    inclVat: "incl. VAT",
    monthAverage: "month average, excl. VAT",
    yourBill: "Your bill",
    onYourBill: "{price} €/kWh on your bill",
    perDay: "complete days",
    averageShort: "avg",
  },
  sl: {
    name: "Moj Elektro: ta mesec",
    description: "Strošek elektrike ta mesec do zdaj, napoved računa, dnevni stroški in trenutna cena.",
    title: "Elektrika",
    soFar: "Do zdaj",
    projected: "Napoved računa",
    through: "podatki do {date}",
    vsPrevious: "{pct} glede na prejšnji mesec",
    estimate: "Ocena",
    ofProjected: "{pct} napovedanega računa",
    dailyCost: "Dnevni strošek z DDV, postavke odvisne od porabe",
    notPriced: "brez cene",
    consumption: "Poraba",
    priceNow: "Cena zdaj",
    block: "blok {n}",
    effective: "Povprečna cena",
    allCharges: "vse postavke",
    missing: "Nekatere cene manjkajo, zato zneski niso prikazani.",
    stale: "Cen več kot teden dni ni bilo mogoče osvežiti.",
    fallback: "Cen ni bilo mogoče osvežiti; izračun s cenami z dne {date}.",
    error: "Stroškov ni bilo mogoče izračunati.",
    noData: "Ta mesec še ni meritev. Moj Elektro jih objavi z zamikom.",
    billingOff: "Stroški elektrike so izklopljeni. Vklopite obračun elektrike v možnostih integracije.",
    noMeter: "Ni najdenega števca Moj Elektro Plus.",
    loading: "Nalaganje …",
    details: "Podrobnosti",
    delayed: "Podatki z zamikom, ne v živo",
    entry: "Števec",
    titleLabel: "Naslov",
    bill: "Račun",
    costSoFar: "Strošek do zdaj",
    averageDaily: "Povprečno na dan",
    energyOnly: "odvisno od porabe",
    coverage: "Meritve",
    daysComplete: "{n} od {total} dni",
    previousMonth: "Prejšnji mesec",
    actual: "Vaš račun {amount}",
    actualDiff: "{diff} glede na izračun",
    actualMatches: "se ujema",
    nextMonth: "Naslednji mesec",
    noMonthData: "Za ta mesec ni meritev.",
    missingFor: "Za zneske manjka: {list}.",
    missingHint: "Dodajte v možnostih obračuna elektrike v integraciji.",
    need_supplier_tariff: "cene dobavitelja",
    need_dynamic_prices: "borzne cene",
    need_network_tariff: "omrežnina",
    need_network_blocks: "časovni bloki",
    need_contributions: "prispevki in trošarina",
    need_vat: "DDV",
    need_contracted_power: "dogovorjena moč",
    need_contribution_power: "obračunska moč za prispevek",
    dailyKwh: "Dnevna poraba",
    projectedUse: "Napoved porabe",
    ofProjectedUse: "{pct} napovedane porabe",
    supplierEnergy: "Energija dobavitelja",
    supplierPrice: "Cena dobavitelja",
    exclVat: "brez DDV",
    inclVat: "z DDV",
    monthAverage: "povprečje meseca, brez DDV",
    yourBill: "Vaš račun",
    onYourBill: "{price} €/kWh po vašem računu",
    perDay: "celi dnevi",
    averageShort: "povpr.",
  },
};

export function cardStrings(lang) {
  const dict = STRINGS[String(lang || "").toLowerCase().startsWith("sl") ? "sl" : "en"];
  return (key, vars = {}) =>
    String(dict[key] ?? STRINGS.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

const STYLES = `
:host { display: block; container-type: inline-size; }
ha-card, .card { display: block; height: 100%; padding: 16px; box-sizing: border-box; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: -4px -4px 12px 0; }
.nav { display: flex; align-items: center; gap: 2px; min-width: 0; }
.nav .month {
  font-size: 14px; color: var(--primary-text-color); min-width: 7.5em; text-align: center;
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
.nav button {
  display: inline-grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%;
  background: none; color: var(--primary-text-color); cursor: pointer; font: inherit;
}
.nav button:hover:not(:disabled) { background: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06); }
.nav button:disabled { color: var(--disabled-text-color, #bdbdbd); cursor: default; }
.nav button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 0; }
.nav svg { width: 22px; height: 22px; fill: currentColor; }
.foot { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.foot[hidden] { display: none; }
.title { margin: 0; font-size: 16px; font-weight: 500; color: var(--primary-text-color); }
.title span { color: var(--secondary-text-color); font-weight: 400; }
.link {
  font: inherit; font-size: 13px; color: var(--primary-color); text-decoration: none;
  border-radius: 4px; padding: 2px 4px; margin: -2px -4px;
}
.link:hover { text-decoration: underline; text-underline-offset: 3px; }
.link:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
.figures { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 20px; }
.label { font-size: 13px; color: var(--secondary-text-color); }
.value {
  font-size: 32px; line-height: 1.15; margin-top: 2px; color: var(--primary-text-color);
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
.projected .value { color: var(--secondary-text-color); }
.value small { font-size: 0.45em; color: var(--secondary-text-color); }
.qty { font-size: 14px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
.qty.actual { --me-actual: var(--mojelektro-actual-color, #26a69a); margin-top: 2px; }
.qty.actual .mark { display: inline-block; width: 8px; height: 8px; border-radius: 2px; background: var(--me-actual); margin-right: 6px; vertical-align: 1px; }
.qty.actual .amount { color: var(--me-actual); font-weight: 500; }
.diff.more { color: var(--error-color, #db4437); }
.diff.less, .diff.match { color: var(--success-color, #43a047); }
.sub { font-size: 12px; color: var(--secondary-text-color); margin-top: 3px; }
.pill {
  display: inline-block; padding: 1px 8px; border-radius: 9px; font-size: 11px; font-weight: 500;
  color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.22);
  margin-right: 4px; vertical-align: 1px;
}
.share-text { margin-top: 4px; font-size: 12px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
.meter { margin: 14px 0 4px; height: 6px; border-radius: 3px; background: var(--divider-color, rgba(0,0,0,.12)); overflow: hidden; }
.meter span { display: block; height: 100%; border-radius: 3px; background: var(--energy-grid-consumption-color, #488fc2); }
.bars { margin-top: 14px; position: relative; }
.plot {
  display: flex; align-items: flex-end; gap: 2px; height: 72px; border-radius: 4px;
  outline: none; touch-action: pan-y;
}
.plot:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 4px; }
.col { flex: 1 1 0; min-width: 0; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
.col .bar { display: block; width: 100%; border-radius: 3px 3px 0 0; transition: opacity 0.15s ease-out; background: var(--energy-grid-consumption-color, #488fc2); }
.col .bar.gap { height: 6px; background: var(--disabled-text-color, #bdbdbd); }
.col .bar.day { height: 2px; border-radius: 1px; background: var(--disabled-text-color, #bdbdbd); opacity: 0.35; }
.col[data-i] { cursor: pointer; }
.plot { position: relative; }
.plot:has(.col.active) .col:not(.active) .bar { opacity: 0.45; }
.avg {
  position: absolute; left: 0; right: 0; height: 0; z-index: 1; pointer-events: none;
  border-top: 1px dashed rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.5);
}
.avg span {
  position: absolute; right: 0; bottom: 2px; padding: 0 4px; border-radius: 4px;
  font-size: 10px; line-height: 14px; font-weight: 500; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: var(--primary-text-color); background: var(--ha-card-background, var(--card-background-color, #fff));
}
/* kWh per day above each bar: only where the bars are wide enough to read. */
.col .kwh {
  display: none; font-size: 10px; line-height: 12px; margin-bottom: 2px; white-space: nowrap;
  color: var(--secondary-text-color); font-variant-numeric: tabular-nums;
}
@container (min-width: 620px) { .col .kwh { display: block; } }
.tip {
  position: absolute; bottom: calc(100% + 4px); transform: translateX(-50%); z-index: 1;
  padding: 5px 9px; border-radius: 6px; font-size: 12px; white-space: nowrap; pointer-events: none;
  background: var(--card-background-color, #fff); color: var(--primary-text-color);
  border: 1px solid var(--divider-color, rgba(0,0,0,.12));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18); font-variant-numeric: tabular-nums;
}
.tip[hidden] { display: none; }
.axis { display: flex; justify-content: space-between; font-size: 11px; color: var(--secondary-text-color); margin-top: 4px; font-variant-numeric: tabular-nums; }
.facts {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 14px 0 0; padding-top: 12px;
  border-top: 1px solid var(--divider-color, rgba(0,0,0,.12));
}
.facts dt { font-size: 12px; color: var(--secondary-text-color); }
.facts dd { margin: 2px 0 0; font-size: 15px; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
.facts small { font-size: 12px; color: var(--secondary-text-color); }
.note { margin: 0; font-size: 13px; color: var(--secondary-text-color); }
.info {
  margin: 0 0 14px; padding: 8px 10px; border-radius: 6px; font-size: 13px; line-height: 1.4;
  color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.12);
}
.info span { color: var(--secondary-text-color); }
.qty .amount { color: var(--primary-text-color); }
.value.actual { color: var(--mojelektro-actual-color, #26a69a); }
.warn { margin: 0 0 12px; font-size: 13px; color: var(--error-color, #db4437); }
.foot { margin: 10px 0 0; font-size: 11px; color: var(--secondary-text-color); }
.loading { opacity: 0.55; transition: opacity 0.2s ease-out; }
@media (prefers-reduced-motion: reduce) { .loading, .col .bar { transition: none; } }
@container (max-width: 300px) { .value { font-size: 26px; } .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`;

function money(lang, value) {
  return value == null ? "—" : `${numberFormatter(lang, 2, 2)(value)} €`;
}

/** Whether focus came from the keyboard (true where the browser cannot tell). */
function keyboardFocus(el) {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
}

function listText(lang, items) {
  try {
    return new Intl.ListFormat(lang, { type: "conjunction" }).format(items);
  } catch {
    return items.join(", ");
  }
}

function pct(lang, value) {
  return `${value > 0 ? "+" : ""}${numberFormatter(lang, 1)(value)} %`;
}

/**
 * One bar per day of the month: `value` is the day's cost (null when it has
 * readings but no price, undefined when it has no readings yet) and `kwh` its
 * consumption.
 */
export function dailyBars(days, first, last) {
  const byDay = new Map((days || []).map((d) => [d.date, d]));
  const out = [];
  for (let day = first; day <= last; day = addDays(day, 1)) {
    const d = byDay.get(day);
    out.push({ date: day, value: d ? d.variable_incl_vat : undefined, kwh: d ? d.kwh : undefined, complete: !!d?.complete });
  }
  return out;
}

/** Tooltip text for one day; empty for days without readings. */
export function dayText(lang, t, bar, byKwh = false) {
  if (!bar || bar.value === undefined) return "";
  const date = formatDay(lang, bar.date, { weekday: "short", day: "numeric", month: "short" });
  const kwh = bar.kwh == null ? "" : `${numberFormatter(lang, 1, 1)(bar.kwh)} kWh`;
  // Without prices for the month the bars are kWh; "not priced" on every day adds nothing.
  if (byKwh && bar.value === null) return `${date}: ${kwh || t("notPriced")}`;
  const cost = bar.value === null ? t("notPriced") : money(lang, bar.value);
  return `${date}: ${cost}${kwh ? ` · ${kwh}` : ""}`;
}

/** The card shows kWh instead of € when the month's prices are incomplete. */
function byKwh(billing) {
  return billing?.period?.total == null;
}

function barsHtml(lang, t, bars, kwhMode = false) {
  if (!bars.length) return "";
  if (kwhMode) bars = bars.map((b) => (b.value === undefined ? b : { ...b, value: b.kwh ?? null }));
  const max = Math.max(...bars.map((b) => b.value || 0), 0.01);
  const label = numberFormatter(lang, 0);
  // Heights are shares of the space under the kWh labels, so the tallest day
  // reaches the top and no bar is cut off.
  const height = (v) => `calc((100% - 14px) * ${(v / max).toFixed(4)})`;
  const full = bars.filter((b) => b.complete && b.value != null);
  const avg = full.length > 1 ? full.reduce((sum, b) => sum + b.value, 0) / full.length : null;
  const avgText = avg == null ? "" : kwhMode ? `${numberFormatter(lang, 1, 1)(avg)} kWh` : money(lang, avg);
  const avgLine =
    avg == null
      ? ""
      : `<div class="avg" style="bottom:${height(avg)}" aria-hidden="true"><span>${e(t("averageShort"))} ${e(avgText)}</span></div>`;
  return avgLine + bars
    .map((b, i) => {
      if (b.value === undefined) return `<div class="col"><span class="bar day"></span></div>`;
      const kwh = b.kwh == null || kwhMode ? "" : `<span class="kwh">${e(label(b.kwh))}</span>`;
      if (b.value === null) return `<div class="col" data-i="${i}">${kwh}<span class="bar gap"></span></div>`;
      return `<div class="col" data-i="${i}">${kwh}<span class="bar" style="height:max(3px, ${height(b.value)})"></span></div>`;
    })
    .join("");
}

/** The first and last day of the month that starts on `first`. */
function monthEnd(first) {
  return addDays(addMonths(first, 1), -1);
}

function previousTotal(billing, first) {
  const prev = addMonths(first, -1).slice(0, 7);
  return (billing.months || []).find((b) => b.month === prev)?.total ?? null;
}

/**
 * Render the card body from the meter and the billing result of one month.
 * Exported for tests; the element below only fetches and calls it.
 */
export function renderCardBody({ lang, t, meter, billing, error }) {
  if (error) return `<p class="warn" role="alert">${e(error)}</p>`;
  if (meter === null) return `<p class="note">${e(t("noMeter"))}</p>`;
  if (!meter) return `<p class="note" role="status">${e(t("loading"))}</p>`;
  if (!meter.billing_enabled) return `<p class="note">${e(t("billingOff"))}</p>`;
  if (!billing) return `<p class="note" role="status">${e(t("loading"))}</p>`;
  const period = billing.period;
  const snap = billing.snapshot || {};
  if (!period) return `<p class="note">${e(t(billing.current ? "noData" : "noMonthData"))}</p>`;

  if (byKwh(billing)) return renderEnergyBody({ lang, t, billing, snap, period });

  const current = period.kind === "month_to_date";
  const forecast = current ? snap.forecast?.bill : null;
  const kwh = numberFormatter(lang, 1, 1);
  const price = numberFormatter(lang, 4, 4);
  const qty = (value) => (value != null ? `<div class="qty">${kwh(value)} kWh</div>` : "");
  const fallbackFrom = billing.tariff?.fallback_from;
  const banner = period.missing?.length
    ? t("missing")
    : fallbackFrom && period.data_last > fallbackFrom
      ? t("fallback", { date: formatDay(lang, fallbackFrom, { day: "numeric", month: "long" }) })
      : snap.status === "stale_prices" && current
      ? t("stale")
      : snap.status === "error"
        ? t("error")
        : "";

  const through =
    period.data_last && period.data_last < monthEnd(period.first)
      ? t("through", { date: formatDay(lang, period.data_last, { day: "numeric", month: "long" }) })
      : "";
  let change = current ? snap.change_vs_previous : null;
  if (!current) {
    const prev = previousTotal(billing, period.first);
    if (prev && period.total != null) change = (period.total / prev - 1) * 100;
  }
  const changeText = change != null ? t("vsPrevious", { pct: pct(lang, change) }) : "";

  const first = period.first;
  const last = monthEnd(first);
  const bars = dailyBars(billing.days, first, last);
  const priced = (billing.days || []).filter((d) => d.complete && d.variable_incl_vat != null);
  const daily =
    priced.length && !(billing.days || []).some((d) => d.complete && d.variable_incl_vat == null)
      ? priced.reduce((sum, d) => sum + d.variable_incl_vat, 0) / priced.length
      : null;

  let figures;
  let extra = "";
  let facts;
  if (current) {
    const share =
      period.total != null && forecast?.total ? Math.min(100, Math.max(0, (period.total / forecast.total) * 100)) : null;
    const prices = billing.current_prices || {};
    figures = `
      <div class="sofar">
        <div class="label">${e(t("soFar"))}</div>
        <div class="value">${e(money(lang, period.total))}</div>
        ${qty(period.kwh)}
        <div class="sub">${e(through)}</div>
      </div>
      <div class="projected">
        <div class="label">${e(t("projected"))}</div>
        <div class="value">${e(money(lang, forecast?.total))}</div>
        ${qty(snap.forecast?.projected_kwh)}
        <div class="sub"><span class="pill">${e(t("estimate"))}</span>${e(changeText)}</div>
      </div>`;
    if (share != null) {
      const shareText = t("ofProjected", { pct: `${numberFormatter(lang, 0)(share)} %` });
      extra = `<div class="meter" role="img" aria-label="${e(shareText)}"><span style="width:${share.toFixed(1)}%"></span></div><div class="share-text" aria-hidden="true">${e(shareText)}</div>`;
    }
    facts = `
      <div><dt>${e(t("averageDaily"))}</dt><dd>${e(money(lang, daily))}<div class="sub">${e(t("energyOnly"))}</div></dd></div>
      <div><dt>${e(t("priceNow"))}</dt><dd>${
        prices.total_variable_incl_vat != null ? `${price(prices.total_variable_incl_vat)} <small>€/kWh</small>` : "—"
      }${prices.block ? `<div class="sub">${e(t("block", { n: prices.block }))}</div>` : ""}</dd></div>
      <div><dt>${e(t("effective"))}</dt><dd>${
        period.effective_price != null ? `${price(period.effective_price)} <small>€/kWh</small>` : "—"
      }<div class="sub">${e(t("allCharges"))}</div></dd></div>`;
  } else {
    const complete = period.kind === "month";
    const actual = complete ? (billing.actual_bills?.[first.slice(0, 7)] ?? null) : null;
    let actualLine = "";
    if (actual != null) {
      const diff = period.total != null ? Math.round((actual - period.total) * 100) / 100 : null;
      const diffText =
        diff == null
          ? ""
          : diff === 0
            ? t("actualMatches")
            : t("actualDiff", {
                diff: `${diff > 0 ? "+" : "−"}${numberFormatter(lang, 2, 2)(Math.abs(diff))} €`,
              });
      const kind = diff == null ? "" : diff > 0 ? "more" : diff < 0 ? "less" : "match";
      actualLine = `<div class="qty actual"><span class="mark" aria-hidden="true"></span><span class="amount">${e(
        t("actual", { amount: money(lang, actual) }),
      )}</span>${diffText ? ` · <span class="diff ${kind}">${e(diffText)}</span>` : ""}</div>`;
    }
    figures = `
      <div class="sofar">
        <div class="label">${e(t(complete ? "bill" : "costSoFar"))}</div>
        <div class="value">${e(money(lang, period.total))}</div>
        ${actualLine}
        <div class="sub">${e([through, changeText].filter(Boolean).join(" · "))}</div>
      </div>
      <div class="projected">
        <div class="label">${e(t("consumption"))}</div>
        <div class="value">${kwh(period.kwh)} <small>kWh</small></div>
        <div class="sub">${e(t("daysComplete", { n: period.complete_days ?? 0, total: period.days ?? 0 }))}</div>
      </div>`;
    facts = `
      <div><dt>${e(t("averageDaily"))}</dt><dd>${e(money(lang, daily))}<div class="sub">${e(t("energyOnly"))}</div></dd></div>
      <div><dt>${e(t("effective"))}</dt><dd>${
        period.effective_price != null ? `${price(period.effective_price)} <small>€/kWh</small>` : "—"
      }<div class="sub">${e(t("allCharges"))}</div></dd></div>
      <div><dt>${e(t("coverage"))}</dt><dd>${numberFormatter(lang, 1)(period.coverage)} <small>%</small></dd></div>`;
  }

  return layout({ lang, t, banner: banner ? `<p class="warn" role="status">${e(banner)}</p>` : "", figures, extra, bars, facts });
}

function layout({ lang, t, banner, figures, extra, bars, facts, kwhMode = false }) {
  const first = bars[0]?.date;
  const last = bars[bars.length - 1]?.date;
  return `
    ${banner}
    <div class="figures">${figures}</div>
    ${extra}
    <div class="bars">
      <div class="plot" tabindex="0" role="group" aria-label="${e(t(kwhMode ? "dailyKwh" : "dailyCost"))}" aria-describedby="tip">${barsHtml(lang, t, bars, kwhMode)}</div>
      <div class="tip" id="tip" role="status" hidden></div>
      <div class="axis"><span>${e(formatDay(lang, first))}</span><span>${e(formatDay(lang, last))}</span></div>
    </div>
    <dl class="facts">${facts}</dl>`;
}

/**
 * The month when its bill cannot be priced: consumption leads, and whatever
 * is known for sure (the supplier price and the energy it adds, the user's
 * own bill) is shown with what it covers. Nothing is estimated here.
 */
function renderEnergyBody({ lang, t, billing, snap, period }) {
  const current = period.kind === "month_to_date";
  const first = period.first;
  const last = monthEnd(first);
  const bars = dailyBars(billing.days, first, last);
  const kwh = numberFormatter(lang, 1, 1);
  const price = numberFormatter(lang, 4, 4);
  const fact = (label, value, sub) =>
    `<div><dt>${e(label)}</dt><dd>${value}${sub ? `<div class="sub">${e(sub)}</div>` : ""}</dd></div>`;

  const needs = (period.missing || []).map((code) => {
    const label = t(`need_${code}`);
    return label === `need_${code}` ? code : label;
  });
  const banner =
    snap.status === "error"
      ? `<p class="warn" role="status">${e(t("error"))}</p>`
      : `<p class="info" role="status">${e(needs.length ? t("missingFor", { list: listText(lang, needs) }) : t("missing"))} <span>${e(t("missingHint"))}</span></p>`;

  // Supplier energy is its own line on the bill: known whenever its price is.
  const supplier = period.categories?.supplier_energy ?? null;
  const supplierLine =
    supplier != null
      ? `<div class="qty">${e(t("supplierEnergy"))} <span class="amount">${e(money(lang, supplier))}</span> ${e(t("exclVat"))}</div>`
      : "";
  const full = (billing.days || []).filter((d) => d.complete && d.kwh != null);
  const perDay = full.length ? full.reduce((sum, d) => sum + d.kwh, 0) / full.length : null;
  const avgFact = fact(t("averageDaily"), perDay != null ? `${kwh(perDay)} <small>kWh</small>` : "—", t("perDay"));
  const coverageFact = fact(t("coverage"), `${numberFormatter(lang, 1)(period.coverage ?? 0)} <small>%</small>`);

  let figures;
  let extra = "";
  let priceFact = "";
  if (current) {
    const projected = snap.forecast?.projected_kwh;
    const through =
      period.data_last && period.data_last < last
        ? t("through", { date: formatDay(lang, period.data_last, { day: "numeric", month: "long" }) })
        : "";
    figures = `
      <div class="sofar">
        <div class="label">${e(t("soFar"))}</div>
        <div class="value">${kwh(period.kwh)} <small>kWh</small></div>
        ${supplierLine}
        <div class="sub">${e(through)}</div>
      </div>
      ${
        projected != null
          ? `<div class="projected">
        <div class="label">${e(t("projectedUse"))}</div>
        <div class="value">${kwh(projected)} <small>kWh</small></div>
        <div class="sub"><span class="pill">${e(t("estimate"))}</span></div>
      </div>`
          : ""
      }`;
    if (projected) {
      const share = Math.min(100, Math.max(0, (period.kwh / projected) * 100));
      const shareText = t("ofProjectedUse", { pct: `${numberFormatter(lang, 0)(share)} %` });
      extra = `<div class="meter" role="img" aria-label="${e(shareText)}"><span style="width:${share.toFixed(1)}%"></span></div><div class="share-text" aria-hidden="true">${e(shareText)}</div>`;
    }
    const prices = billing.current_prices || {};
    const rate = prices.supplier_incl_vat ?? prices.supplier_excl_vat;
    if (rate != null) {
      const sub = [prices.supplier_period?.toUpperCase(), t(prices.supplier_incl_vat != null ? "inclVat" : "exclVat")];
      priceFact = fact(t("supplierPrice"), `${price(rate)} <small>€/kWh</small>`, sub.filter(Boolean).join(" · "));
    }
  } else {
    const actual = period.kind === "month" ? (billing.actual_bills?.[first.slice(0, 7)] ?? null) : null;
    let right = "";
    if (actual != null)
      right = `<div class="projected">
        <div class="label">${e(t("yourBill"))}</div>
        <div class="value actual">${e(money(lang, actual))}</div>
        ${period.kwh ? `<div class="sub">${e(t("onYourBill", { price: price(actual / period.kwh) }))}</div>` : ""}
      </div>`;
    else if (supplier != null)
      right = `<div class="projected">
        <div class="label">${e(t("supplierEnergy"))}</div>
        <div class="value">${e(money(lang, supplier))}</div>
        <div class="sub">${e(t("exclVat"))}</div>
      </div>`;
    figures = `
      <div class="sofar">
        <div class="label">${e(t("consumption"))}</div>
        <div class="value">${kwh(period.kwh)} <small>kWh</small></div>
        ${actual != null ? supplierLine : ""}
        <div class="sub">${e(t("daysComplete", { n: period.complete_days ?? 0, total: period.days ?? 0 }))}</div>
      </div>
      ${right}`;
    if (supplier != null && period.kwh)
      priceFact = fact(t("supplierPrice"), `${price(supplier / period.kwh)} <small>€/kWh</small>`, t("monthAverage"));
  }
  const facts = [avgFact, priceFact, coverageFact].filter(Boolean).join("");
  return layout({ lang, t, banner, figures, extra, bars, facts, kwhMode: true });
}

const CHEVRON_LEFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 16.58 10.83 12l4.58-4.59L14 6l-6 6 6 6z"/></svg>';
const CHEVRON_RIGHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.59 16.58 13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>';

class MojElektroPlusCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._meter = undefined;
    this._billing = null;
    this._error = null;
    this._loadedAt = 0;
    this._month = null; // null: the current month, following the calendar
    this._seq = 0;
    this._busy = false;
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entry_id", selector: { config_entry: { integration: DOMAIN } } },
        { name: "title", selector: { text: {} } },
      ],
      computeLabel: (schema, _data, hass) => {
        const t = cardStrings(hass?.locale?.language || hass?.language);
        return schema.name === "entry_id" ? t("entry") : t("titleLabel");
      },
    };
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config) {
    this._config = { ...(config || {}) };
    this._meter = undefined;
    this._billing = null;
    this._loadedAt = 0;
    this._month = null;
    this._render();
    if (this._hass) this._load();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first || Date.now() - this._loadedAt > REFRESH_MS) this._load();
  }

  getCardSize() {
    return 5;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  connectedCallback() {
    this._subscribe();
  }

  disconnectedCallback() {
    this._dayDialog?.close();
    this._unsub?.();
    this._unsub = null;
  }

  async _subscribe() {
    if (this._unsub || !this._hass?.connection) return;
    try {
      this._unsub = await this._hass.connection.subscribeMessage(() => this._load(), { type: `${DOMAIN}/subscribe` });
    } catch {
      // Older or restarting backend: the periodic refresh still applies.
    }
  }

  get _lang() {
    return this._hass?.locale?.language || this._hass?.language || "en";
  }

  get _currentMonth() {
    return monthStart(ljubljanaToday());
  }

  get _shownMonth() {
    return this._month || this._currentMonth;
  }

  /** Earliest month to step back to: the oldest month with a bill, else the API limit. */
  get _firstMonth() {
    const months = this._billing?.months;
    if (months?.length) return `${months[0].month}-01`;
    const earliest = this._meter?.earliest_allowed;
    return earliest ? monthStart(earliest) : this._currentMonth;
  }

  /** The bars of the shown month, for the tooltip. */
  get _bars() {
    const period = this._billing?.period;
    return period ? dailyBars(this._billing.days, period.first, monthEnd(period.first)) : [];
  }

  _bindPlot() {
    const plot = this.shadowRoot.querySelector(".plot");
    if (!plot) return;
    this._active = null;
    plot.addEventListener("pointermove", (ev) => {
      // Touch has no hover: changing the card under a finger makes iOS treat
      // the tap as a hover and drop the click, so a tap opens the day instead.
      if (ev.pointerType === "touch") return;
      const col = ev.target.closest?.(".col[data-i]");
      if (col) this._showDay(Number(col.dataset.i));
    });
    plot.addEventListener("pointerleave", () => this._showDay(null));
    plot.addEventListener("blur", () => this._showDay(null));
    plot.addEventListener("focus", () => {
      // Only keyboard focus picks a day; a tap focuses the plot too.
      if (this._active == null && keyboardFocus(plot)) this._showDay(this._lastWithData());
    });
    plot.addEventListener("keydown", (ev) => this._onPlotKey(ev));
    plot.addEventListener("click", (ev) => {
      const col = ev.target.closest?.(".col[data-i]");
      if (col) this._openDay(Number(col.dataset.i));
    });
  }

  /** Open the day's 15-minute values in the shared dialog. */
  async _openDay(i) {
    const bar = this._bars[i];
    if (!bar || bar.value === undefined || !this._meter) return;
    try {
      if (!customElements.get(DAY_DIALOG_TAG)) {
        const here = new URL(import.meta.url);
        await import(/* @vite-ignore */ new URL(`${DAY_DIALOG_FILE}${here.search}`, here).href);
      }
    } catch {
      return; // Without the dialog the tooltip still shows the day.
    }
    this._dayDialog?.close();
    const dialog = document.createElement(DAY_DIALOG_TAG);
    dialog.addEventListener("closed", () => {
      if (this._dayDialog === dialog) this._dayDialog = null;
      this.shadowRoot.querySelector(".plot")?.focus({ preventScroll: true });
    });
    this._dayDialog = dialog;
    dialog.open({ hass: this._hass, meter: this._meter, date: bar.date, narrow: window.innerWidth < 720 });
  }

  _lastWithData() {
    const bars = this._bars;
    for (let i = bars.length - 1; i >= 0; i--) if (bars[i].value !== undefined) return i;
    return null;
  }

  _onPlotKey(ev) {
    const bars = this._bars;
    const withData = bars.map((b, i) => (b.value === undefined ? -1 : i)).filter((i) => i >= 0);
    if (!withData.length) return;
    const pos = withData.indexOf(this._active);
    let next;
    if (ev.key === "ArrowRight") next = withData[Math.min(withData.length - 1, pos + 1)];
    else if (ev.key === "ArrowLeft") next = withData[pos < 0 ? withData.length - 1 : Math.max(0, pos - 1)];
    else if (ev.key === "Home") next = withData[0];
    else if (ev.key === "End") next = withData.at(-1);
    else if (ev.key === "Escape") next = null;
    else if ((ev.key === "Enter" || ev.key === " ") && this._active != null) {
      ev.preventDefault();
      this._openDay(this._active);
      return;
    } else return;
    ev.preventDefault();
    this._showDay(next);
  }

  /** Show one day's cost and consumption above its bar, without re-rendering. */
  _showDay(i) {
    const root = this.shadowRoot;
    const tip = root.querySelector(".tip");
    const plot = root.querySelector(".plot");
    if (!tip || !plot) return;
    root.querySelector(".col.active")?.classList.remove("active");
    const bar = i == null ? null : this._bars[i];
    const text = dayText(this._lang, cardStrings(this._lang), bar, byKwh(this._billing));
    this._active = text ? i : null;
    if (!text) {
      tip.hidden = true;
      return;
    }
    const col = plot.querySelector(`.col[data-i="${i}"]`);
    col?.classList.add("active");
    tip.textContent = text;
    tip.hidden = false;
    // Centre over the bar, kept inside the card.
    const width = plot.clientWidth || 1;
    const centre = col ? col.offsetLeft + col.offsetWidth / 2 : width / 2;
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(Math.max(centre, half), Math.max(half, width - half))}px`;
  }

  _onClick(ev) {
    const nav = ev.target.closest?.("button[data-step]");
    if (nav && !nav.disabled) {
      const next = addMonths(this._shownMonth, Number(nav.dataset.step));
      this._month = next >= this._currentMonth ? null : next;
      // The card re-renders: keep keyboard focus on the arrow that was used.
      // Not after a tap or click (detail > 0): focusing would scroll the page.
      this._restoreFocus = ev.detail === 0 ? nav.dataset.step : null;
      this._load();
      return;
    }
    const link = ev.target.closest?.("a.link");
    if (link) {
      ev.preventDefault();
      history.pushState(null, "", PANEL_PATH);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    }
  }

  async _load() {
    if (!this._hass) return;
    const seq = ++this._seq;
    this._busy = true;
    this._loadedAt = Date.now();
    if (this._billing) this._render();
    let meter = this._meter;
    let billing = null;
    let error = null;
    try {
      const { meters } = await this._hass.callWS({ type: `${DOMAIN}/meters` });
      meter =
        meters.find((m) => m.entry_id === this._config.entry_id) ||
        meters.find((m) => m.billing_enabled) ||
        meters[0] ||
        null;
      if (meter?.billing_enabled) {
        const start = this._shownMonth;
        const current = start === this._currentMonth;
        const latest = meter.latest_day;
        const end = latest && latest < monthEnd(start) ? latest : monthEnd(start);
        const hasData = latest && latest >= start;
        const result = await this._hass.callWS({
          type: `${DOMAIN}/billing`,
          entry_id: meter.entry_id,
          start,
          end: hasData ? end : start,
        });
        billing = result.enabled ? { ...result, current } : null;
        if (billing && !hasData) billing.period = null;
      }
    } catch (err) {
      error = err?.message || String(err);
    }
    if (seq !== this._seq) return;
    this._meter = meter;
    this._billing = billing;
    this._error = error;
    this._busy = false;
    this._render();
    this._subscribe();
  }

  _render() {
    const t = cardStrings(this._lang);
    const lang = this._lang;
    const shown = this._shownMonth;
    const title = this._config.title || t("title");
    const body = renderCardBody({ lang, t, meter: this._meter, billing: this._billing, error: this._error });
    const hasPanel = !!this._hass?.panels?.["moj-elektro"];
    const canNavigate = !!this._meter?.billing_enabled;
    const prevOff = !canNavigate || shown <= this._firstMonth;
    const nextOff = !canNavigate || shown >= this._currentMonth;
    const monthLabel = formatDay(lang, shown, { month: "long", year: "numeric" });
    // Build the card once and update its parts. Replacing the whole card made
    // it collapse for a moment, and when it is the last card on a dashboard
    // the page then scrolled up by its height (seen in the iOS app).
    if (!this._parts) {
      this.shadowRoot.innerHTML = `<style>${STYLES}</style>
        <ha-card><div class="head"></div><div class="body"></div><p class="foot"></p></ha-card>`;
      const q = (sel) => this.shadowRoot.querySelector(sel);
      this._parts = { head: q(".head"), body: q(".body"), foot: q(".foot") };
    }
    const { head, body: bodyEl, foot } = this._parts;
    // Hold the height while a month loads, so the page under it stays put.
    if (this._busy && this.offsetHeight) this.style.minHeight = `${this.offsetHeight}px`;
    else this.style.minHeight = "";
    // The title and arrows stay the same elements; only their state changes.
    const headKey = `${title}|${canNavigate}|${lang}`;
    if (this._headKey !== headKey) {
      this._headKey = headKey;
      head.innerHTML = `
          <h2 class="title">${e(title)}</h2>
          ${
            canNavigate
              ? `<div class="nav">
            <button type="button" data-step="-1" aria-label="${e(t("previousMonth"))}" title="${e(t("previousMonth"))}">${CHEVRON_LEFT}</button>
            <span class="month" aria-live="polite"></span>
            <button type="button" data-step="1" aria-label="${e(t("nextMonth"))}" title="${e(t("nextMonth"))}">${CHEVRON_RIGHT}</button>
          </div>`
              : ""
          }`;
    }
    const month = head.querySelector(".month");
    if (month && month.textContent !== monthLabel) month.textContent = monthLabel;
    const [prev, next] = head.querySelectorAll("button[data-step]");
    if (prev) prev.disabled = prevOff;
    if (next) next.disabled = nextOff;
    bodyEl.className = `body${this._busy && this._billing ? " loading" : ""}`;
    bodyEl.innerHTML = body;
    foot.hidden = !canNavigate;
    foot.innerHTML = canNavigate
      ? `<span>${e(t("delayed"))}</span>${hasPanel ? `<a class="link" href="${PANEL_PATH}">${e(t("details"))}</a>` : ""}`
      : "";
    this._bindPlot();
    if (this._restoreFocus) {
      const buttons = [...this.shadowRoot.querySelectorAll("button[data-step]")];
      const same = buttons.find((b) => b.dataset.step === this._restoreFocus && !b.disabled);
      (same || buttons.find((b) => !b.disabled))?.focus({ preventScroll: true });
      if (!this._busy) this._restoreFocus = null;
    }
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, MojElektroPlusCard);

const t = cardStrings(typeof navigator !== "undefined" ? navigator.language : "en");
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === TAG)) {
  window.customCards.push({
    type: TAG,
    name: t("name"),
    description: t("description"),
    preview: true,
    documentationURL: "https://github.com/astritzeqiri/moj-elektro-plus-ha/blob/main/docs/dashboard.md",
  });
}
