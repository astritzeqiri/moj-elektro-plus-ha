// One day's 15-minute values in a dialog, opened from a daily bar.
//
// Used by the sidebar page (bundled in) and by the dashboard card, which
// loads it on demand as mojelektro-day.js so the card itself stays small.
// Talks only to Home Assistant's mojelektro_plus/* WebSocket commands.

import { renderChart } from "./chart.js";
import { addDays, ljubljanaToday } from "./dates.js";
import { escapeHtml as e, formatDateTime, formatDay, formatTime, numberFormatter } from "./format.js";
import { ICONS, icon } from "./icons.js";
import { language, translator } from "./i18n.js";

export const DAY_DIALOG_TAG = "mojelektro-plus-day-dialog";
const DOMAIN = "mojelektro_plus";

const STYLES = `
:host {
  --me-import: var(--energy-grid-consumption-color, #488fc2);
  --me-export: var(--energy-grid-return-color, #8353d1);
  --me-flagged: var(--warning-color, #ffa600);
  --me-missing: var(--disabled-text-color, #bdbdbd);
  --me-line: var(--divider-color, rgba(0, 0, 0, 0.12));
  --me-quiet: var(--secondary-text-color, #727272);
  --me-hover: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06);
  --me-press: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
  font-family: var(--ha-font-family-body, Roboto, sans-serif);
}
* { box-sizing: border-box; }
dialog {
  width: min(960px, calc(100vw - 48px)); max-width: none; max-height: calc(100vh - 48px);
  padding: 0; border: 0; overflow: auto;
  background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121);
  border-radius: var(--ha-dialog-border-radius, 24px); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
}
dialog::backdrop { background: rgba(0, 0, 0, 0.5); }
dialog:focus { outline: none; }
.inner { padding: 12px 24px 24px; display: grid; gap: 16px; }
.ic { width: 20px; height: 20px; fill: currentColor; flex: none; }
button {
  font: inherit; font-size: 14px; font-weight: 500; cursor: pointer;
  border-radius: 18px; padding: 0 16px; min-height: 36px;
  border: 1px solid var(--me-line); background: transparent; color: var(--primary-text-color);
}
button:disabled { opacity: 0.45; cursor: default; }
button:focus-visible, #chart:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
.chip { font-weight: 400; }
.chip:not(:disabled):hover { background: var(--me-hover); }
.chip[aria-pressed="true"] { background: var(--me-press); color: var(--primary-color); border-color: transparent; font-weight: 500; }
.icon-btn { display: inline-grid; place-items: center; width: 40px; min-height: 40px; padding: 0; border: 0; border-radius: 50%; }
.icon-btn:not(:disabled):hover { background: var(--me-hover); }
.text-btn { border: 0; color: var(--primary-color); padding: 0 12px; }
.head { display: flex; align-items: center; gap: 4px; margin: 0 -8px; }
.head h2 { font-size: 22px; font-weight: 400; margin: 0 4px; text-wrap: balance; }
.head .close { margin-left: auto; }
h3 { font-size: 16px; font-weight: 500; margin: 0; }
.figures {
  margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px 24px;
  padding-bottom: 16px; border-bottom: 1px solid var(--me-line);
}
.figures div { display: grid; gap: 4px; align-content: start; }
.figures dt { font-size: 13px; color: var(--me-quiet); }
.figures dd { margin: 0; font-size: 28px; line-height: 1.15; font-variant-numeric: tabular-nums; }
.figures small { font-size: 0.5em; color: var(--me-quiet); }
.sub { display: block; font-size: 13px; color: var(--me-quiet); margin-top: 4px; }
.pill { display: inline-block; padding: 2px 10px; border-radius: 10px; font-size: 12px; font-weight: 500; }
.pill.ok { color: var(--success-color, #43a047); background: rgba(var(--rgb-success-color, 67, 160, 71), 0.14); }
.pill.partial { color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.22); }
.chart-head { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-bottom: -8px; }
.seg { display: flex; flex-wrap: wrap; gap: 6px; }
.chart-wrap { width: 100%; overflow: hidden; }
#chart { width: 100%; border-radius: 8px; }
svg:not(.ic) { display: block; max-width: 100%; height: auto; }
svg .grid { stroke: var(--me-line); stroke-width: 1; }
svg .zero { stroke: var(--me-quiet); stroke-width: 1; }
svg .axis { fill: var(--me-quiet); font-size: 11px; font-variant-numeric: tabular-nums; }
svg .bar.import { fill: var(--me-import); }
svg .bar.export { fill: var(--me-export); }
svg .bar.flagged { fill: var(--me-flagged); }
svg .missing { fill: var(--me-missing); }
svg .active { stroke: var(--primary-text-color); stroke-width: 1.5; }
svg .hit { fill: transparent; }
.tooltip { min-height: 22px; font-size: 13px; margin-top: 6px; font-variant-numeric: tabular-nums; }
.banner { padding: 10px 14px; border-radius: 8px; border: 1px solid currentColor; color: var(--error-color, #db4437); }
.state { padding: 32px 16px; text-align: center; color: var(--me-quiet); }
.loading { opacity: 0.55; transition: opacity 0.2s ease-out; }
@media (max-width: 720px) {
  dialog {
    width: 100vw; max-height: 92vh; margin: auto 0 0; border-radius: 20px 20px 0 0;
  }
  .inner { padding: 8px 16px max(24px, env(safe-area-inset-bottom)); }
  .head h2 { font-size: 18px; }
  .figures { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .figures dd { font-size: 22px; }
}
@media (prefers-reduced-motion: reduce) { .loading { transition: none; } }
`;

export class MojElektroDayDialog extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._seq = 0;
    this._mode = "energy";
    this._active = null;
    this._width = 600;
    this.shadowRoot.innerHTML = `<style>${STYLES}</style><dialog aria-labelledby="title" tabindex="-1"></dialog>`;
    this._dialog = this.shadowRoot.querySelector("dialog");
    this._dialog.addEventListener("close", () => this._closed());
    this._dialog.addEventListener("click", (ev) => this._onClick(ev));
    this._dialog.addEventListener("keydown", (ev) => this._onKey(ev));
    this._dialog.addEventListener("pointermove", (ev) => this._onPointer(ev));
  }

  /**
   * Show one day in a modal dialog.
   * @param {object} opts
   * @param {object} opts.hass  Home Assistant object (for callWS and the language)
   * @param {object} opts.meter  meter from mojelektro_plus/meters
   * @param {string} opts.date  YYYY-MM-DD (Ljubljana day)
   * @param {boolean} [opts.narrow]
   */
  open({ hass, meter, date, narrow = false }) {
    this._hass = hass;
    this._meter = meter;
    this._date = date;
    this._narrow = narrow;
    this._t = translator(language(hass));
    this._lang = language(hass);
    this._data = null;
    this._cost = undefined;
    if (!this.isConnected) document.body.appendChild(this);
    if (typeof ResizeObserver !== "undefined" && !this._resize) {
      this._resize = new ResizeObserver((entries) => {
        const width = Math.floor(entries[0].contentRect.width);
        if (width && Math.abs(width - this._width) > 4) {
          this._width = width;
          this._renderChart();
        }
      });
    }
    this._render();
    if (!this._dialog.open) {
      if (typeof this._dialog.showModal === "function") this._dialog.showModal();
      else this._dialog.setAttribute("open", "");
    }
    this._dialog.focus({ preventScroll: true });
    this._load();
  }

  close() {
    if (this._dialog.open && typeof this._dialog.close === "function") this._dialog.close();
    else this._closed();
  }

  _closed() {
    if (!this.isConnected) return;
    this._seq += 1;
    this._resize?.disconnect();
    this._dialog.removeAttribute("open");
    this.remove();
    this.dispatchEvent(new Event("closed"));
  }

  get date() {
    return this._date;
  }

  _ws(type, payload) {
    return this._hass.callWS({ type: `${DOMAIN}/${type}`, entry_id: this._meter.entry_id, ...payload });
  }

  get _bounds() {
    const first = this._meter?.earliest_allowed || "0000-01-01";
    const last = this._meter?.latest_day || addDays(ljubljanaToday(), -1);
    return { prev: this._date > first, next: this._date < last };
  }

  _step(dir) {
    const b = this._bounds;
    if ((dir < 0 && !b.prev) || (dir > 0 && !b.next)) return;
    this._date = addDays(this._date, dir);
    this._active = null;
    this._load();
  }

  async _load() {
    const seq = ++this._seq;
    const date = this._date;
    this._loading = true;
    this._error = null;
    this._render();
    // The day's energy cost, when billing is on. Optional: a failure only hides it.
    const cost = this._meter?.billing_enabled
      ? this._ws("billing", { start: date, end: date })
          .then((b) => {
            if (!b?.enabled) return undefined;
            const day = (b.days || []).find((d) => d.date === date);
            return day ? day.variable_incl_vat : undefined;
          })
          .catch(() => undefined)
      : Promise.resolve(undefined);
    try {
      const data = await this._ws("data", { start: date, end: date, resolution: "auto" });
      if (seq !== this._seq) return;
      this._data = data;
      if (this._active != null && this._active >= data.points.length) this._active = null;
    } catch (err) {
      if (seq !== this._seq) return;
      this._error = err?.code === "invalid_format" ? this._t("rangeUnavailable") : err?.message || String(err);
      // Never show another day's figures under the new heading.
      if (this._data && this._data.start !== date) {
        this._data = null;
        this._active = null;
      }
    }
    this._cost = await cost;
    if (seq !== this._seq) return;
    this._loading = false;
    this._render();
  }

  // ----------------------------------------------------------------- events

  _onClick(ev) {
    // A click on the backdrop lands on the dialog itself, outside .inner.
    if (ev.target === this._dialog) {
      this.close();
      return;
    }
    const target = ev.target.closest("[data-action]");
    if (target) {
      const action = target.dataset.action;
      if (action === "close") this.close();
      else if (action === "step") this._step(Number(target.dataset.dir));
      else if (action === "retry") this._load();
      else if (action === "mode") {
        this._mode = target.dataset.mode;
        this._render();
      }
      return;
    }
    const bar = ev.target.closest("[data-i]");
    if (bar) {
      this._active = Number(bar.dataset.i);
      this._renderChart();
    }
  }

  _onKey(ev) {
    if (ev.key === "Escape" && typeof this._dialog.showModal !== "function") {
      // Native dialogs close on Escape themselves.
      ev.preventDefault();
      this.close();
      return;
    }
    if (ev.target.id !== "chart") return;
    const n = this._data?.points?.length || 0;
    if (!n) return;
    let i = this._active ?? -1;
    if (ev.key === "ArrowRight") i = Math.min(n - 1, i + 1);
    else if (ev.key === "ArrowLeft") i = Math.max(0, i < 0 ? n - 1 : i - 1);
    else if (ev.key === "Home") i = 0;
    else if (ev.key === "End") i = n - 1;
    else return;
    ev.preventDefault();
    this._active = i;
    this._renderChart();
  }

  _onPointer(ev) {
    if (ev.pointerType === "touch") return; // a tap highlights through click
    const hit = ev.target.closest?.("rect.hit");
    if (!hit) return;
    const i = Number(hit.dataset.i);
    if (i !== this._active) {
      this._active = i;
      this._renderChart();
    }
  }

  // -------------------------------------------------------------- rendering

  _fmt(digits = 2, minDigits = 0) {
    return numberFormatter(this._lang, digits, minDigits);
  }

  _hasAny() {
    return !!this._data?.points?.some((p) => p.import != null);
  }

  _chartSvg() {
    const d = this._data;
    return renderChart({
      points: d.points,
      resolution: d.resolution,
      mode: this._mode,
      width: Math.max(260, this._width),
      height: this._narrow ? 180 : 240,
      active: this._active,
      label: (p) => (d.resolution === "interval" ? formatTime(this._lang, p.end) : formatDay(this._lang, p.start)),
      fmt: this._fmt(2),
    });
  }

  _tooltip() {
    const t = this._t;
    const d = this._data;
    const p = d?.points?.[this._active];
    if (!p) return "";
    const power = d.resolution === "interval" && this._mode === "power";
    const fmt = this._fmt(3);
    const val = (v) => (v == null ? e(t("missing")) : `${fmt(power ? v * 4 : v)} ${power ? t("kw") : t("kwh")}`);
    const quality = (p.import_q || []).map((q) => this._meter?.qualities?.[q] || q).join(", ");
    return `<strong>${e(formatDateTime(this._lang, p.start))} – ${e(formatTime(this._lang, p.end))}</strong> · ${e(
      t("imported"),
    )}: ${val(p.import)}${p.export !== undefined ? ` · ${e(t("exported"))}: ${val(p.export)}` : ""}${
      quality ? ` · ${e(quality)}` : ""
    }`;
  }

  _renderChart() {
    const chart = this.shadowRoot.getElementById("chart");
    const tip = this.shadowRoot.getElementById("tooltip");
    if (!chart || !this._hasAny()) return;
    chart.innerHTML = this._chartSvg();
    if (tip) tip.innerHTML = this._tooltip();
  }

  _body() {
    const t = this._t;
    const d = this._data;
    if (this._error && !d)
      return `<div class="banner" role="alert">${e(this._error)} <button class="text-btn" data-action="retry">${e(t("retry"))}</button></div>`;
    if (!d) return `<div class="state" role="status">${e(t("loading"))}</div>`;
    const fmt = this._fmt(2, 2);
    const sum = d.summary;
    const imp = sum.import;
    const hasAny = this._hasAny();
    const completeness = imp.complete
      ? `<span class="pill ok">${e(t("complete"))}</span>`
      : `<span class="pill partial">${e(t("partial"))} · ${this._fmt(1)(imp.coverage)} %</span>`;
    const exported =
      d.export_status === "available"
        ? `<div><dt>${e(t("exported"))}</dt><dd>${fmt(sum.export?.total)} <small>${t("kwh")}</small></dd></div>`
        : "";
    const peak = sum.peak
      ? `${fmt(sum.peak.power_kw)} <small>${t("kw")}</small><span class="sub">${e(t("at"))} ${e(
          formatTime(this._lang, sum.peak.interval_end),
        )}</span>`
      : "—";
    const cost =
      this._cost === undefined
        ? ""
        : `<div><dt>${e(t("billing.dayCost"))}</dt><dd>${
            this._cost == null ? `<span class="sub">${e(t("billing.notPriced"))}</span>` : `${fmt(this._cost)} €`
          }<span class="sub">${e(t("dayCostHint"))}</span></dd></div>`;
    const loading = this._loading ? "loading" : "";
    return `
      ${this._error ? `<div class="banner" role="alert">${e(this._error)}</div>` : ""}
      <dl class="figures ${loading}" aria-live="polite">
        <div><dt>${e(t("imported"))}</dt><dd>${fmt(imp.total)} <small>${t("kwh")}</small>
          <span class="sub">${completeness} ${e(t("readings", { present: imp.present, expected: imp.expected }))}${
            imp.flagged ? ` · ${e(t("flagged", { n: imp.flagged }))}` : ""
          }</span></dd></div>
        ${exported}
        <div><dt>${e(t("peak"))}</dt><dd>${peak}</dd></div>
        ${cost}
      </dl>
      <div class="chart-head">
        <h3>${e(t("chartIntervals"))}</h3>
        ${
          d.resolution === "interval"
            ? `<div role="group" class="seg" aria-label="${e(t("chartIntervals"))}">
                <button class="chip" data-action="mode" data-mode="energy" aria-pressed="${this._mode === "energy"}">${e(t("energy"))}</button>
                <button class="chip" data-action="mode" data-mode="power" aria-pressed="${this._mode === "power"}">${e(t("power"))}</button>
              </div>`
            : ""
        }
      </div>
      ${hasAny ? "" : `<div class="state">${e(t("noData"))}</div>`}
      <div id="chart-wrap" class="chart-wrap ${loading}">
        <div id="chart" tabindex="0" role="group" aria-roledescription="chart" aria-label="${e(t("chartIntervals"))}">${
          hasAny ? this._chartSvg() : ""
        }</div>
        <div id="tooltip" class="tooltip" aria-live="polite">${hasAny ? this._tooltip() : ""}</div>
      </div>`;
  }

  _render() {
    const t = this._t;
    const nav = this._bounds;
    const title = formatDay(this._lang, this._date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const focusKey = this._focusKey();
    this._dialog.innerHTML = `
      <div class="inner">
        <div class="head">
          <button class="icon-btn" data-action="step" data-dir="-1" aria-label="${e(t("previousDay"))}" ${nav.prev ? "" : "disabled"}>${icon(ICONS.chevronLeft)}</button>
          <h2 id="title" aria-live="polite">${e(title)}</h2>
          <button class="icon-btn" data-action="step" data-dir="1" aria-label="${e(t("nextDay"))}" ${nav.next ? "" : "disabled"}>${icon(ICONS.chevronRight)}</button>
          <button class="icon-btn close" data-action="close" aria-label="${e(t("close"))}">${icon(ICONS.close)}</button>
        </div>
        ${this._body()}
      </div>`;
    this._restoreFocus(focusKey);
    const wrap = this.shadowRoot.getElementById("chart-wrap");
    if (this._resize) {
      this._resize.disconnect();
      if (wrap) this._resize.observe(wrap);
    }
  }

  /** Which control has focus, so a re-render can keep it there. */
  _focusKey() {
    let el;
    try {
      el = this.shadowRoot.activeElement;
    } catch {
      return null; // some DOMs throw while focus sits on a removed node
    }
    if (!el || el === this._dialog) return null;
    if (el.id) return `#${el.id}`;
    return ["data-action", "data-dir", "data-mode"]
      .filter((name) => el.hasAttribute(name))
      .map((name) => `[${name}="${el.getAttribute(name)}"]`)
      .join("") || null;
  }

  _restoreFocus(key) {
    if (!key) return;
    const el = this.shadowRoot.querySelector(key);
    if (el && !el.disabled) el.focus({ preventScroll: true });
    else this._dialog.focus({ preventScroll: true });
  }
}

if (!customElements.get(DAY_DIALOG_TAG)) customElements.define(DAY_DIALOG_TAG, MojElektroDayDialog);
