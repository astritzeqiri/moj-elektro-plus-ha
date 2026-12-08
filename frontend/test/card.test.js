// @vitest-environment happy-dom
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cardStrings, dailyBars, dayText, renderCardBody } from "../src/card.js";
// The card loads the dialog from next to its bundle; in tests it is already defined.
import "../src/day-dialog.js";

const TOKEN = "never-visible-token";
// The card asks for the current Ljubljana month: pin the clock.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-06T12:00:00Z"));
});
afterAll(() => vi.useRealTimers());

const month = "2026-12";
const first = "2026-12-01";
const latest = "2026-12-05";

const METER = {
  entry_id: "a",
  title: "House",
  meter_id: "9-12345",
  latest_day: latest,
  earliest_allowed: "2024-12-07",
  billing_enabled: true,
};

function billing(overrides = {}) {
  return {
    enabled: true,
    snapshot: {
      status: "ok",
      problems: [],
      forecast: { month, bill: { total: 211.7 }, projected_kwh: 1262.3 },
      change_vs_previous: 20.7,
    },
    period: {
      kind: "month_to_date",
      first,
      last: latest,
      data_last: latest,
      total: 39.38,
      kwh: 212.4,
      effective_price: 0.1854,
      missing: [],
    },
    days: [
      { date: first, variable_incl_vat: 6.4, kwh: 38.2, complete: true },
      { date: "2026-12-02", variable_incl_vat: null, kwh: 41.0, complete: true },
    ],
    months: [
      { month: "2026-10", total: 151.2 },
      { month: "2026-11", total: 175.42 },
      { month: "2026-12", total: 39.38 },
    ],
    current_prices: { block: 2, total_variable_incl_vat: 0.17932 },
    ...overrides,
  };
}

function hassWith({ meters = [METER], result = billing() } = {}) {
  const calls = [];
  return {
    calls,
    hass: {
      language: "en",
      locale: { language: "en" },
      panels: { "moj-elektro": {} },
      callWS: vi.fn(async (msg) => {
        calls.push(msg);
        if (msg.type.endsWith("/meters")) return { meters };
        if (msg.type.endsWith("/billing")) return typeof result === "function" ? result(msg) : result;
        throw new Error(`unexpected ${msg.type}`);
      }),
      connection: { subscribeMessage: vi.fn(async () => () => {}) },
    },
  };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

async function mount(opts, config = {}) {
  const ctx = hassWith(opts);
  const el = document.createElement("mojelektro-plus-card");
  el.setConfig(config);
  document.body.appendChild(el);
  el.hass = ctx.hass;
  for (let i = 0; i < 5; i++) await flush();
  return { el, root: el.shadowRoot, ...ctx };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("this month card", () => {
  it("is offered in the card picker", () => {
    expect(window.customCards.some((c) => c.type === "mojelektro-plus-card" && c.preview)).toBe(true);
    const form = customElements.get("mojelektro-plus-card").getConfigForm();
    expect(form.schema.map((s) => s.name)).toEqual(["entry_id", "title"]);
    expect(form.schema[0].selector).toEqual({ config_entry: { integration: "mojelektro_plus" } });
  });

  it("shows the month so far, the projected bill and the current price", async () => {
    const { root, calls } = await mount();
    const billingCall = calls.find((c) => c.type.endsWith("/billing"));
    expect(billingCall).toMatchObject({ entry_id: "a", start: first, end: latest });
    const text = root.textContent;
    expect(text).toContain("39.38 €");
    expect(text).toContain("211.70 €");
    expect(text).toContain("+20.7 % vs last month");
    expect(text).toContain("Estimate");
    // Each figure carries its kWh: so far and projected for the month.
    expect([...root.querySelectorAll(".figures .qty")].map((q) => q.textContent)).toEqual(["212.4 kWh", "1,262.3 kWh"]);
    expect(text).toContain("0.1793 €/kWh");
    expect(text).toContain("block 2");
    expect(text).toContain("not live");
    expect(root.querySelector(".meter span").style.width).toBe("18.6%");
    expect(root.querySelector("a.link").getAttribute("href")).toBe("/moj-elektro");
    expect(root.innerHTML).not.toContain(TOKEN);
  });

  it("uses the configured meter and title", async () => {
    const other = { ...METER, entry_id: "b", meter_id: "4-93571" };
    const { root, calls } = await mount({ meters: [METER, other] }, { entry_id: "b", title: "Hiša" });
    expect(calls.find((c) => c.type.endsWith("/billing")).entry_id).toBe("b");
    expect(root.querySelector(".title").textContent).toContain("Hiša");
  });

  it("explains when billing is off instead of showing zero", async () => {
    const { root, calls } = await mount({ meters: [{ ...METER, billing_enabled: false }] });
    expect(calls.some((c) => c.type.endsWith("/billing"))).toBe(false);
    expect(root.textContent).toContain("Electricity costs are off");
    expect(root.textContent).not.toContain("0.00 €");
  });

  it("leads with kWh when prices are missing and names what is needed", async () => {
    const result = billing();
    result.period = {
      ...result.period,
      total: null,
      effective_price: null,
      coverage: 100,
      missing: ["contracted_power", "network_tariff"],
      categories: { supplier_energy: 25.27, network_energy: null },
    };
    result.snapshot.forecast.bill.total = null;
    result.days = result.days.map((d) => ({ ...d, variable_incl_vat: null }));
    result.current_prices = { block: 2, supplier_kind: "et", supplier_excl_vat: 0.119, supplier_incl_vat: 0.14518 };
    const { root } = await mount({ result });
    const text = root.textContent;
    expect(root.querySelector(".info").textContent).toContain("Totals need your contracted power and the network tariff.");
    expect(root.querySelector(".warn")).toBeNull();
    expect([...root.querySelectorAll(".figures .value")].map((v) => v.textContent.trim())).toEqual([
      "212.4 kWh",
      "1,262.3 kWh",
    ]);
    expect(text).toContain("Supplier energy 25.27 € excl. VAT");
    expect(text).toContain("Projected use");
    expect(text).toContain("0.1452 €/kWh");
    expect(text).toContain("39.6 kWh"); // average of the two complete days
    expect(text).not.toContain("0.00 €");
    expect(text).not.toContain("—");
    expect(root.querySelector(".meter span").style.width).toBe("16.8%");
    // Bars show kWh: both days have a bar, none is a "not priced" gap.
    expect(root.querySelectorAll(".col .bar.gap")).toHaveLength(0);
    expect(root.querySelector(".plot").getAttribute("aria-label")).toBe("Daily consumption");
    expect(dayText("en", cardStrings("en"), { date: first, value: null, kwh: 38.2 }, true)).toBe("Tue 1 Dec: 38.2 kWh");
  });

  it("shows your bill next to the kWh for an unpriced past month", () => {
    const t = cardStrings("en");
    const html = renderCardBody({
      lang: "en",
      t,
      meter: METER,
      billing: billing({
        current: false,
        period: {
          kind: "month",
          first: "2026-11-01",
          last: "2026-11-30",
          data_last: "2026-11-30",
          total: null,
          kwh: 880.5,
          days: 30,
          complete_days: 30,
          coverage: 100,
          missing: ["network_tariff"],
          categories: { supplier_energy: 104.78 },
        },
        days: [{ date: "2026-11-18", variable_incl_vat: null, kwh: 23.8, complete: true }],
        actual_bills: { "2026-11": 120 },
      }),
    });
    const div = document.createElement("div");
    div.innerHTML = html;
    expect(div.querySelector(".value.actual").textContent).toBe("120.00 €");
    expect(div.textContent).toContain("0.1363 €/kWh on your bill");
    expect(div.textContent).toContain("880.5 kWh");
    expect(div.textContent).toContain("0.1190 €/kWh");
    expect(div.textContent).toContain("month average, excl. VAT");
    expect(div.textContent).not.toContain("—");
  });

  it("says when there is no meter", async () => {
    const { root } = await mount({ meters: [] });
    expect(root.textContent).toContain("No Moj Elektro Plus meter found");
  });
});

/** Billing per requested month: November is a complete past month. */
function byMonth(msg) {
  const result = billing();
  if (msg.start === "2026-12-01") return result;
  const total = msg.start === "2026-11-01" ? 175.42 : 151.2;
  result.period = {
    ...result.period,
    kind: "month",
    first: msg.start,
    last: msg.end,
    data_last: msg.end,
    total,
    kwh: 879,
    days: 30,
    complete_days: 30,
    coverage: 100,
    effective_price: 0.19957,
  };
  result.days = [{ date: msg.start, variable_incl_vat: 5.1, complete: true }];
  result.actual_bills = { "2026-11": 176.1 };
  return result;
}

const click = async (root, step) => {
  root.querySelector(`button[data-step="${step}"]`).click();
  for (let i = 0; i < 5; i++) await flush();
};

describe("daily bars", () => {
  it("shows a day's cost and kWh on hover and with the arrow keys", async () => {
    const { root } = await mount();
    const cols = root.querySelectorAll(".col");
    expect(cols).toHaveLength(31);
    // Each day with readings carries its kWh, shown when the card is wide enough.
    expect([...root.querySelectorAll(".col .kwh")].map((k) => k.textContent)).toEqual(["38", "41"]);
    const tip = root.querySelector(".tip");
    expect(tip.hidden).toBe(true);

    root.querySelector('.col[data-i="0"]').dispatchEvent(new Event("pointermove", { bubbles: true }));
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toMatch(/^Tue,? 1 Dec: 6\.40 € · 38\.2 kWh$/);
    expect(root.querySelector('.col[data-i="0"]').classList.contains("active")).toBe(true);
    root.querySelector(".plot").dispatchEvent(new Event("pointerleave"));
    expect(tip.hidden).toBe(true);

    const plot = root.querySelector(".plot");
    // Keyboard focus picks the latest day (a tap's focus does not).
    vi.spyOn(plot, "matches").mockReturnValue(true);
    plot.dispatchEvent(new Event("focus"));
    expect(tip.textContent).toMatch(/^Wed,? 2 Dec: not priced · 41\.0 kWh$/);
    plot.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    expect(tip.textContent).toContain("1 Dec");
    plot.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(tip.hidden).toBe(true);
  });

  it("opens a day's 15-minute values when a bar is clicked", async () => {
    const { root, hass, calls } = await mount();
    const billingOf = hass.callWS.getMockImplementation();
    hass.callWS.mockImplementation(async (msg) => {
      if (!msg.type.endsWith("/data")) return billingOf(msg);
      calls.push(msg);
      return {
        start: msg.start,
        end: msg.end,
        resolution: "interval",
        export_status: "not_provided",
        summary: { import: { total: 38.2, present: 96, expected: 96, coverage: 100, complete: true, flagged: 0 }, peak: null },
        points: [{ start: "2026-11-30T23:00:00Z", end: "2026-11-30T23:15:00Z", import: 0.4, import_q: [] }],
      };
    });
    root.querySelector('.col[data-i="0"] .bar').dispatchEvent(new Event("click", { bubbles: true }));
    for (let i = 0; i < 5; i++) await flush();
    expect(calls.find((c) => c.type.endsWith("/data"))).toMatchObject({ entry_id: "a", start: first, end: first });
    const dialog = document.querySelector("mojelektro-plus-day-dialog").shadowRoot;
    expect(dialog.querySelector("#title").textContent).toContain("1 December 2026");
    expect(dialog.textContent).toContain("38.20");
    // Billing is on: the day's energy cost comes with it.
    expect(dialog.textContent).toContain("6.40 €");
    dialog.querySelector('[data-action="close"]').click();
    expect(document.querySelector("mojelektro-plus-day-dialog")).toBeNull();
  });

  it("opens a day with a tap, without a hover tooltip first", async () => {
    const { root } = await mount();
    const touch = new Event("pointermove", { bubbles: true });
    Object.defineProperty(touch, "pointerType", { value: "touch" });
    root.querySelector('.col[data-i="0"]').dispatchEvent(touch);
    // iOS drops the click when a "hover" changes the card, so touch shows nothing.
    expect(root.querySelector(".tip").hidden).toBe(true);
    expect(root.querySelector(".col.active")).toBeNull();
    root.querySelector('.col[data-i="0"]').dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    for (let i = 0; i < 5; i++) await flush();
    const dialog = document.querySelector("mojelektro-plus-day-dialog");
    expect(dialog).not.toBeNull();
    dialog.close();
  });

  it("keeps the page still when a month arrow is tapped", async () => {
    const { root, el } = await mount({ result: byMonth });
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    root.querySelector('button[data-step="-1"]').dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    for (let i = 0; i < 5; i++) await flush();
    expect(el.shadowRoot.querySelector(".month").textContent).toBe("November 2026");
    expect(focus).not.toHaveBeenCalled();
    focus.mockRestore();
  });

  it("switches months without rebuilding the card or letting it collapse", async () => {
    let release;
    const { root, el } = await mount({
      result: (msg) =>
        msg.start === "2026-12-01" ? byMonth(msg) : new Promise((resolve) => (release = () => resolve(byMonth(msg)))),
    });
    const card = root.querySelector("ha-card");
    const arrow = root.querySelector('button[data-step="-1"]');
    Object.defineProperty(el, "offsetHeight", { configurable: true, get: () => 420 });
    arrow.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    await flush();
    // While the month loads the card keeps its height and its elements.
    expect(el.style.minHeight).toBe("420px");
    expect(root.querySelector("ha-card")).toBe(card);
    expect(root.querySelector('button[data-step="-1"]')).toBe(arrow);
    release();
    for (let i = 0; i < 5; i++) await flush();
    expect(root.querySelector(".month").textContent).toBe("November 2026");
    expect(root.querySelector("ha-card")).toBe(card);
    expect(el.style.minHeight).toBe("");
  });

  it("has no tooltip for days without readings yet", () => {
    const t = cardStrings("en");
    expect(dayText("en", t, { date: "2026-12-20", value: undefined })).toBe("");
    expect(dayText("sl", cardStrings("sl"), { date: "2026-12-01", value: 6.4, kwh: 38.2 })).toContain("6,40 € · 38,2 kWh");
  });
});

describe("month navigation", () => {
  it("steps back to past months' bills and forward to the current month", async () => {
    const { root, calls } = await mount({ result: byMonth });
    expect(root.querySelector(".month").textContent).toBe("December 2026");
    expect(root.querySelector('button[data-step="1"]').disabled).toBe(true);

    await click(root, -1);
    const last = calls.filter((c) => c.type.endsWith("/billing")).at(-1);
    expect(last).toMatchObject({ start: "2026-11-01", end: "2026-11-30" });
    expect(root.querySelector(".month").textContent).toBe("November 2026");
    const text = root.textContent;
    expect(text).toContain("Bill");
    expect(text).toContain("175.42 €");
    expect(text).toContain("+16 % vs last month");
    expect(text).toContain("879.0 kWh");
    expect(text).toContain("30 of 30 days");
    // The real bill entered on the Moj Elektro page, against the calculation.
    expect(root.querySelector(".sofar .qty.actual").textContent).toBe("Your bill 176.10 € · +0.68 € vs calculated");
    expect(root.querySelector(".sofar .qty.actual .diff.more")).not.toBeNull();
    expect(text).not.toContain("Projected bill");
    expect(text).not.toContain("Price now");
    expect(root.querySelector(".meter")).toBeNull();
    // Keyboard focus stays on the arrow that was used.
    expect(root.activeElement?.dataset.step).toBe("-1");

    // The oldest month with a bill is the limit.
    await click(root, -1);
    expect(root.querySelector(".month").textContent).toBe("October 2026");
    expect(root.querySelector('button[data-step="-1"]').disabled).toBe(true);

    await click(root, 1);
    await click(root, 1);
    expect(root.querySelector(".month").textContent).toBe("December 2026");
    expect(root.textContent).toContain("Projected bill");
    expect(root.querySelector('button[data-step="1"]').disabled).toBe(true);
  });

  it("has no arrows when costs are off", async () => {
    const { root } = await mount({ meters: [{ ...METER, billing_enabled: false }] });
    expect(root.querySelector("button[data-step]")).toBeNull();
  });
});

describe("card helpers", () => {
  it("lays out every day of the month, unpriced days apart from future days", () => {
    const bars = dailyBars(
      [
        { date: "2026-12-01", variable_incl_vat: 6.4 },
        { date: "2026-12-02", variable_incl_vat: null },
      ],
      "2026-12-01",
      "2026-12-31",
    );
    expect(bars).toHaveLength(31);
    expect(bars[0].value).toBe(6.4);
    expect(bars[1].value).toBeNull();
    expect(bars[2].value).toBeUndefined();
  });

  it("renders in Slovenian", () => {
    const t = cardStrings("sl");
    const html = renderCardBody({ lang: "sl", t, meter: METER, billing: billing() });
    expect(html).toContain("Napoved računa");
    expect(html).toContain("39,38 €");
  });
});
