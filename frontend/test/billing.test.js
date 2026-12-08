// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/panel.js";
import { costPoints, parseAmount, renderBilling } from "../src/billing.js";
import { translator } from "../src/i18n.js";

const TOKEN = "never-visible-token";

const METER = {
  entry_id: "a",
  title: "House",
  meter_id: "9-12345",
  export_status: "not_provided",
  latest_reading: "2026-04-09T22:00:00+00:00",
  latest_day: "2026-04-09",
  last_success: "2026-04-10T06:00:00+00:00",
  backfill: { state: "complete", done: 2, total: 2, error: null },
  job: null,
  qualities: {},
  earliest_allowed: "2024-04-11",
  billing_enabled: true,
};

function dayPoints(n = 9) {
  return Array.from({ length: n }, (_, i) => {
    const day = `2026-04-${String(i + 1).padStart(2, "0")}`;
    return { start: day, end: day, import: 10 + i, present: 96, expected: 96, coverage: 100, complete: true, flagged: 0 };
  });
}

function data(msg) {
  const single = msg.start === msg.end;
  return {
    entry_id: "a",
    start: msg.start,
    end: msg.end,
    resolution: single ? "interval" : "day",
    export_status: "not_provided",
    summary: {
      import: { total: 90, present: 864, expected: 864, coverage: 100, complete: true, flagged: 0 },
      export: null,
      days: 9,
      daily_average: 10,
      peak: null,
    },
    points: single ? [{ start: "2026-04-08T22:00:00Z", end: "2026-04-08T22:15:00Z", import: 0.2, import_q: [] }] : dayPoints(),
  };
}

const LINE = (category, key, amount, extra = {}) => ({ category, key, quantity: 1, unit: "kWh", rate: 0.1, amount, note: null, ...extra });

function bill(month, total, extra = {}) {
  return {
    month,
    first: `${month}-01`,
    last: `${month}-09`,
    kwh: 90,
    days_with_data: 9,
    complete_days: 9,
    days_in_month: 30,
    coverage: 100,
    fixed_fraction: 0.3,
    fixed_prorated: true,
    vat_rate: 0.22,
    subtotal: total / 1.22,
    vat: total - total / 1.22,
    total,
    categories: {
      supplier_energy: 10.62,
      network_energy: 1.6,
      network_power: 4.83,
      excess_power: 0,
      contributions: 0.08,
      excise: 0.14,
      supplier_fee: 0.59,
      vat: 3.92,
    },
    lines: [LINE("network_power", "2", 1.5, { unit: "kW", quantity: 5 })],
    missing: [],
    excess: {},
    excess_status: "not_charged",
    ...extra,
  };
}

function periodFor(msg, kind = "month_to_date") {
  const b = bill("2026-04", 21.78);
  return {
    ...b,
    kind,
    first: msg.start,
    last: msg.end,
    data_last: msg.end,
    days: 9,
    complete_days: 8,
    coverage: 94.4,
    effective_price: 0.242,
    months: [b],
  };
}

function billingResult(msg, overrides = {}) {
  const days = dayPoints().map((p, i) => ({
    date: p.start,
    kwh: p.import,
    supplier: 1.2,
    network_energy: 0.2,
    contributions: 0.01,
    excise: 0.02,
    variable_excl_vat: 1.43,
    variable_incl_vat: i === 2 ? null : 1.74 + i / 100,
    vat_rate: 0.22,
    blocks: {},
    missing: i === 2 ? ["supplier_tariff"] : [],
    estimated: false,
    complete: i !== 4,
    coverage: i === 4 ? 50 : 100,
  }));
  return {
    enabled: true,
    entry_id: msg.entry_id,
    currency: "EUR",
    snapshot: {
      status: "ok",
      problems: [],
      month: bill("2026-04", 21.78),
      previous_month: bill("2026-03", 60.1),
      forecast: {
        month: "2026-04",
        method: "current_month",
        method_used: "current_month",
        projected_kwh: 300,
        bill: bill("2026-04", 66.5, { fixed_prorated: false }),
      },
      average_daily_cost: 1.78,
      average_effective_price: 0.242,
      change_vs_previous: 10.6,
      coverage: 100,
    },
    months: [bill("2026-03", 60.1, { fixed_prorated: false }), bill("2026-04", 21.78)],
    current_prices: { block: 2, season: "low", day_type: "working", total_variable_incl_vat: 0.17932 },
    tariff: {
      source: "manual",
      supplier: "Petrol",
      package: "Osnovni paket",
      kind: "et",
      user_group: 0,
      network_reference: "uro-2026-03",
      last_updated: null,
      stale: false,
      overrides_active: false,
    },
    days,
    period: periodFor(msg),
    cost_statistic_id: "mojelektro_plus:9_12345_energy_cost",
    ...overrides,
  };
}

function makeHass({ meter = METER, billing = billingResult, lang = "en", admin = true, actualBill } = {}) {
  const calls = [];
  return {
    calls,
    hass: {
      language: lang,
      locale: { language: lang },
      connected: true,
      user: { is_admin: admin },
      callWS: vi.fn(async (msg) => {
        calls.push(msg);
        const kind = msg.type.split("/")[1];
        if (kind === "meters") return { meters: [meter] };
        if (kind === "data") return data(msg);
        if (kind === "billing") return billing(msg);
        if (kind === "actual_bill" && actualBill) return actualBill(msg);
        throw new Error(`unexpected ${msg.type}`);
      }),
      connection: { subscribeMessage: vi.fn(async () => () => {}) },
    },
  };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

async function mount(opts) {
  const ctx = makeHass(opts);
  const el = document.createElement("mojelektro-plus-panel");
  document.body.appendChild(el);
  el.narrow = false;
  el.hass = ctx.hass;
  for (let i = 0; i < 6; i++) await flush();
  return { el, root: el.shadowRoot, ...ctx };
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("billing section", () => {
  it("is absent when billing is off", async () => {
    const { root, calls } = await mount({ meter: { ...METER, billing_enabled: false } });
    expect(calls.some((c) => c.type.endsWith("/billing"))).toBe(false);
    expect(root.querySelector(".billing")).toBeNull();
    expect(root.textContent).toContain("Enable electricity billing");
  });

  it("shows month to date and the projected bill for the current month", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-04-10T10:00:00Z"));
    const { root, calls } = await mount();
    const shown = calls.find((c) => c.type.endsWith("/data"));
    const call = calls.find((c) => c.type.endsWith("/billing"));
    expect(call).toMatchObject({ entry_id: "a", start: shown.start, end: shown.end });
    // The cost leads the page; the bill below shows how it adds up.
    const hero = root.querySelector(".hero");
    expect(hero.querySelector(".lead.main dt").textContent).toBe("April 2026 so far");
    expect(hero.textContent).toContain("Projected bill for April 2026");
    expect(hero.textContent).toContain("66.50 €");
    expect(hero.textContent).toContain("21.78 €");
    expect(hero.textContent).toContain("+10.6 % vs previous month");
    // How far the month is towards the projected bill: 21.78 of 66.50.
    expect(hero.querySelector(".share .track").getAttribute("aria-label")).toBe("33 % of the projected bill so far");
    expect(hero.querySelector(".lead.forecast")).not.toBeNull();
    expect(hero.textContent).toContain("Effective price");
    const section = root.querySelector(".billing");
    expect(section.querySelector("#billing-heading").textContent).toBe("How the bill adds up");
    expect(section.querySelector('[role="tablist"]')).toBeNull();
    // The statement has a column for each: to date and projected.
    const head = [...section.querySelectorAll(".statement thead th")].map((th) => th.textContent);
    expect(head.slice(1)).toEqual(["to date", "Projected"]);
    expect(section.textContent).toContain("Network power");
    expect(section.textContent).toContain("shown for information only, not charged");
    expect(section.textContent).toContain("Block 2: 5 kW");
    expect(section.textContent).toContain("VAT 22 %");
    expect(root.textContent).toContain("your invoice is authoritative");
    expect(root.innerHTML).not.toContain(TOKEN);
  });

  it("shows the bill of a past month, not the current projection", async () => {
    const billing = (msg) => billingResult(msg, { period: { ...periodFor(msg, "month"), first: "2026-03-01", last: "2026-03-31", total: 60.1 } });
    const { root } = await mount({ billing });
    const hero = root.querySelector(".hero");
    expect(hero.querySelector(".lead.main dt").textContent).toBe("Bill for March 2026");
    expect(hero.textContent).toContain("60.10 €");
    expect(hero.textContent).not.toContain("Projected");
    const section = root.querySelector(".billing");
    expect(section.textContent).not.toContain("Projected");
    expect(section.querySelectorAll(".statement thead").length).toBe(0);
  });

  it("shows the cost of any other range with prorated fixed charges", async () => {
    const billing = (msg) => billingResult(msg, { period: { ...periodFor(msg, "range"), first: "2026-04-03", last: "2026-04-09" } });
    const { root } = await mount({ billing });
    const hero = root.querySelector(".hero");
    expect(hero.querySelector(".lead.main dt").textContent).toMatch(/^Cost for 3.+9 Apr 2026$/);
    const section = root.querySelector(".billing");
    expect(section.textContent).toContain("counted for the days of this period only");
    expect(section.textContent).not.toContain("Projected");
  });

  it("shows daily costs in the chart table, prices and past bills in place", async () => {
    const { root, calls } = await mount();
    root.querySelector('[data-preset="last7"]').click();
    for (let i = 0; i < 4; i++) await flush();

    // Daily costs: the € chart's table.
    root.querySelector('[data-measure="eur"]').click();
    root.querySelector('[data-action="table"]').click();
    let panel = root.querySelector(".chart-section table.costs");
    expect(panel.querySelectorAll("tbody tr").length).toBe(9);
    expect(panel.textContent).toContain("missing prices");
    expect(panel.textContent).toContain("partial day (50 %)");

    // Prices open in place and stay open across re-renders.
    const prices = root.querySelector('[data-section="prices"]');
    expect(prices.getAttribute("aria-expanded")).toBe("false");
    expect(root.querySelector("#section-prices").hidden).toBe(true);
    prices.click();
    panel = root.querySelector("#section-prices");
    expect(panel.hidden).toBe(false);
    expect(root.querySelector('[data-section="prices"]').getAttribute("aria-expanded")).toBe("true");
    expect(panel.textContent).toContain("Petrol · Osnovni paket");
    expect(panel.textContent).toContain("User group 0");
    expect(panel.textContent).toContain("2 · low season · working day");

    root.querySelector('[data-section="history"]').click();
    panel = root.querySelector("#section-history");
    // Closed, it already names the latest complete bill.
    expect(root.querySelector('[data-section="history"]').textContent).toContain("60.10 €");
    const rows = [...panel.querySelectorAll("tbody tr")].map((r) => r.textContent);
    expect(rows[0]).toContain("to date");
    expect(rows[1]).toContain("60.10 €");

    // A month in the history opens that month's bill.
    panel.querySelector('[data-month="2026-03"]').click();
    for (let i = 0; i < 4; i++) await flush();
    const last = calls.filter((c) => c.type.endsWith("/billing")).at(-1);
    expect(last).toMatchObject({ start: "2026-03-01", end: "2026-03-31" });
    expect(root.querySelector(".hero .lead.main dt").textContent).toContain("March 2026");
    expect(root.querySelector('[data-preset="thisMonth"]').getAttribute("aria-pressed")).toBe("true");
  });

  it("toggles the daily chart between kWh and euros", async () => {
    const { root } = await mount();
    root.querySelector('[data-preset="latest"]').click();
    for (let i = 0; i < 4; i++) await flush();
    // Single day: 15-minute chart, no euro toggle.
    expect(root.querySelector('[data-action="measure"]')).toBeNull();
    root.querySelector('[data-preset="last7"]').click();
    for (let i = 0; i < 4; i++) await flush();
    const eur = root.querySelector('[data-measure="eur"]');
    expect(eur).not.toBeNull();
    eur.click();
    expect(root.querySelector('[data-measure="eur"]').getAttribute("aria-pressed")).toBe("true");
    // The day without a price is drawn as missing, never as a zero bar.
    expect(root.querySelectorAll("svg rect.missing").length).toBe(1);
    root.querySelector("svg rect.hit[data-i='2']").dispatchEvent(new Event("pointermove", { bubbles: true }));
    expect(root.querySelector("#tooltip").textContent).toContain("not priced");
    root.querySelector("svg rect.hit[data-i='0']").dispatchEvent(new Event("pointermove", { bubbles: true }));
    expect(root.querySelector("#tooltip").textContent).toContain("1.74 €");
  });

  it("shows the day's energy cost in the day dialog", async () => {
    const { root } = await mount();
    root.querySelector('[data-preset="last7"]').click();
    for (let i = 0; i < 4; i++) await flush();
    root.querySelector("#chart svg rect.hit[data-i='0']").dispatchEvent(new Event("click", { bubbles: true }));
    for (let i = 0; i < 4; i++) await flush();
    const modal = document.querySelector("mojelektro-plus-day-dialog").shadowRoot;
    expect(modal.querySelector("#title").textContent).toContain("1 April 2026");
    expect(modal.textContent).toContain("1.74 €");
    expect(modal.textContent).toContain("incl. VAT");
  });

  it("explains missing tariffs instead of showing zero", async () => {
    const billing = (msg) => {
      const result = billingResult(msg);
      result.snapshot.status = "missing_tariffs";
      result.snapshot.problems = ["contracted_power"];
      result.snapshot.month.total = null;
      result.snapshot.forecast.bill.total = null;
      result.period.total = null;
      result.period.missing = ["contracted_power"];
      return result;
    };
    const { root } = await mount({ billing });
    const text = root.querySelector(".billing").textContent;
    expect(text).toContain("Some prices are missing");
    expect(text).toContain("Add your contracted power.");
    const total = root.querySelector(".statement tr.total-row").textContent;
    expect(total).toContain("—");
    expect(total).not.toContain("0.00 €");
    // Without a total the page leads with the energy, never with 0.00 €.
    expect(root.querySelector(".hero .total-label").textContent).toBe("Imported");
    expect(root.querySelector(".hero").textContent).not.toContain("€");
  });

  it("keeps the page working when billing fails", async () => {
    const billing = () => {
      throw new Error("billing unavailable");
    };
    const { root } = await mount({ billing });
    expect(root.querySelector(".billing [role=alert]").textContent).toContain("billing unavailable");
    expect(root.querySelector("svg")).not.toBeNull();
  });

  it("renders in Slovenian", async () => {
    const { root } = await mount({ lang: "sl" });
    expect(root.querySelector(".hero").textContent).toContain("Napoved računa");
    expect(root.querySelector(".hero .lead.main dt").textContent).toContain("do zdaj");
    expect(root.querySelector(".hero").textContent).toContain("66,50 €");
    expect(root.querySelector("#billing-heading").textContent).toBe("Kako je sestavljen račun");
  });
});

describe("billing helpers", () => {
  it("maps day and month points to costs", () => {
    const billing = {
      days: [{ date: "2026-04-01", variable_incl_vat: 1.5 }],
      months: [{ month: "2026-04", total: 40 }],
    };
    const days = costPoints([{ start: "2026-04-01", import: 9 }, { start: "2026-04-02", import: 8 }], "day", billing);
    expect(days.map((p) => p.import)).toEqual([1.5, null]);
    const months = costPoints([{ start: "2026-04-01", import: 300 }], "month", billing);
    expect(months[0].import).toBe(40);
  });

  it("shows a loading state before billing arrives", () => {
    const html = renderBilling({ t: translator("en"), lang: "en", billing: null, error: null, tab: "overview" });
    expect(html).toContain("Loading");
  });
});

describe("dynamic packages without a paid Selectra plan", () => {
  it("explains that market prices need a paid plan", async () => {
    const billing = (msg) => {
      const result = billingResult(msg);
      result.snapshot.status = "missing_tariffs";
      result.snapshot.problems = ["dynamic_prices"];
      result.tariff.spot_error = "not_in_plan";
      result.period.missing = ["dynamic_prices"];
      return result;
    };
    const { root } = await mount({ billing });
    expect(root.querySelector(".billing").textContent).toContain("need a paid Selectra plan");
  });
});

describe("prices that could not be refreshed", () => {
  const withFallback = (from, dataLast = "2026-04-09") => (msg) => {
    const result = billingResult(msg);
    result.period.data_last = dataLast;
    result.tariff.source = "selectra";
    result.tariff.last_error = "rate_limited";
    result.tariff.fallback_from = from;
    return result;
  };

  it("says which day's prices the latest costs use", async () => {
    const { root } = await mount({ billing: withFallback("2026-04-06") });
    const banner = root.querySelector(".billing .banner.warn").textContent;
    expect(banner).toContain("could not be refreshed");
    expect(banner).toContain("6 April 2026");
    // Costs are still shown, not hidden or zeroed.
    expect(root.querySelector(".billing").textContent).toContain("66.50 €");
  });

  it("is not shown for periods that end before that day", async () => {
    const { root } = await mount({ billing: withFallback("2026-04-06", "2026-04-05") });
    // Not above the bill; the Prices section still says where its prices come from.
    expect(root.querySelector(".billing > .banner")).toBeNull();
    expect(root.querySelector(".bill-main").textContent).not.toContain("could not be refreshed");
  });
});

describe("real bills", () => {
  const march = (actual) => (msg) =>
    billingResult(msg, {
      period: { ...periodFor(msg, "month"), first: "2026-03-01", last: "2026-03-31", total: 60.1 },
      months: [bill("2026-03", 60.1, { fixed_prorated: false, actual }), bill("2026-04", 21.78)],
      actual_bills: actual != null ? { "2026-03": actual } : {},
    });
  const settle = async () => {
    for (let i = 0; i < 4; i++) await flush();
  };

  it("is entered on a past month's bill and compared with the calculation", async () => {
    const { root, calls } = await mount({ billing: march(null), actualBill: (msg) => ({ month: msg.month, total: msg.total }) });
    const section = root.querySelector(".hero");
    expect(section.textContent).toContain("Add the amount from your bill");

    root.querySelector('[data-action="actual-edit"]').click();
    const input = root.getElementById("actual-total");
    expect(root.activeElement).toBe(input);
    expect(root.querySelector('label[for="actual-total"]').textContent).toBe("Amount on your bill, incl. VAT");

    // Not an amount: explained, nothing saved.
    input.value = "sixty";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    root.querySelector('[data-action="actual-save"]').click();
    await settle();
    expect(root.getElementById("actual-total").getAttribute("aria-invalid")).toBe("true");
    expect(root.querySelector("#actual-help").textContent).toContain("for example 175.42");
    expect(calls.some((c) => c.type.endsWith("/actual_bill"))).toBe(false);

    const again = root.getElementById("actual-total");
    again.value = "60,85";
    again.dispatchEvent(new Event("input", { bubbles: true }));
    again.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await settle();
    expect(calls.find((c) => c.type.endsWith("/actual_bill"))).toMatchObject({ entry_id: "a", month: "2026-03", total: 60.85 });
    const lead = root.querySelector(".bill-lead .actual");
    expect(lead.textContent).toContain("Your bill");
    expect(lead.textContent).toContain("60.85 €");
    expect(lead.textContent).toContain("+0.75 € (+1.2 %) vs calculated");
    expect(root.querySelector(".bill-lead .lead dt").textContent).toBe("Calculated");
    // Paid more than calculated: the difference is coloured as such.
    expect(lead.querySelector(".diff").classList.contains("more")).toBe(true);
    expect(root.activeElement?.dataset.action).toBe("actual-edit");

    root.querySelector('[data-section="history"]').click();
    const row = root.querySelector('[data-month="2026-03"]').closest("tr");
    expect(row.querySelector("td.actual").textContent).toContain("60.85 €");
    expect(row.querySelector("td.actual .diff.more").textContent).toBe("+0.75 €");
  });

  it("can be changed, removed or left alone", async () => {
    const { root, calls } = await mount({ billing: march(60.1), actualBill: (msg) => ({ month: msg.month, total: msg.total }) });
    expect(root.querySelector(".bill-lead .actual .diff.match").textContent).toBe("Matches the calculation");
    root.querySelector('[data-action="actual-edit"]').click();
    expect(root.getElementById("actual-total").value).toBe("60.10");
    root.getElementById("actual-total").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(root.getElementById("actual-total")).toBeNull();

    root.querySelector('[data-action="actual-edit"]').click();
    root.querySelector('[data-action="actual-remove"]').click();
    await settle();
    expect(calls.filter((c) => c.type.endsWith("/actual_bill")).at(-1)).toMatchObject({ month: "2026-03", total: null });
    expect(root.textContent).toContain("Add the amount from your bill");
  });

  it("shows a save error and keeps what was typed", async () => {
    const actualBill = async () => {
      throw Object.assign(new Error("Choose this month or an earlier one."), { code: "invalid_format" });
    };
    const { root } = await mount({ billing: march(null), actualBill });
    root.querySelector('[data-action="actual-edit"]').click();
    const input = root.getElementById("actual-total");
    input.value = "61";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    root.querySelector('[data-action="actual-save"]').click();
    await settle();
    expect(root.querySelector("#actual-help").getAttribute("role")).toBe("alert");
    expect(root.getElementById("actual-total").value).toBe("61");
  });

  it("is only shown, not editable, for other users", async () => {
    const { root } = await mount({ billing: march(61), admin: false });
    expect(root.querySelector(".bill-lead .actual").textContent).toContain("61.00 €");
    expect(root.querySelector('[data-action="actual-edit"]')).toBeNull();
    const none = await mount({ billing: march(null), admin: false });
    expect(none.root.querySelector(".bill-lead .actual")).toBeNull();
  });

  it("is not offered for the current month or a range", async () => {
    const { root } = await mount();
    expect(root.querySelector(".bill-lead .actual")).toBeNull();
  });

  it("reads amounts the way they are written", () => {
    expect(parseAmount("175.42")).toBe(175.42);
    expect(parseAmount("175,42 €")).toBe(175.42);
    expect(parseAmount("1.234,56")).toBe(1234.56);
    expect(parseAmount("1,234.56")).toBe(1234.56);
    expect(parseAmount("1.234")).toBe(1234);
    expect(parseAmount("80")).toBe(80);
    expect(parseAmount("  ")).toBeNull();
    expect(parseAmount("-5")).toBeNaN();
    expect(parseAmount("12.345.678,9")).toBeNaN();
    expect(parseAmount("abc")).toBeNaN();
  });
});
