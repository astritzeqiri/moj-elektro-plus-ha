// "Moj Elektro" sidebar page. Talks only to Home Assistant's authenticated
// WebSocket API (mojelektro_plus/* commands); never to Moj Elektro directly
// and never sees the Moj Elektro API token.

import { averageDaily, costLead, costPoints, dailyTable, parseAmount, renderBilling } from "./billing.js";
import { renderChart } from "./chart.js";
import { DAY_DIALOG_TAG } from "./day-dialog.js";
import {
  addDays,
  addMonths,
  isValidDate,
  ljubljanaToday,
  monthStart,
  presetRange,
  spanDays,
  stepRange,
} from "./dates.js";
import {
  escapeHtml as e,
  formatDateTime,
  formatDay,
  formatMonth,
  formatRange,
  formatTime,
  numberFormatter,
} from "./format.js";
import { ICONS, icon } from "./icons.js";
import { language, translator } from "./i18n.js";
import { STYLES } from "./styles.js";

const DOMAIN = "mojelektro_plus";
const STORAGE_KEY = "mojelektro_plus.selected_meter";
const RETRY_MS = 3000;
const MAX_START_RETRIES = 40;
const PRESET_UNITS = {
  latest: { unit: "day", n: 1 },
  last7: { unit: "day", n: 7 },
  last30: { unit: "day", n: 30 },
  thisMonth: { unit: "month", n: 1 },
  prevMonth: { unit: "month", n: 1 },
  last12: { unit: "month", n: 12 },
};
// The one period control: each length opens on the latest data and the
// arrows step by it. Custom is a typed range.
const SPANS = [
  { id: "day", preset: "latest" },
  { id: "week", preset: "last7" },
  { id: "month", preset: "thisMonth" },
  { id: "year", preset: "last12" },
];
const PRESET_SPAN = { latest: "day", last7: "week", thisMonth: "month", prevMonth: "month", last12: "year" };
const STARTING_CODES = new Set(["unknown_command", "not_found"]);
// Must match views.MAX_RANGE_DAYS on the server.
const MAX_RANGE_DAYS = 800;

function readStoredMeter() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeMeter(id) {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* private mode: selection is simply not remembered */
  }
}

export class MojElektroPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._state = {
      status: "loading", // loading | ready | error | empty
      meters: [],
      entryId: null,
      preset: "thisMonth",
      start: null,
      end: null,
      data: null,
      dataLoading: false,
      error: null,
      mode: "energy",
      showTable: false,
      active: null,
      notice: null,
      draft: null, // custom dates as typed, kept when they are rejected
      billing: null, // mojelektro_plus/billing result for the selected period
      billingError: null,
      span: "month", // day | week | month | year | custom
      open: {}, // bill sections opened in place: prices, history
      actualEdit: null, // the real bill being typed: {month, value, error, saving}
      measure: "kwh", // kwh | eur (day and month charts, when billing is on)
    };
    this._seq = 0;
    this._startRetries = 0;
    this._width = 640;
    this._onClick = this._onClick.bind(this);
    this._onChange = this._onChange.bind(this);
    this._onKey = this._onKey.bind(this);
    this._onPointer = this._onPointer.bind(this);
    this._onInput = this._onInput.bind(this);
    this.shadowRoot.addEventListener("click", this._onClick);
    this.shadowRoot.addEventListener("input", this._onInput);
    this.shadowRoot.addEventListener("change", this._onChange);
    this.shadowRoot.addEventListener("keydown", this._onKey);
    this.shadowRoot.addEventListener("pointermove", this._onPointer);
  }

  // ------------------------------------------------------------ HA properties

  set hass(hass) {
    const first = !this._hass;
    const wasConnected = this._hass?.connected !== false;
    const oldLang = this._lang;
    this._hass = hass;
    this._lang = language(hass);
    this._t = translator(this._lang);
    if (first) {
      this._init();
      return;
    }
    if (oldLang !== this._lang || wasConnected !== (hass.connected !== false)) {
      this._render();
      if (!wasConnected && hass.connected !== false) this._reload();
    }
    if (this._menu) this._menu.hass = hass;
  }

  get hass() {
    return this._hass;
  }

  set narrow(value) {
    const changed = this._narrow !== value;
    this._narrow = value;
    if (changed && this._hass) this._render();
  }

  set panel(value) {
    this._panel = value;
  }

  set route(value) {
    this._route = value;
  }

  connectedCallback() {
    if (!this._resize && typeof ResizeObserver !== "undefined") {
      this._resize = new ResizeObserver((entries) => {
        const width = Math.floor(entries[0].contentRect.width);
        if (width && Math.abs(width - this._width) > 4) {
          this._width = width;
          this._renderChartOnly();
        }
      });
    }
    if (this._hass && !this._unsub && this._initialised) this._subscribe();
  }

  disconnectedCallback() {
    this._resize?.disconnect();
    this._dayDialog?.close();
    this._unsubscribe();
    clearTimeout(this._debounce);
    clearTimeout(this._subRetry);
    clearTimeout(this._loadRetry);
  }

  // ------------------------------------------------------------------- data

  _ws(type, payload = {}) {
    return this._hass.callWS({ type: `${DOMAIN}/${type}`, ...payload });
  }

  async _init() {
    this._initialised = true;
    this._render();
    this._subscribe();
    await this._loadMeters(true);
  }

  async _subscribe() {
    if (this._unsub || !this._hass?.connection) return;
    try {
      this._unsub = await this._hass.connection.subscribeMessage(
        (event) => this._onServerUpdate(event),
        { type: `${DOMAIN}/subscribe` },
      );
    } catch {
      // Home Assistant may still be starting; the integration registers its
      // commands during setup. Try again shortly.
      this._unsub = null;
      clearTimeout(this._subRetry);
      if (this.isConnected) this._subRetry = setTimeout(() => this._subscribe(), RETRY_MS);
    }
  }

  _unsubscribe() {
    if (this._unsub) {
      const unsub = this._unsub;
      this._unsub = null;
      Promise.resolve(unsub()).catch(() => {});
    }
  }

  _onServerUpdate(event) {
    if (!event || event.entry_id !== this._state.entryId) {
      this._loadMeters(false);
      return;
    }
    clearTimeout(this._debounce);
    this._debounce = setTimeout(() => this._reload(), 800);
  }

  async _reload() {
    await this._loadMeters(false);
    if (this._state.start) await this._loadData();
  }

  async _loadMeters(initial) {
    try {
      const result = await this._ws("meters");
      this._startRetries = 0;
      const meters = result.meters || [];
      const s = this._state;
      s.meters = meters;
      if (!meters.length) {
        s.status = "empty";
        this._render();
        return;
      }
      if (!meters.some((m) => m.entry_id === s.entryId)) {
        const stored = readStoredMeter();
        s.entryId = meters.some((m) => m.entry_id === stored) ? stored : meters[0].entry_id;
      }
      s.status = "ready";
      if (initial) {
        this._applyPreset(this._defaultPreset());
        return;
      }
      this._render();
    } catch (err) {
      if (STARTING_CODES.has(err?.code) && this._startRetries < MAX_START_RETRIES) {
        // Integration not loaded yet (HA restarting): keep "loading" and retry.
        this._startRetries += 1;
        clearTimeout(this._loadRetry);
        this._loadRetry = setTimeout(() => this._loadMeters(initial), RETRY_MS);
        return;
      }
      this._state.status = "error";
      this._state.error = err?.message || String(err);
      this._render();
    }
  }

  get _meter() {
    return this._state.meters.find((m) => m.entry_id === this._state.entryId) || null;
  }

  /**
   * The page opens on this month. On the first days of a month nothing of it
   * is published yet, so it opens on the previous month instead.
   */
  _defaultPreset() {
    const latest = this._meter?.latest_day;
    return latest && latest < monthStart(ljubljanaToday()) ? "prevMonth" : "thisMonth";
  }

  _applyPreset(preset) {
    const s = this._state;
    const range = presetRange(preset, this._meter?.latest_day, ljubljanaToday());
    s.preset = preset;
    s.span = PRESET_SPAN[preset] || "custom";
    s.start = range.start;
    s.end = range.end;
    s.unit = PRESET_UNITS[preset];
    s.customOpen = false;
    s.active = null;
    s.notice = null;
    s.draft = null;
    this._loadData();
  }

  /** Select one calendar month (from the costs history), ending at the latest data. */
  _showMonth(month) {
    const s = this._state;
    const [y, m] = month.split("-").map(Number);
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const { last } = this._stepBounds();
    let end = `${month}-${String(lastDay).padStart(2, "0")}`;
    if (last && end > last) end = last;
    s.preset = "custom";
    s.start = `${month}-01`;
    s.end = end;
    s.unit = { unit: "month", n: 1 };
    s.span = "month";
    s.customOpen = false;
    s.active = null;
    s.notice = null;
    s.draft = null;
    this._loadData();
  }

  /** Limits for stepping: never before the API's history, never past data. */
  _stepBounds() {
    const s = this._state;
    if (!s.start) return { prev: false, next: false };
    const meter = this._meter;
    // Days after the latest reading are not published yet, not missing.
    const last = meter?.latest_day || addDays(ljubljanaToday(), -1);
    const first = meter?.earliest_allowed || "0000-01-01";
    return { prev: s.start > first, next: s.end < last, first, last };
  }

  _step(dir) {
    const s = this._state;
    const bounds = this._stepBounds();
    if ((dir < 0 && !bounds.prev) || (dir > 0 && !bounds.next)) return;
    const unit = s.unit || { unit: "day", n: spanDays(s.start, s.end) };
    const range = stepRange(s.start, s.end, unit, dir, bounds.last);
    s.start = range.start;
    s.end = range.end;
    s.unit = unit;
    s.preset = "custom";
    s.active = null;
    s.notice = null;
    s.draft = null;
    this._loadData();
  }

  /** Server errors as text in the page's language. */
  _errorText(err) {
    if (err?.code === "invalid_format") return this._t("rangeUnavailable");
    return err?.message || String(err);
  }

  async _loadData() {
    const s = this._state;
    if (!s.entryId || !s.start) return;
    if (s.actualEdit && s.actualEdit.month !== s.start.slice(0, 7)) s.actualEdit = null;
    const seq = ++this._seq;
    s.dataLoading = true;
    s.error = null;
    this._render();
    try {
      const data = await this._ws("data", {
        entry_id: s.entryId,
        start: s.start,
        end: s.end,
        resolution: "auto",
      });
      if (seq !== this._seq) return; // a newer request superseded this one
      s.data = data;
      s.dataLoading = false;
      this._loadBilling(seq);
      if (s.active != null && s.active >= data.points.length) s.active = null;
    } catch (err) {
      if (seq !== this._seq) return;
      s.dataLoading = false;
      s.error = this._errorText(err);
      // Never show another period's figures under the new heading.
      if (s.data && (s.data.start !== s.start || s.data.end !== s.end)) {
        s.data = null;
        s.active = null;
      }
    }
    this._render();
  }

  get _billingOn() {
    return !!this._meter?.billing_enabled;
  }

  async _loadBilling(seq) {
    const s = this._state;
    if (!this._billingOn) {
      s.billing = null;
      s.billingError = null;
      s.measure = "kwh";
      return;
    }
    try {
      const billing = await this._ws("billing", { entry_id: s.entryId, start: s.start, end: s.end });
      if (seq !== this._seq) return;
      s.billing = billing.enabled ? billing : null;
      s.billingError = null;
    } catch (err) {
      if (seq !== this._seq) return;
      s.billingError = this._errorText(err);
    }
    this._render();
  }

  // ----------------------------------------------------------------- events

  _onClick(ev) {
    const s = this._state;
    const target = ev.target.closest("[data-action]");
    if (!target) {
      const bar = ev.target.closest("[data-i]");
      if (!bar) return;
      this._drill(Number(bar.dataset.i));
      return;
    }
    const action = target.dataset.action;
    if (action === "preset") {
      // Month opens on the month with data: the previous one until this one has readings.
      const preset = target.dataset.preset;
      this._applyPreset(preset === "thisMonth" ? this._defaultPreset() : preset);
    }
    else if (action === "step") this._step(Number(target.dataset.dir));
    else if (action === "custom") {
      s.customOpen = !s.customOpen;
      this._render();
      if (s.customOpen) this.shadowRoot.getElementById("start")?.focus();
    }
    else if (action === "apply-range") this._applyCustom();
    else if (action === "retry") s.status === "error" ? this._init() : this._loadData();
    else if (action === "refresh") this._refresh(false);
    else if (action === "refresh-range") this._refresh(true);
    else if (action === "backfill") this._backfill();
    else if (action === "csv") this._csv();
    else if (action === "mode") {
      s.mode = target.dataset.mode;
      this._render();
    } else if (action === "measure") {
      s.measure = target.dataset.measure;
      this._render();
    } else if (action === "section") {
      const id = target.dataset.section;
      s.open = { ...s.open, [id]: !s.open[id] };
      this._render();
      this.shadowRoot.querySelector(`[data-action="section"][data-section="${id}"]`)?.focus();
    } else if (action === "drill") {
      if (s.active != null) this._drill(s.active);
    } else if (action === "billing-month") {
      this._showMonth(target.dataset.month);
    } else if (action === "actual-edit") {
      const month = s.billing?.period?.first?.slice(0, 7);
      const current = s.billing?.actual_bills?.[month];
      s.actualEdit = { month, value: current != null ? numberFormatter(this._lang, 2, 2)(current) : "" };
      this._render();
      const input = this.shadowRoot.getElementById("actual-total");
      input?.focus();
      input?.select();
    } else if (action === "actual-cancel") {
      this._closeActual();
    } else if (action === "actual-save") {
      this._saveActual(false);
    } else if (action === "actual-remove") {
      this._saveActual(true);
    } else if (action === "table") {
      s.showTable = !s.showTable;
      this._render();
    } else if (action === "menu") {
      this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
    }
  }

  _onInput(ev) {
    const edit = this._state.actualEdit;
    if (ev.target.id === "actual-total" && edit) edit.value = ev.target.value;
  }

  _closeActual() {
    this._state.actualEdit = null;
    this._render();
    this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus();
  }

  /** Save the typed real bill (or remove it) and reload the costs. */
  async _saveActual(remove) {
    const s = this._state;
    const edit = s.actualEdit;
    if (!edit || edit.saving) return;
    const total = remove ? null : parseAmount(edit.value);
    if (!remove && (total == null || Number.isNaN(total))) {
      edit.error = this._t("billing.actualInvalid");
      this._render();
      this.shadowRoot.getElementById("actual-total")?.focus();
      return;
    }
    edit.saving = true;
    edit.error = null;
    this._render();
    try {
      const result = await this._ws("actual_bill", { entry_id: s.entryId, month: edit.month, total });
      if (s.billing) {
        const bills = { ...(s.billing.actual_bills || {}) };
        if (result.total == null) delete bills[edit.month];
        else bills[edit.month] = result.total;
        s.billing = {
          ...s.billing,
          actual_bills: bills,
          months: (s.billing.months || []).map((m) => (m.month === edit.month ? { ...m, actual: result.total } : m)),
        };
      }
      s.actualEdit = null;
      this._render();
      this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus();
    } catch (err) {
      if (s.actualEdit !== edit) return;
      edit.saving = false;
      edit.error = this._errorText(err);
      this._render();
      this.shadowRoot.getElementById("actual-total")?.focus();
    }
  }

  _onChange(ev) {
    if (ev.target.id === "meter") {
      this._state.entryId = ev.target.value;
      storeMeter(ev.target.value);
      this._state.data = null;
      this._state.billing = null;
      this._dayDialog?.close();
      this._applyPreset(this._state.preset === "custom" ? this._defaultPreset() : this._state.preset);
    }
  }

  /** New highlighted index for an arrow/Home/End key, or undefined for other keys. */
  _chartKey(key, current, n) {
    const i = current ?? -1;
    if (key === "ArrowRight") return Math.min(n - 1, i + 1);
    if (key === "ArrowLeft") return Math.max(0, i < 0 ? n - 1 : i - 1);
    if (key === "Home") return 0;
    if (key === "End") return n - 1;
    return undefined;
  }

  _onKey(ev) {
    const s = this._state;
    if (ev.target.id === "chart") {
      const n = s.data?.points?.length || 0;
      if (!n) return;
      if ((ev.key === "Enter" || ev.key === " ") && s.active != null && this._drillable) {
        ev.preventDefault();
        this._drill(s.active);
        return;
      }
      const i = this._chartKey(ev.key, s.active, n);
      if (i === undefined) return;
      ev.preventDefault();
      s.active = i;
      this._renderChartOnly();
    } else if ((ev.target.id === "start" || ev.target.id === "end") && ev.key === "Enter") {
      this._applyCustom();
    } else if (ev.target.id === "actual-total" && (ev.key === "Enter" || ev.key === "Escape")) {
      ev.preventDefault();
      if (ev.key === "Enter") this._saveActual(false);
      else this._closeActual();
    }
  }

  _onPointer(ev) {
    // Touch has no hover: redrawing the chart under a finger replaces the
    // bar before the tap's click arrives, so a tap acts through click only.
    if (ev.pointerType === "touch") return;
    const hit = ev.target.closest?.("rect.hit");
    if (!hit) return;
    const i = Number(hit.dataset.i);
    if (i !== this._state.active) {
      this._state.active = i;
      this._renderChartOnly();
    }
  }

  /** Daily and monthly bars open what they sum up; 15-minute bars only highlight. */
  get _drillable() {
    const res = this._state.data?.resolution;
    return res === "day" || res === "month";
  }

  _drill(i) {
    const s = this._state;
    const p = s.data?.points?.[i];
    if (!p) return;
    if (s.data.resolution === "day") this._openDay(p.start);
    else if (s.data.resolution === "month") this._showMonth(p.start.slice(0, 7));
    else {
      s.active = i;
      this._renderChartOnly();
    }
  }

  /** Open one day's 15-minute values in a dialog over the page. */
  _openDay(date) {
    this._dayDialog?.close();
    const dialog = document.createElement(DAY_DIALOG_TAG);
    dialog.addEventListener("closed", () => {
      if (this._dayDialog === dialog) this._dayDialog = null;
      this.shadowRoot.getElementById("chart")?.focus({ preventScroll: true });
    });
    this._dayDialog = dialog;
    dialog.open({ hass: this._hass, meter: this._meter, date, narrow: this._narrow });
  }

  _applyCustom() {
    const root = this.shadowRoot;
    const start = root.getElementById("start")?.value;
    const end = root.getElementById("end")?.value;
    const s = this._state;
    const problem = this._rangeProblem(start, end);
    if (problem) {
      s.draft = { start, end };
      s.customOpen = true;
      s.notice = { kind: "error", text: problem, field: true };
      this._render();
      this.shadowRoot.getElementById(problem === this._t("rangeEndBeforeStart") ? "end" : "start")?.focus();
      return;
    }
    s.preset = "custom";
    s.span = "custom";
    s.start = start;
    s.end = end;
    s.unit = { unit: "day", n: spanDays(start, end) };
    s.notice = null;
    s.draft = null;
    s.active = null;
    this._loadData();
  }

  /** Why a typed custom range cannot be shown, or null when it can. */
  _rangeProblem(start, end) {
    const t = this._t;
    if (!isValidDate(start) || !isValidDate(end)) return t("rangeInvalidDate");
    if (end < start) return t("rangeEndBeforeStart");
    if (spanDays(start, end) > MAX_RANGE_DAYS) return t("rangeTooLong", { max: MAX_RANGE_DAYS });
    const first = this._meter?.earliest_allowed;
    if (first && end < first) return t("rangeTooEarly", { date: formatDay(this._lang, first, { dateStyle: "medium" }) });
    return null;
  }

  async _refresh(range) {
    const s = this._state;
    try {
      const payload = { entry_id: s.entryId };
      if (range) Object.assign(payload, { start: s.start, end: s.end });
      await this._ws("refresh", payload);
      s.notice = { kind: "info", text: this._t("started") };
    } catch (err) {
      s.notice = { kind: "error", text: this._errorText(err) };
    }
    this._render();
    this._reload();
  }

  async _backfill() {
    try {
      await this._ws("backfill", { entry_id: this._state.entryId });
    } catch (err) {
      this._state.notice = { kind: "error", text: this._errorText(err) };
    }
    this._reload();
  }

  async _csv() {
    const s = this._state;
    try {
      const resolution = s.data?.resolution || "auto";
      const result = await this._ws("csv", {
        entry_id: s.entryId,
        start: s.start,
        end: s.end,
        resolution,
      });
      const blob = new Blob([result.csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.filename;
      this.shadowRoot.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      s.notice = { kind: "error", text: this._errorText(err) };
      this._render();
    }
  }

  // -------------------------------------------------------------- rendering

  _fmt(digits = 2, minDigits = 0) {
    return numberFormatter(this._lang, digits, minDigits);
  }

  _pointLabel(p, short = true) {
    const res = this._state.data?.resolution;
    if (res === "interval") return formatTime(this._lang, p.end);
    if (res === "month") return formatMonth(this._lang, p.start);
    return short ? formatDay(this._lang, p.start) : formatDay(this._lang, p.start, { dateStyle: "medium" });
  }

  _render() {
    const t = this._t;
    const s = this._state;
    const offline = this._hass?.connected === false;
    const body = (() => {
      if (s.status === "loading") return `<div class="state" role="status">${e(t("loading"))}</div>`;
      if (s.status === "empty") return `<div class="state">${e(t("noMeters"))}</div>`;
      if (s.status === "error")
        return `<div class="card error" role="alert"><h2>${e(t("errorTitle"))}</h2><p>${e(s.error)}</p><button data-action="retry">${e(t("retry"))}</button></div>`;
      return this._content();
    })();
    const typing = this.shadowRoot.activeElement?.id === "actual-total" ? this.shadowRoot.activeElement : null;
    const caret = typing ? [typing.selectionStart, typing.selectionEnd] : null;
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="toolbar">
        ${this._narrow ? `<span id="menu-slot"></span>` : ""}
        <h1>${e(t("title"))}</h1>
        ${s.status === "ready" ? this._toolbarActions() : ""}
      </div>
      <main class="page" aria-busy="${s.dataLoading || s.status === "loading"}">
        ${offline ? `<div class="banner warn" role="status">${e(t("offline"))}</div>` : ""}
        ${body}
      </main>`;
    this._mountMenu();
    if (typing) {
      // A background update re-rendered the page while a bill amount was typed.
      const input = this.shadowRoot.getElementById("actual-total");
      input?.focus();
      if (input && caret[0] != null) input.setSelectionRange(caret[0], caret[1]);
    }
    const chart = this.shadowRoot.getElementById("chart-wrap");
    if (chart && this._resize) {
      this._resize.disconnect();
      this._resize.observe(chart);
    }
  }

  /** Meter, refresh and export live in the header, as in Home Assistant's own pages. */
  _toolbarActions() {
    const t = this._t;
    const s = this._state;
    const admin = !!this._hass?.user?.is_admin;
    const meter =
      s.meters.length > 1
        ? `<label class="meter-pick"><span class="visually-hidden">${e(t("meter"))}</span>
            <select id="meter">${s.meters
              .map((m) => `<option value="${e(m.entry_id)}" ${m.entry_id === s.entryId ? "selected" : ""}>${e(m.title)}</option>`)
              .join("")}</select></label>`
        : "";
    return `<div class="toolbar-actions">
        ${meter}
        ${admin ? `<button class="icon-btn" data-action="refresh" aria-label="${e(t("refresh"))}" title="${e(t("refresh"))}">${icon(ICONS.refresh)}</button>` : ""}
        <button class="icon-btn" data-action="csv" aria-label="${e(t("exportCsv"))}" title="${e(t("exportCsv"))}" ${s.data ? "" : "disabled"}>${icon(ICONS.download)}</button>
      </div>`;
  }

  _mountMenu() {
    const slot = this.shadowRoot.getElementById("menu-slot");
    if (!slot) return;
    if (customElements.get("ha-menu-button")) {
      const menu = document.createElement("ha-menu-button");
      menu.hass = this._hass;
      menu.narrow = this._narrow;
      slot.appendChild(menu);
      this._menu = menu;
    } else {
      slot.innerHTML = `<button class="icon-btn" data-action="menu" aria-label="${e(this._t("menu"))}">${icon(ICONS.menu)}</button>`;
    }
  }

  _content() {
    const t = this._t;
    const s = this._state;
    const meter = this._meter;
    const admin = !!this._hass?.user?.is_admin;
    return `
      ${this._periodHeader(meter)}
      ${s.notice ? `<div class="banner ${s.notice.kind === "error" ? "warn" : "info"}" id="range-notice" role="${s.notice.kind === "error" ? "alert" : "status"}">${e(s.notice.text)}</div>` : ""}
      ${this._dataSection(meter, admin)}
      ${this._billingOn ? renderBilling({ t, lang: this._lang, billing: s.billing, error: s.billingError, open: s.open, admin, actualEdit: s.actualEdit }) : ""}
      ${this._statusLine(meter, admin)}`;
  }

  _periodLabel() {
    const s = this._state;
    if (!s.start) return "";
    if (s.start === s.end)
      return formatDay(this._lang, s.start, { weekday: "short", day: "numeric", month: "long", year: "numeric" });
    if (s.start.endsWith("-01") && s.end === addDays(addMonths(s.start, 1), -1))
      return formatDay(this._lang, s.start, { month: "long", year: "numeric" });
    // The current month, up to the latest data, is still "December 2026".
    if (s.span === "month" && s.start.endsWith("-01") && s.start.slice(0, 7) === s.end.slice(0, 7))
      return formatDay(this._lang, s.start, { month: "long", year: "numeric" });
    return formatRange(this._lang, s.start, s.end);
  }

  /** The period: its name with arrows, how fresh the data is, and one control for its length. */
  _periodHeader(meter) {
    const t = this._t;
    const s = this._state;
    const nav = this._stepBounds();
    const maxDay = meter?.latest_day || ljubljanaToday();
    const invalid = s.notice?.field ? 'aria-invalid="true" aria-describedby="range-notice"' : "";
    const single = s.meters.length <= 1 && meter ? `${meter.title} · ` : "";
    const fresh = meter
      ? `<p class="meter-name">${e(single)}${e(
          t("dataThrough", { date: meter.latest_reading ? formatDateTime(this._lang, meter.latest_reading) : "—" }),
        )}</p>`
      : "";
    return `
      <section class="period" aria-label="${e(t("range"))}">
        <div class="period-row">
          <div class="period-title">
            <button class="icon-btn nav" data-action="step" data-dir="-1" aria-label="${e(t("previousPeriod"))}" ${nav.prev ? "" : "disabled"}>${icon(ICONS.chevronLeft)}</button>
            <div class="period-name">
              <h2 id="period-heading" aria-live="polite">${e(this._periodLabel())}</h2>
              ${fresh}
            </div>
            <button class="icon-btn nav" data-action="step" data-dir="1" aria-label="${e(t("nextPeriod"))}" ${nav.next ? "" : "disabled"}>${icon(ICONS.chevronRight)}</button>
          </div>
          <div class="segmented spans" role="group" aria-label="${e(t("periodLength"))}">
            ${SPANS.map(
              (p) =>
                `<button data-action="preset" data-preset="${p.preset}" aria-pressed="${s.span === p.id}">${e(t(`spans.${p.id}`))}</button>`,
            ).join("")}
            <button data-action="custom" aria-expanded="${!!s.customOpen}" aria-controls="custom-fields" aria-pressed="${s.span === "custom"}">${e(t("presets.custom"))}</button>
          </div>
        </div>
        <div class="custom-fields" id="custom-fields" ${s.customOpen ? "" : "hidden"}>
          <label class="field">${e(t("from"))}<input id="start" type="date" value="${e(s.draft?.start ?? s.start)}" min="${e(meter?.earliest_allowed || "")}" max="${e(maxDay)}" ${invalid}></label>
          <label class="field">${e(t("to"))}<input id="end" type="date" value="${e(s.draft?.end ?? s.end)}" min="${e(meter?.earliest_allowed || "")}" max="${e(maxDay)}" ${invalid}></label>
          <button data-action="apply-range">${e(t("apply"))}</button>
        </div>
      </section>`;
  }

  /** Data freshness, history download and notes, once, at the bottom. */
  _statusLine(meter, admin) {
    const t = this._t;
    if (!meter) return "";
    const b = meter.backfill || {};
    const job = meter.job;
    const imp = this._state.data?.summary?.import;
    let progress = "";
    if (job) {
      const label = job.kind === "range" ? "rangeRunning" : "backfillRunning";
      progress = `<div class="progress"><span>${e(t(label, { done: job.done + 1 > job.total ? job.total : job.done + 1, total: job.total }))}</span>
        <progress max="${job.total}" value="${job.done}" aria-label="${e(t("backfill"))}"></progress></div>`;
    } else if (b.state === "error") {
      progress = `<div class="progress warn">${e(t("backfillError", { error: b.error || "" }))}
        ${admin ? `<button class="text-btn" data-action="backfill">${e(t("backfillRetry"))}</button>` : ""}</div>`;
    } else if (b.state === "complete") {
      progress = `<div class="progress ok">${icon(ICONS.check)}<span>${e(t("backfillComplete"))}</span></div>`;
    }
    return `
      <footer class="status" aria-label="${e(t("delayedTitle"))}">
        <div class="delayed">${icon(ICONS.clock)}
          <p><strong>${e(t("delayedTitle"))}</strong> — ${e(t("delayedText"))}</p>
        </div>
        <dl class="facts">
          <div><dt>${e(t("latestMeasurement"))}</dt><dd>${meter.latest_reading ? e(formatDateTime(this._lang, meter.latest_reading)) : "—"}</dd></div>
          <div><dt>${e(t("lastRefresh"))}</dt><dd>${meter.last_success ? e(formatDateTime(this._lang, meter.last_success)) : e(t("never"))}</dd></div>
          ${imp ? `<div><dt>${e(t("readingsLabel"))}</dt><dd>${e(t("readings", { present: imp.present, expected: imp.expected }))}</dd></div>` : ""}
        </dl>
        ${progress}
        <div class="actions">
          ${
            admin
              ? `<button class="text-btn" data-action="refresh-range">${icon(ICONS.history)}<span>${e(t("refreshRange"))}</span></button>`
              : `<span class="muted">${e(t("adminOnly"))}</span>`
          }
        </div>
        <p class="foot">${e(t("timezoneNote"))} ${e(t(this._billingOn ? "costNoteBilling" : "costNote"))}</p>
      </footer>`;
  }

  /** The top of the page: what the period costs when it is priced, else what was used. */
  _hero(d) {
    const t = this._t;
    const s = this._state;
    const sum = d.summary;
    const imp = sum.import;
    const fmt = this._fmt(2, 2);
    const kwh1 = this._fmt(1, 1);
    const multiDay = (sum.days || 1) > 1;
    const lead = this._billingOn && s.billing ? costLead({ t, lang: this._lang, billing: s.billing, admin: !!this._hass?.user?.is_admin, actualEdit: s.actualEdit }) : null;
    const completeness = imp.complete
      ? `<span class="pill ok">${e(t("complete"))}</span>`
      : `<span class="pill partial">${e(t("partial"))} · ${this._fmt(1)(imp.coverage)} %</span>`;
    const left =
      lead ||
      `<div class="total">
          <span class="total-label">${e(t("imported"))}</span>
          <span class="total-value">${fmt(imp.total)} <small>${t("kwh")}</small></span>
          <span class="total-meta">${completeness}
            <span class="quiet">${e(t("readings", { present: imp.present, expected: imp.expected }))}${
              imp.flagged ? ` · ${e(t("flagged", { n: imp.flagged }))}` : ""
            }</span></span>
        </div>`;

    const exportValue =
      d.export_status !== "available"
        ? `<span class="quiet">${e(t(d.export_status === "not_provided" ? "exportNotProvided" : "exportUnknown"))}</span>`
        : sum.export?.total
          ? `${fmt(sum.export.total)} <small>${t("kwh")}</small>`
          : `<span class="quiet">${e(t("noExport"))}</span>`;
    const peak = sum.peak
      ? `${this._fmt(2, 2)(sum.peak.power_kw)} <small>${t("kw")}</small><span class="sub">${e(
          multiDay ? formatDateTime(this._lang, sum.peak.interval_end) : formatTime(this._lang, sum.peak.interval_end),
        )}</span>`
      : "—";
    const fact = (label, value) => `<div><dt>${e(label)}</dt><dd>${value}</dd></div>`;
    const facts = [];
    if (lead) {
      const period = s.billing.period;
      const cost = averageDaily(s.billing);
      if (multiDay)
        facts.push(
          fact(
            t("averagePerDay"),
            `${cost != null ? `${fmt(cost)} €` : "—"}${sum.daily_average != null ? ` <small>· ${kwh1(sum.daily_average)} ${t("kwh")}</small>` : ""}<span class="sub">${e(t("averagePerDayHint"))}</span>`,
          ),
        );
      if (period.effective_price != null)
        facts.push(
          fact(t("billing.effectivePrice"), `${this._fmt(4, 4)(period.effective_price)} <small>€/${t("kwh")}</small><span class="sub">${e(t("billing.allCharges"))}</span>`),
        );
    } else if (multiDay) {
      facts.push(fact(t("dailyAverage"), `${fmt(sum.daily_average)} <small>${t("kwh")}</small><span class="sub">${e(t("dailyAverageHint"))}</span>`));
    }
    facts.push(fact(t("peakShort"), peak));
    facts.push(fact(t("exported"), exportValue));
    if (lead && !imp.complete) facts.push(fact(t("coverage"), completeness));

    return `
      <section class="hero ${s.dataLoading ? "loading" : ""}" aria-live="polite" aria-labelledby="period-heading">
        <div class="hero-lead">${left}</div>
        <dl class="figures">${facts.join("")}</dl>
      </section>`;
  }

  _dataSection(meter, _admin) {
    const t = this._t;
    const s = this._state;
    if (s.error && !s.data) {
      return `<div class="card error" role="alert"><h2>${e(t("errorTitle"))}</h2><p>${e(s.error)}</p><button data-action="retry">${e(t("retry"))}</button></div>`;
    }
    if (!s.data) return `<div class="state" role="status">${e(t("loading"))}</div>`;
    const d = s.data;
    const hasAny = d.points.some((p) => p.import != null);
    const error = s.error
      ? `<div class="banner warn" role="alert">${e(s.error)} <button data-action="retry">${e(t("retry"))}</button></div>`
      : "";
    const chartTitle = t(
      d.resolution === "interval" ? "chartIntervals" : d.resolution === "day" ? "chartDays" : "chartMonths",
    );
    const empty = !hasAny
      ? `<div class="state">${e(meter?.backfill?.state === "running" || meter?.job ? t("noDataBackfill") : t("noData"))}</div>`
      : "";
    const showExport = d.points.some((p) => p.export > 0);
    const flagged = d.points.some((p) => (d.resolution === "interval" ? p.import_q?.length : p.flagged));
    const missing = d.points.some((p) => p.import == null);
    return `
      ${error}
      ${this._hero(d)}
      <section class="chart-section ${s.dataLoading ? "loading" : ""}" aria-labelledby="chart-heading">
        <div class="chart-head">
          <h2 id="chart-heading" class="section-title">${e(chartTitle)}</h2>
          <div class="chart-tools">
            ${
              d.resolution === "interval"
                ? `<div role="group" class="segmented" aria-label="${e(chartTitle)}">
                    <button data-action="mode" data-mode="energy" aria-pressed="${s.mode === "energy"}">${e(t("energy"))}</button>
                    <button data-action="mode" data-mode="power" aria-pressed="${s.mode === "power"}">${e(t("power"))}</button>
                  </div>`
                : ""
            }
            ${
              this._costChart
                ? `<div role="group" class="segmented" aria-label="${e(t("billing.unit"))}">
                    <button data-action="measure" data-measure="kwh" aria-pressed="${s.measure !== "eur"}">${e(t("kwh"))}</button>
                    <button data-action="measure" data-measure="eur" aria-pressed="${s.measure === "eur"}">€</button>
                  </div>`
                : ""
            }
            <button class="chip" data-action="table" aria-expanded="${s.showTable}">${e(s.showTable ? t("hideTable") : t("showTable"))}</button>
          </div>
        </div>
        ${empty}
        <div id="chart-wrap" class="chart-wrap">
          <div id="chart" class="${this._drillable ? "drill" : ""}" tabindex="0" role="group" aria-roledescription="chart" aria-label="${e(chartTitle)}" aria-describedby="tooltip">${hasAny ? this._chartSvg() : ""}</div>
        </div>
        ${hasAny ? `<div id="tooltip" class="detail-bar" aria-live="polite">${this._tooltip()}</div>` : ""}
        <div class="legend">
          <span><i class="sw import"></i>${e(this._showCost ? t("billing.costLegend") : t("imported"))}</span>
          ${showExport ? `<span><i class="sw export"></i>${e(t("exported"))}</span>` : ""}
          ${d.resolution === "day" ? `<span><i class="sw weekend"></i>${e(t("weekend"))}</span>` : ""}
          ${d.resolution !== "interval" && hasAny ? `<span><i class="sw avg"></i>${e(t("averageLegend"))}</span>` : ""}
          ${flagged ? `<span><i class="sw flagged"></i>${e(t("flaggedLegend"))}</span>` : ""}
          ${missing ? `<span><i class="sw missing"></i>${e(t("missing"))}</span>` : ""}
        </div>
        ${s.showTable ? (this._showCost && d.resolution === "day" ? dailyTable({ t, lang: this._lang, billing: s.billing }) : this._table()) : ""}
      </section>`;
  }

  /** Billing data matches the shown period and its resolution can show costs. */
  get _costChart() {
    const s = this._state;
    return (
      this._billingOn &&
      !!s.billing &&
      !!s.data &&
      (s.data.resolution === "day" || s.data.resolution === "month")
    );
  }

  get _showCost() {
    return this._costChart && this._state.measure === "eur";
  }

  _chartPoints() {
    const d = this._state.data;
    return this._showCost ? costPoints(d.points, d.resolution, this._state.billing) : d.points;
  }

  /** A month still in progress keeps its full width: the days to come are empty slots. */
  _withFuture(points) {
    const s = this._state;
    const d = s.data;
    if (d.resolution !== "day" || s.span !== "month" || !s.start.endsWith("-01") || !points.length) return points;
    const end = addDays(addMonths(s.start, 1), -1);
    const lastDay = String(points.at(-1).start).slice(0, 10);
    if (lastDay < s.start || lastDay >= end) return points;
    const out = [...points];
    for (let day = addDays(lastDay, 1); day <= end; day = addDays(day, 1))
      out.push({ start: day, import: null, future: true });
    return out;
  }

  _chartSvg() {
    const d = this._state.data;
    const width = Math.max(260, this._width);
    const height = this._narrow ? 200 : 260;
    const digits = d.resolution === "interval" || this._showCost ? 2 : 0;
    return renderChart({
      points: this._withFuture(this._chartPoints()),
      resolution: d.resolution,
      mode: this._state.mode,
      width,
      height,
      active: this._state.active,
      label: (p) => this._pointLabel(p),
      fmt: this._fmt(digits),
      averageLabel: this._t("averageLine"),
    });
  }

  _tooltip() {
    const t = this._t;
    const s = this._state;
    const data = s.data;
    const p = data?.points?.[s.active];
    if (!p) {
      const hint = data?.points?.some((x) => x.import != null) && this._drillable ? t(data.resolution === "day" ? "dayHint" : "monthHint") : "";
      return hint ? `<span class="quiet" id="chart-hint">${e(hint)}</span>` : "";
    }
    const text = this._tooltipText(p);
    const open =
      data.resolution === "day"
        ? `<button class="text-btn" data-action="drill">${e(t("seeIntervals"))}</button>`
        : data.resolution === "month"
          ? `<button class="text-btn" data-action="drill">${e(t("openMonth"))}</button>`
          : "";
    return `<span class="detail-text">${text}</span>${open}`;
  }

  _tooltipText(p) {
    const t = this._t;
    const s = this._state;
    const data = s.data;
    if (this._showCost) {
      const cost = this._chartPoints()[s.active]?.import;
      const label = s.data.resolution === "month" ? formatMonth(this._lang, p.start) : formatDay(this._lang, p.start, { dateStyle: "full" });
      return `<strong>${e(label)}</strong> · ${e(t(s.data.resolution === "month" ? "billing.monthCost" : "billing.dayCost"))}: ${
        cost == null ? e(t("billing.notPriced")) : `${this._fmt(2, 2)(cost)} €`
      }`;
    }
    const fmt = this._fmt(3);
    const unitPower = data.resolution === "interval" && s.mode === "power";
    const val = (v) =>
      v == null ? e(t("missing")) : `${fmt(unitPower ? v * 4 : v)} ${unitPower ? t("kw") : t("kwh")}`;
    const when =
      data.resolution === "interval"
        ? `${formatDateTime(this._lang, p.start)} – ${formatTime(this._lang, p.end)}`
        : data.resolution === "month"
          ? formatMonth(this._lang, p.start)
          : formatDay(this._lang, p.start, { dateStyle: "full" });
    const quality =
      data.resolution === "interval"
        ? (p.import_q || []).map((q) => s.meters.find((m) => m.entry_id === s.entryId)?.qualities?.[q] || q).join(", ")
        : p.expected
          ? `${this._fmt(1)(p.coverage)} % ${t("coverage").toLowerCase()}${p.flagged ? `, ${t("flagged", { n: p.flagged })}` : ""}`
          : "";
    return `<strong>${e(when)}</strong> · ${e(t("imported"))}: ${val(p.import)}${
      p.export !== undefined ? ` · ${e(t("exported"))}: ${val(p.export)}` : ""
    }${quality ? ` · ${e(quality)}` : ""}`;
  }

  _table() {
    const t = this._t;
    const d = this._state.data;
    const fmt = this._fmt(3);
    const head = d.resolution === "interval" ? t("time") : d.resolution === "day" ? t("date") : t("month");
    const hasExport = d.export_status === "available";
    const rows = d.points
      .map((p) => {
        const label =
          d.resolution === "interval" ? formatDateTime(this._lang, p.end) : this._pointLabel(p, false);
        const q =
          d.resolution === "interval"
            ? (p.import_q || []).join(" ")
            : `${this._fmt(1)(p.coverage)} %`;
        return `<tr><th scope="row">${e(label)}</th><td>${p.import == null ? e(t("missing")) : fmt(p.import)}</td>${
          hasExport ? `<td>${p.export == null ? e(t("missing")) : fmt(p.export)}</td>` : ""
        }<td>${e(q)}</td></tr>`;
      })
      .join("");
    return `<div class="table-wrap"><table><thead><tr><th scope="col">${e(head)}</th><th scope="col">${e(t("imported"))} (${t("kwh")})</th>${
      hasExport ? `<th scope="col">${e(t("exported"))} (${t("kwh")})</th>` : ""
    }<th scope="col">${e(d.resolution === "interval" ? t("quality") : t("coverage"))}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  _renderChartOnly() {
    const chart = this.shadowRoot.getElementById("chart");
    const tip = this.shadowRoot.getElementById("tooltip");
    if (!chart || !this._state.data) return;
    if (this._state.data.points.some((p) => p.import != null)) {
      chart.innerHTML = this._chartSvg();
      if (tip) tip.innerHTML = this._tooltip();
    }
  }
}

if (!customElements.get("mojelektro-plus-panel")) {
  customElements.define("mojelektro-plus-panel", MojElektroPanel);
}

export { spanDays };
