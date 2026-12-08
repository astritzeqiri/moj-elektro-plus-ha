// Billing section of the sidebar page. Every amount comes from the backend
// (mojelektro_plus/billing); this file only formats and lays them out.

import { escapeHtml as e, formatDateTime, formatDay, formatMonth, formatRange, numberFormatter } from "./format.js";

export const CATEGORIES = [
  "supplier_energy",
  "network_energy",
  "network_power",
  "excess_power",
  "contributions",
  "excise",
  "supplier_fee",
];

/** Replace each day point's value by its cost (EUR incl. VAT) for the chart. */
export function costPoints(points, resolution, billing) {
  if (!billing) return points;
  if (resolution === "day") {
    const byDay = new Map((billing.days || []).map((d) => [d.date, d.variable_incl_vat]));
    return points.map((p) => ({ ...p, import: byDay.get(p.start) ?? null, export: undefined }));
  }
  if (resolution === "month") {
    const byMonth = new Map((billing.months || []).map((m) => [m.month, m.total]));
    return points.map((p) => ({ ...p, import: byMonth.get(p.start.slice(0, 7)) ?? null, export: undefined }));
  }
  return points;
}

function money(lang) {
  const nf = numberFormatter(lang, 2, 2);
  return (v) => (v == null ? "—" : `${nf(v)} €`);
}

function price(lang) {
  const nf = numberFormatter(lang, 5, 4);
  return (v) => (v == null ? "—" : `${nf(v)} €/kWh`);
}

function problemsText(t, problems, tariff) {
  return (problems || [])
    .map((p) =>
      p === "dynamic_prices" && tariff?.spot_error === "not_in_plan"
        ? t("billing.problems.spot_not_in_plan")
        : t(`billing.problems.${p}`),
    )
    .join(" ");
}

/** Costs after this day use the last successfully retrieved prices. */
export function fallbackNotice(t, lang, billing) {
  const from = billing.tariff?.fallback_from;
  const period = billing.period;
  if (!from || (period?.data_last && period.data_last <= from)) return "";
  return t("billing.fallback", { date: formatDay(lang, from, { day: "numeric", month: "long", year: "numeric" }) });
}

/** Where administrators change prices: the integration's entry in Settings. */
export const OPTIONS_PATH = "/config/integrations/integration/mojelektro_plus";

function statusBanner(t, lang, billing, admin = false) {
  const snap = billing.snapshot || {};
  const period = billing.period;
  const problems = period ? period.missing : snap.problems;
  if (problems?.length) {
    const link = admin ? ` <a href="${OPTIONS_PATH}">${e(t("billing.editPrices"))}</a>` : "";
    return `<div class="banner info" role="status">${e(t("billing.missingTariffs"))} ${e(problemsText(t, problems, billing.tariff))}${link}</div>`;
  }
  const fallback = fallbackNotice(t, lang, billing);
  if (fallback) return `<div class="banner warn" role="status">${e(fallback)}</div>`;
  if (snap.status === "stale_prices") return `<div class="banner warn" role="status">${e(t("billing.stale"))}</div>`;
  if (snap.status === "error") return `<div class="banner warn" role="alert">${e(t("billing.error"))}</div>`;
  if (snap.status === "no_data") return `<div class="state">${e(t("billing.noData"))}</div>`;
  return "";
}

const longMonth = (lang, day) => formatDay(lang, day, { month: "long", year: "numeric" });

function pct(lang, value) {
  return `${value > 0 ? "+" : ""}${numberFormatter(lang, 1)(value)} %`;
}

/** Contributions and excise are one line on the statement, as on the invoice. */
function category(b, c) {
  const v = b?.categories || {};
  if (c === "contributions") return v.contributions == null || v.excise == null ? null : v.contributions + v.excise;
  return v[c];
}

/** How much of the projected bill the month has reached, as a bar with its percentage. */
function shareBar(t, lang, total, projected, days = "") {
  if (total == null || !(projected > 0)) return "";
  const share = Math.min(100, Math.max(0, (total / projected) * 100));
  const text = t("billing.ofProjected", { pct: `${numberFormatter(lang, 0)(share)} %` });
  return `<div class="share"><div class="track" role="img" aria-label="${e(text)}"><span style="width:${share.toFixed(1)}%"></span></div><p class="sub"><span aria-hidden="true">${e(text)}</span>${days ? `<span>${e(days)}</span>` : ""}</p></div>`;
}

/** The invoice-style statement: one column per bill (to date, projected). */
function statement(ctx, columns) {
  const { t, lang } = ctx;
  const m = money(lang);
  const first = columns[0].bill;
  const rows = CATEGORIES.filter((c) => c !== "excise")
    .map((c) => {
      const note =
        c === "excess_power"
          ? `<span class="sub">${e(t(first?.excess_status === "not_charged" ? "billing.excessNotCharged" : "billing.excessUnavailable"))}</span>`
          : "";
      const cells = columns.map((col) => `<td>${e(m(category(col.bill, c)))}</td>`).join("");
      return `<tr${c === "excess_power" ? ' class="info"' : ""}><th scope="row">${e(t(`billing.cat.${c}`))}${note}</th>${cells}</tr>`;
    })
    .join("");
  const vatRate = columns.map((col) => col.bill?.vat_rate).find((v) => v != null);
  const row = (cls, label, key) =>
    `<tr class="${cls}"><th scope="row">${e(label)}</th>${columns.map((col) => `<td>${e(m(col.bill?.[key]))}</td>`).join("")}</tr>`;
  const head =
    columns.length > 1
      ? `<thead><tr><th scope="col"><span class="visually-hidden">${e(t("billing.item"))}</span></th>${columns
          .map((col) => `<th scope="col">${e(col.label)}</th>`)
          .join("")}</tr></thead>`
      : "";
  return `<table class="statement">
    <caption class="visually-hidden">${e(t("billing.statement"))}</caption>
    ${head}
    <tbody>${rows}
      ${row("sum", t("billing.subtotal"), "subtotal")}
      ${row("", vatRate != null ? t("billing.vat", { pct: numberFormatter(lang, 0)(vatRate * 100) }) : t("billing.vatPlain"), "vat")}
      ${row("sum total-row", t("billing.total"), "total")}
    </tbody></table>`;
}

/**
 * The amount typed from a real bill, in euros: null when empty, NaN when it is
 * not an amount. Accepts "175.42", "175,42", "1.234,56", "1,234.56" and "€".
 */
export function parseAmount(text) {
  let s = String(text ?? "").replace(/[\s\u00a0€]/g, "");
  if (!s) return null;
  const sep = Math.max(s.lastIndexOf(","), s.lastIndexOf("."));
  // A separator followed by one or two digits is the decimal point; any
  // other separators group thousands.
  if (sep >= 0 && s.length - sep - 1 <= 2) s = `${s.slice(0, sep).replace(/[.,]/g, "")}.${s.slice(sep + 1)}`;
  else s = s.replace(/[.,]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return Number.NaN;
  const value = Number(s);
  return value < 100000 ? value : Number.NaN;
}

function signedMoney(lang, value) {
  const nf = numberFormatter(lang, 2, 2);
  const sign = value > 0 ? "+" : value < 0 ? "−" : "±";
  return `${sign}${nf(Math.abs(value))} €`;
}

/** "more" (paid more than calculated), "less" or "match"; null without both. */
export function diffKind(actual, calculated) {
  if (actual == null || calculated == null) return null;
  const diff = Math.round((actual - calculated) * 100) / 100;
  return diff > 0 ? "more" : diff < 0 ? "less" : "match";
}

/** The comparison as text, coloured: paid more, paid less or a match. */
function diffHtml(text, kind) {
  return text ? `<span class="diff ${kind}">${e(text)}</span>` : "";
}

/** How a real bill compares with the calculated one, or "" without both. */
function actualDiff(t, lang, actual, calculated) {
  if (actual == null || calculated == null) return "";
  const diff = Math.round((actual - calculated) * 100) / 100;
  if (diff === 0) return t("billing.actualMatches");
  const share = calculated ? ` (${pct(lang, (diff / calculated) * 100)})` : "";
  return t("billing.actualDiff", { diff: `${signedMoney(lang, diff)}${share}` });
}

/** The real bill of a past month: shown, added or edited (administrators). */
function actualLead(ctx, period) {
  const { t, lang, billing, admin, actualEdit } = ctx;
  const month = period.first.slice(0, 7);
  const actual = billing.actual_bills?.[month] ?? null;
  if (admin && actualEdit?.month === month) {
    const invalid = actualEdit.error ? ' aria-invalid="true"' : "";
    return `<div class="lead actual"><dt><label for="actual-total">${e(t("billing.actualLabel"))}</label></dt>
      <dd class="actual-form">
        <div class="actual-row">
          <span class="amount-field"><input id="actual-total" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"
            value="${e(actualEdit.value ?? "")}" aria-describedby="actual-help"${invalid}><span aria-hidden="true">€</span></span>
          <button data-action="actual-save" ${actualEdit.saving ? "disabled" : ""}>${e(t("billing.actualSave"))}</button>
          <button class="text-btn" data-action="actual-cancel">${e(t("billing.actualCancel"))}</button>
          ${actual != null ? `<button class="text-btn danger" data-action="actual-remove">${e(t("billing.actualRemove"))}</button>` : ""}
        </div>
        <span class="sub${actualEdit.error ? " error" : ""}" id="actual-help"${actualEdit.error ? ' role="alert"' : ""}>${e(actualEdit.error || t("billing.actualHelp"))}</span>
      </dd></div>`;
  }
  if (actual == null)
    return admin
      ? `<div class="lead actual"><dt>${e(t("billing.actualBill"))}</dt><dd class="actual-add">
          <button class="text-btn" data-action="actual-edit">${e(t("billing.actualAdd"))}</button>
          <span class="sub">${e(t("billing.actualWhy"))}</span></dd></div>`
      : "";
  return `<div class="lead actual"><dt>${e(t("billing.actualBill"))}</dt>
    <dd><span class="amount">${e(money(lang)(actual))}</span><span class="sub">${diffHtml(actualDiff(t, lang, actual, period.total), diffKind(actual, period.total))}${
      admin ? ` <button class="link" data-action="actual-edit">${e(t("billing.actualEdit"))}</button>` : ""
    }</span></dd></div>`;
}

export function averageDaily(billing) {
  const days = (billing.days || []).filter((d) => d.complete);
  if (!days.length || days.some((d) => d.variable_incl_vat == null)) return null;
  return days.reduce((sum, d) => sum + d.variable_incl_vat, 0) / days.length;
}

/** The label of the period's total: a month's bill, a month so far, or a range. */
function totalLabel(t, lang, billing, period) {
  if (period.kind === "month")
    return billing.actual_bills?.[period.first.slice(0, 7)] != null
      ? t("billing.calculated")
      : t("billing.billFor", { month: longMonth(lang, period.first) });
  if (period.kind === "month_to_date") return t("billing.soFar", { month: longMonth(lang, period.first) });
  if (period.first === period.last)
    return t("billing.costFor", { range: formatDay(lang, period.first, { weekday: "long", day: "numeric", month: "long" }) });
  return t("billing.costFor", { range: formatRange(lang, period.first, period.last) });
}

/**
 * The top of the page when the period is priced: what it costs, the real bill
 * next to it for a past month, and for the current month the projected bill
 * with how far the month has got. Null when there is no total to lead with.
 */
export function costLead(ctx) {
  const { t, lang, billing } = ctx;
  const period = billing?.period;
  if (!period || period.total == null) return null;
  const snap = billing.snapshot || {};
  const m = money(lang);
  const kwh = numberFormatter(lang, 1, 1);
  const kind = period.kind;
  const forecast = kind === "month_to_date" ? snap.forecast : null;

  const context = [`${kwh(period.kwh)} ${t("kwh")}`, t("billing.inclVat")];
  if (period.data_last && period.data_last < period.last)
    context.push(t("billing.through", { date: formatDay(lang, period.data_last, { day: "numeric", month: "long" }) }));
  if (kind === "month") {
    const prev = (billing.months || []).find((b) => b.month === previousMonth(period.first));
    if (prev?.total && period.total != null) context.push(t("billing.vsPrevious", { pct: pct(lang, (period.total / prev.total - 1) * 100) }));
  }

  const figures = [
    `<div class="lead main"><dt>${e(totalLabel(t, lang, billing, period))}</dt>
      <dd><span class="amount">${e(m(period.total))}</span><span class="sub">${e(context.join(" · "))}</span></dd></div>`,
  ];
  if (kind === "month") figures.push(actualLead(ctx, period));
  if (forecast?.bill?.total != null) {
    figures.push(`<div class="lead forecast"><dt>${e(t("billing.projectedBill", { month: longMonth(lang, period.first) }))}</dt>
      <dd><span class="amount">${e(m(forecast.bill.total))}</span><span class="sub"><span class="pill partial">${e(t("billing.estimate"))}</span> ${e(
        t(`billing.methods.${forecast.method_used || "current_month"}`),
      )}${snap.change_vs_previous != null ? ` · ${e(t("billing.vsPrevious", { pct: pct(lang, snap.change_vs_previous) }))}` : ""}</span></dd></div>`);
  }
  const days = forecast ? t("billing.daysOf", { n: period.days, total: daysInMonth(period.first) }) : "";
  return `<dl class="bill-lead">${figures.join("")}</dl>${shareBar(t, lang, period.total, forecast?.bill?.total, days)}`;
}

function daysInMonth(first) {
  const [y, mo] = first.split("-").map(Number);
  return new Date(Date.UTC(y, mo, 0)).getUTCDate();
}

/** How the bill adds up: the statement, with what it includes. */
function billStatement(ctx) {
  const { t, lang, billing } = ctx;
  const period = billing.period;
  const snap = billing.snapshot || {};
  const forecast = period.kind === "month_to_date" ? snap.forecast : null;
  const columns = forecast
    ? [
        { label: t("billing.toDate"), bill: period },
        { label: t("billing.projected"), bill: forecast.bill },
      ]
    : [{ label: t("billing.total"), bill: period }];

  const notes = [];
  if (period.fixed_prorated)
    notes.push(t(period.kind === "month_to_date" ? "billing.prorated" : "billing.proratedPeriod"));
  const single = period.months?.length === 1 ? period.months[0] : null;
  const powerLines = (single?.lines || []).filter((l) => l.category === "network_power");
  if (powerLines.length)
    notes.push(
      `${t("billing.powerDetail")} ${powerLines.map((l) => `${t("billing.block")} ${l.key}: ${numberFormatter(lang, 2)(l.quantity)} ${l.unit}`).join(" · ")}`,
    );
  if ((period.months?.length || 0) > 1) notes.push(t("billing.spansMonths", { n: period.months.length }));

  return `<div class="bill-main">
      <h2 id="billing-heading" class="section-title">${e(t("billing.addsUp"))}</h2>
      <div class="table-wrap">${statement(ctx, columns)}</div>
      ${notes.map((n) => `<p class="quiet small">${e(n)}</p>`).join("")}
    </div>`;
}

function previousMonth(first) {
  const [y, mo] = first.split("-").map(Number);
  const d = new Date(Date.UTC(y, mo - 2, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function dailyTable(ctx) {
  const { t, lang, billing } = ctx;
  const days = billing.days || [];
  if (!days.length) return `<p class="quiet">${e(t("billing.noDays"))}</p>`;
  const m = numberFormatter(lang, 2, 2);
  const k = numberFormatter(lang, 2, 2);
  const rows = days
    .map((d) => {
      const contributions = d.contributions == null || d.excise == null ? null : d.contributions + d.excise;
      const note = d.missing?.length
        ? t("billing.missingPrices")
        : d.complete
          ? ""
          : t("billing.partialDay", { pct: numberFormatter(lang, 0)(d.coverage) });
      return `<tr><th scope="row">${e(formatDay(lang, d.date, { weekday: "short", day: "numeric", month: "short" }))}</th>
        <td>${k(d.kwh)}</td><td class="detail">${m(d.supplier)}</td><td class="detail">${m(d.network_energy)}</td><td class="detail">${m(contributions)}</td>
        <td><strong>${m(d.variable_incl_vat)}</strong></td><td class="quiet">${e(note)}</td></tr>`;
    })
    .join("");
  return `<div class="table-wrap"><table class="costs">
    <caption class="visually-hidden">${e(t("billing.dailyTitle"))}</caption>
    <thead><tr><th scope="col">${e(t("date"))}</th><th scope="col">${e(t("kwh"))}</th>
      <th scope="col" class="detail">${e(t("billing.cat.supplier_energy"))} (€)</th><th scope="col" class="detail">${e(t("billing.cat.network_energy"))} (€)</th>
      <th scope="col" class="detail">${e(t("billing.cat.contributions"))} (€)</th><th scope="col">${e(t("billing.totalInclVat"))} (€)</th>
      <th scope="col"><span class="visually-hidden">${e(t("billing.note"))}</span></th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <p class="quiet small">${e(t("billing.dailyNote"))}</p>`;
}

function tariffInfo(ctx) {
  const { t, lang, billing } = ctx;
  const info = billing.tariff || {};
  const prices = billing.current_prices || {};
  const p = price(lang);
  const fact = (label, value) => `<div><dt>${e(label)}</dt><dd>${value}</dd></div>`;
  const supplier = [info.supplier, info.package].filter(Boolean).join(" · ") || "—";
  return `<dl class="facts tariff">
    ${fact(t("billing.supplier"), e(supplier))}
    ${fact(t("billing.tariffType"), e(info.kind ? t(`billing.kinds.${info.kind}`) : "—"))}
    ${fact(t("billing.priceSource"), e(t(`billing.sources.${info.source || "manual"}`)) + (info.overrides_active ? ` <span class="pill partial">${e(t("billing.overrides"))}</span>` : ""))}
    ${fact(t("billing.network"), e(t("billing.userGroup", { n: info.user_group ?? 0 })) + (info.network_reference ? `<span class="sub">${e(info.network_reference)}</span>` : ""))}
    ${fact(t("billing.lastUpdated"), info.last_updated ? e(formatDateTime(lang, info.last_updated)) : e(t("billing.manualPrices")))}
    ${fact(t("billing.currentBlock"), prices.block ? e(`${prices.block} · ${t(`billing.seasons.${prices.season}`)} · ${t(`billing.dayTypes.${prices.day_type}`)}`) : "—")}
    ${fact(t("billing.currentPrice"), `${e(p(prices.total_variable_incl_vat))}<span class="sub">${e(t("billing.currentPriceHint"))}</span>`)}
  </dl>
  ${info.fallback_from ? `<div class="banner warn">${e(t("billing.fallback", { date: formatDay(lang, info.fallback_from, { day: "numeric", month: "long", year: "numeric" }) }))}</div>` : info.stale ? `<div class="banner warn">${e(t("billing.stale"))}</div>` : ""}`;
}

function history(ctx) {
  const { t, lang, billing } = ctx;
  const period = billing.period;
  const months = [...(billing.months || [])].reverse();
  if (!months.length) return "";
  const m = money(lang);
  const k = numberFormatter(lang, 1, 1);
  const rows = months
    .map((b) => {
      const effective = b.total != null && b.kwh ? b.total / b.kwh : null;
      const flags = [
        b.fixed_prorated ? t("billing.toDate") : "",
        b.coverage < 100 ? `${numberFormatter(lang, 1)(b.coverage)} %` : "",
        b.missing?.length ? t("billing.missingPrices") : "",
      ]
        .filter(Boolean)
        .join(" · ");
      const current = period?.kind !== "range" && period?.first?.slice(0, 7) === b.month;
      const actual =
        b.actual != null
          ? `${e(m(b.actual))}${
              b.total != null && !b.fixed_prorated
                ? `<span class="sub diff ${diffKind(b.actual, b.total)}" title="${e(actualDiff(t, lang, b.actual, b.total))}">${e(signedMoney(lang, Math.round((b.actual - b.total) * 100) / 100))}</span>`
                : ""
            }`
          : "";
      return `<tr${current ? ' aria-current="true"' : ""}><th scope="row"><button class="link" data-action="billing-month" data-month="${e(b.month)}">${e(formatMonth(lang, `${b.month}-01`))}</button></th><td>${k(b.kwh)}</td><td>${e(m(b.total))}</td><td class="actual">${actual}</td><td>${e(price(lang)(effective))}</td><td class="quiet">${e(flags)}</td></tr>`;
    })
    .join("");
  return `<div class="table-wrap"><table class="history">
    <thead><tr><th scope="col">${e(t("month"))}</th><th scope="col">${e(t("kwh"))}</th><th scope="col">${e(t("billing.calculated"))}</th><th scope="col" class="actual-col">${e(t("billing.actualBill"))}</th><th scope="col">${e(t("billing.effectivePrice"))}</th><th scope="col"><span class="visually-hidden">${e(t("billing.note"))}</span></th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <p class="quiet small">${e(t("billing.historyHint"))}</p>`;
}

/** A section that opens in place: its state lives in the page, so a re-render keeps it. */
function disclosure(id, title, summary, open, body) {
  return `<div class="disclosure">
    <button class="disclosure-head" data-action="section" data-section="${id}" aria-expanded="${open}" aria-controls="section-${id}">
      <svg class="ic chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/></svg>
      <span class="disclosure-title">${e(title)}</span>
      ${summary ? `<span class="disclosure-summary">${e(summary)}</span>` : ""}
    </button>
    <div class="disclosure-body" id="section-${id}" ${open ? "" : "hidden"}>${body}</div>
  </div>`;
}

function pricesSummary(t, lang, billing) {
  const info = billing.tariff || {};
  const now = billing.current_prices?.total_variable_incl_vat;
  return [info.supplier, now != null ? t("billing.nowPrice", { price: price(lang)(now) }) : ""].filter(Boolean).join(" · ");
}

function historySummary(t, lang, billing) {
  const last = [...(billing.months || [])].reverse().find((b) => !b.fixed_prorated && b.total != null);
  return last ? `${formatMonth(lang, `${last.month}-01`)} ${money(lang)(last.total)}` : "";
}

/**
 * The bill below the chart: how it adds up, then prices and past bills that
 * open in place, and where the numbers come from. The totals lead the page
 * from costLead(); nothing here is behind tabs.
 *
 * @param {object} ctx
 * @param {(key: string, vars?: object) => string} ctx.t
 * @param {string} ctx.lang
 * @param {object|null} ctx.billing  mojelektro_plus/billing result
 * @param {string|null} ctx.error
 * @param {{prices?: boolean, history?: boolean}} [ctx.open]  sections opened
 * @param {boolean} [ctx.admin]  may enter real bill amounts and change prices
 * @param {{month: string, value: string, error?: string, saving?: boolean}|null} [ctx.actualEdit]
 */
export function renderBilling(ctx) {
  const { t, lang, billing, error, admin } = ctx;
  const open = ctx.open || {};
  const heading = `<h2 id="billing-heading" class="section-title">${e(t("billing.title"))}</h2>`;
  if (error && !billing) return `<section class="billing" aria-labelledby="billing-heading">${heading}<div class="banner warn" role="alert">${e(error)}</div></section>`;
  if (!billing) return `<section class="billing" aria-labelledby="billing-heading">${heading}<div class="state" role="status">${e(t("loading"))}</div></section>`;
  const banner = statusBanner(t, lang, billing, admin);
  const main = billing.period ? billStatement(ctx) : `<div class="bill-main">${heading}${banner ? "" : `<p class="quiet">${e(t("billing.noDays"))}</p>`}</div>`;
  const months = billing.months || [];
  return `<section class="billing" aria-labelledby="billing-heading">
    ${banner}
    <div class="bill-grid">
      ${main}
      <div class="bill-side">
        ${disclosure("prices", t("billing.prices"), pricesSummary(t, lang, billing), !!open.prices, tariffInfo(ctx))}
        ${months.length ? disclosure("history", t("billing.pastBills"), historySummary(t, lang, billing), !!open.history, history(ctx)) : ""}
        <div class="source-note">
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z"/></svg>
          <p>${e(t("billing.disclaimer"))}${admin ? ` <a href="${OPTIONS_PATH}">${e(t("billing.editPrices"))}</a>` : ""}</p>
        </div>
      </div>
    </div>
  </section>`;
}
