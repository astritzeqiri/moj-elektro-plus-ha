// Styles use Home Assistant theme variables, so light/dark themes apply.

export const STYLES = `
:host {
  display: block;
  min-height: 100vh;
  background: var(--primary-background-color, #fafafa);
  color: var(--primary-text-color, #212121);
  font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, sans-serif));
  --me-import: var(--energy-grid-consumption-color, #488fc2);
  --me-export: var(--energy-grid-return-color, #8353d1);
  --me-flagged: var(--warning-color, #ffa600);
  --me-missing: var(--disabled-text-color, #bdbdbd);
  --me-ok: var(--success-color, #43a047);
  --me-radius: var(--ha-card-border-radius, 12px);
  --me-line: var(--divider-color, rgba(0, 0, 0, 0.12));
  --me-quiet: var(--secondary-text-color, #727272);
  --me-hover: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06);
  --me-press: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
}
* { box-sizing: border-box; }
::selection { background: var(--me-press); }
.visually-hidden {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip: rect(0 0 0 0); white-space: nowrap;
}
.ic { width: 20px; height: 20px; fill: currentColor; flex: none; }

/* Header bar, matching Home Assistant's own panels. */
.toolbar {
  display: flex; align-items: center; gap: 4px;
  min-height: var(--header-height, 56px); padding: 0 12px 0 16px;
  background: var(--app-header-background-color, var(--primary-color));
  color: var(--app-header-text-color, var(--text-primary-color, #fff));
  border-bottom: var(--app-header-border-bottom, none);
  position: sticky; top: 0; z-index: 2;
  padding-top: env(safe-area-inset-top);
}
.toolbar h1 { font-size: 20px; font-weight: 400; margin: 0 0 0 4px; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.toolbar-actions { display: flex; align-items: center; gap: 4px; }
.toolbar .meter-pick select {
  min-width: 0; max-width: 220px; color: inherit; background: transparent;
  border-color: rgba(var(--rgb-text-primary-color, 255, 255, 255), 0.4);
}
.toolbar select option { color: var(--primary-text-color); background: var(--card-background-color, #fff); }

.page { max-width: 1120px; margin: 0 auto; padding: 24px 24px 40px; display: grid; gap: 32px; }
/* Grid items default to their content width; let wide rows scroll instead. */
.page > * { min-width: 0; }

/* Buttons */
button {
  font: inherit; font-size: 14px; font-weight: 500; cursor: pointer;
  border-radius: 18px; padding: 0 16px; min-height: 36px;
  border: 1px solid var(--primary-color); background: var(--primary-color);
  color: var(--text-primary-color, #fff);
}
button:disabled { opacity: 0.45; cursor: default; }
.chip {
  background: transparent; color: var(--primary-text-color);
  border-color: var(--me-line); font-weight: 400;
}
.chip:not(:disabled):hover { background: var(--me-hover); }
.chip[aria-pressed="true"], .chip[aria-selected="true"] {
  background: var(--me-press); color: var(--primary-color);
  border-color: transparent; font-weight: 500;
}
.icon-btn {
  display: inline-grid; place-items: center; width: 40px; min-height: 40px; padding: 0;
  border: 0; border-radius: 50%; background: transparent; color: inherit;
}
.icon-btn:not(:disabled):hover { background: var(--me-hover); }
.text-btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 0 12px;
  border: 0; background: transparent; color: var(--primary-color);
}
.text-btn:not(:disabled):hover { background: var(--me-press); }
button:focus-visible, select:focus-visible, input:focus-visible,
#chart:focus-visible {
  outline: 2px solid var(--primary-color); outline-offset: 2px;
}

/* One segmented control for period length, kWh/€ and energy/power. */
.segmented {
  display: inline-flex; gap: 2px; padding: 3px; border-radius: 22px;
  background: var(--card-background-color, #fff); border: 1px solid var(--me-line);
}
.segmented button {
  min-height: 36px; padding: 0 14px; border: 0; border-radius: 18px;
  background: transparent; color: var(--primary-text-color); font-weight: 500;
}
.segmented button:not(:disabled):hover { background: var(--me-hover); }
.segmented button[aria-pressed="true"] { background: var(--me-press); color: var(--primary-color); }

/* Range controls */
.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.presets { display: flex; flex-wrap: wrap; gap: 6px; }
.chip[aria-expanded="true"] { border-color: var(--primary-color); }
.meter-pick select { min-width: 200px; }
select, input {
  font: inherit; font-size: 14px; color: var(--primary-text-color); min-height: 36px;
  background: var(--card-background-color, #fff);
  border: 1px solid var(--me-line); border-radius: 8px; padding: 4px 10px;
}
.custom-fields { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; flex-basis: 100%; }
.custom-fields[hidden] { display: none; }
.field { display: grid; gap: 4px; font-size: 12px; color: var(--me-quiet); }

/* Period heading: what the numbers below describe. */
.period { display: grid; gap: 12px; }
.period-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; }
.period-title { display: flex; align-items: center; gap: 4px; min-width: 0; margin-left: -10px; }
.period-name { min-width: 0; padding: 0 4px; }
.period h2 { font-size: 26px; font-weight: 400; line-height: 1.2; margin: 0; text-wrap: balance; }
.icon-btn.nav { width: 44px; min-height: 44px; }
.meter-name { margin: 2px 0 0; color: var(--me-quiet); font-size: 13px; }

/* Hero: the answer first (the cost, or the energy without prices), the other figures beside it. */
.hero {
  display: grid; grid-template-columns: minmax(0, 3fr) minmax(260px, 2fr); gap: 28px 40px; align-items: center;
  background: var(--card-background-color, #fff); border: 1px solid var(--me-line);
  border-radius: calc(var(--me-radius) + 4px); padding: 28px 32px;
  box-shadow: var(--ha-card-box-shadow, none);
}
.hero-lead { display: grid; gap: 20px; min-width: 0; }
.hero .bill-lead { margin: 0; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 20px 48px; }
.hero .bill-lead div { display: grid; gap: 4px; align-content: start; }
.hero .bill-lead dt { font-size: 13px; color: var(--me-quiet); }
.hero .bill-lead dd { margin: 0; display: grid; gap: 6px; font-size: 14px; }
.hero .bill-lead .amount { font-size: 34px; line-height: 1.1; font-variant-numeric: tabular-nums; }
.hero .bill-lead .main .amount { font-size: 52px; line-height: 1.05; }
.hero .bill-lead .sub { font-size: 13px; margin: 0; }
.hero .figures dd small { font-size: 13px; }
.total { display: grid; gap: 6px; }
.total-label, .figures dt { font-size: 13px; color: var(--me-quiet); }
.total-value { font-size: 52px; line-height: 1.1; font-weight: 400; font-variant-numeric: tabular-nums; }
.total-value small, .figures small { font-size: 0.5em; color: var(--me-quiet); font-weight: 400; }
.total-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 13px; }
.pill { display: inline-block; padding: 2px 10px; border-radius: 10px; font-size: 12px; font-weight: 500; }
.pill.ok { color: var(--me-ok); background: rgba(var(--rgb-success-color, 67, 160, 71), 0.14); }
.pill.partial { color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.22); }
.quiet { color: var(--me-quiet); }
.figures {
  margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 24px; padding-left: 32px; border-left: 1px solid var(--me-line); align-content: center; align-self: stretch;
}
.figures div { display: grid; gap: 4px; align-content: start; }
.figures dd { margin: 0; font-size: 20px; font-variant-numeric: tabular-nums; }
.figures dd .quiet { font-size: 14px; }
.sub { display: block; font-size: 12px; color: var(--me-quiet); margin-top: 2px; }

/* Sections below the hero: a heading on the page, no box around them. */
.section-title { font-size: 18px; font-weight: 500; margin: 0; }
.chart-section { display: grid; gap: 12px; min-width: 0; }
.chart-section .chart-head { margin-bottom: 0; }
.detail-bar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px;
  min-height: 48px; padding: 6px 8px 6px 16px; border-radius: 10px; font-size: 14px; font-variant-numeric: tabular-nums;
  background: var(--card-background-color, #fff); border: 1px solid var(--me-line);
}
.detail-bar strong { font-weight: 500; }
svg .weekend { fill: var(--me-hover); }
svg .future { fill: var(--me-line); }
.sw.weekend { background: var(--me-hover); outline: 1px solid var(--me-line); }
.sw.avg { width: 14px; height: 0; border-radius: 0; border-top: 1px dashed var(--primary-text-color); }

/* Chart */
.card {
  background: var(--card-background-color, #fff);
  border-radius: var(--me-radius); border: 1px solid var(--me-line);
  box-shadow: var(--ha-card-box-shadow, none); padding: 16px 20px;
}
h2 { font-size: 16px; font-weight: 500; margin: 0; }
.chart-head { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.chart-tools, .seg { display: flex; flex-wrap: wrap; gap: 6px; }
.chart-wrap { width: 100%; overflow: hidden; }
#chart { width: 100%; border-radius: 8px; }
svg:not(.ic) { display: block; max-width: 100%; height: auto; }
svg .grid { stroke: var(--me-line); stroke-width: 1; }
svg .zero { stroke: var(--me-quiet); stroke-width: 1; }
svg .axis { fill: var(--me-quiet); font-size: 11px; font-variant-numeric: tabular-nums; }
svg .bar.import { fill: var(--me-import); }
svg .bar.export { fill: var(--me-export); }
svg .bar.flagged { fill: var(--me-flagged); }
svg .bar.partial { opacity: 0.6; }
svg .missing { fill: var(--me-missing); }
svg .bar { transition: opacity 0.15s ease-out; }
svg.has-active .bar:not(.active), svg.has-active .missing:not(.active) { opacity: 0.45; }
svg .avg { stroke: var(--primary-text-color); stroke-width: 1; stroke-dasharray: 4 4; opacity: 0.55; }
svg .avg-label {
  fill: var(--primary-text-color); font-weight: 500;
  paint-order: stroke; stroke: var(--card-background-color, #fff); stroke-width: 4px; stroke-linejoin: round;
}
svg .hit { fill: transparent; }
.tooltip { min-height: 22px; font-size: 13px; margin-top: 6px; font-variant-numeric: tabular-nums; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 12px; color: var(--me-quiet); }
.sw { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 6px; vertical-align: middle; }
.sw.import { background: var(--me-import); } .sw.export { background: var(--me-export); }
.sw.flagged { background: var(--me-flagged); } .sw.missing { background: var(--me-missing); }
.legend .hint { margin-left: auto; }
#chart.drill .hit { cursor: pointer; }

.table-wrap { max-height: 420px; overflow: auto; margin-top: 12px; }
table { border-collapse: collapse; width: 100%; font-size: 13px; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--me-line); }
thead th { position: sticky; top: 0; background: var(--card-background-color, #fff); }

/* Billing */
.billing { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; min-width: 0; padding-top: 28px; border-top: 1px solid var(--me-line); }
.bill-grid { display: grid; grid-template-columns: minmax(0, 3fr) minmax(280px, 2fr); gap: 28px 56px; align-items: start; }
.bill-main { display: grid; gap: 12px; min-width: 0; }
.bill-side { display: grid; gap: 12px; min-width: 0; }
.disclosure { border-radius: var(--me-radius); background: var(--card-background-color, #fff); border: 1px solid var(--me-line); }
.disclosure-head {
  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 0 16px;
  border: 0; border-radius: var(--me-radius); background: transparent; color: var(--primary-text-color);
  font-weight: 400; text-align: left;
}
.disclosure-head:hover { background: var(--me-hover); }
.disclosure-head .chev { color: var(--me-quiet); transition: transform 0.15s ease-out; }
.disclosure-head[aria-expanded="true"] .chev { transform: rotate(90deg); }
.disclosure-title { flex: 1; font-size: 15px; }
.disclosure-summary { font-size: 13px; color: var(--me-quiet); text-align: right; font-variant-numeric: tabular-nums; }
.disclosure-body { padding: 4px 16px 16px; display: grid; gap: 12px; min-width: 0; }
.disclosure-body[hidden] { display: none; }
.source-note {
  display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: var(--me-radius); font-size: 13px;
  background: rgba(var(--rgb-info-color, 3, 155, 229), 0.08); border: 1px solid rgba(var(--rgb-info-color, 3, 155, 229), 0.3);
}
.source-note .ic { color: var(--info-color, #039be5); }
.source-note p { margin: 0; }
.billing a, .banner a { color: var(--primary-color); }
.billing th[scope="row"] { white-space: nowrap; }
.billing .chart-head { margin-bottom: 0; }
/* The bill for the selected period: what it costs, then how it adds up. */
.bill { display: grid; gap: 16px; }
.bill-title { font-size: 20px; font-weight: 400; line-height: 1.25; margin: 4px 0 0; text-wrap: balance; }
.bill-lead { margin: 0; display: flex; flex-wrap: wrap; gap: 16px 56px; }
.bill-lead div { display: grid; gap: 4px; align-content: start; }
.bill-lead dt { font-size: 13px; color: var(--me-quiet); }
.bill-lead dd { margin: 0; font-size: 40px; line-height: 1.1; font-variant-numeric: tabular-nums; }
.bill-lead .sub { font-size: 13px; margin-top: 4px; }
.bill-lead .pill { vertical-align: 1px; margin-right: 4px; }
.bill-lead .forecast dd { color: var(--me-quiet); }
.bill-lead .forecast dd .sub { color: var(--me-quiet); }
.share { display: grid; gap: 6px; margin-top: -4px; }
.share .track { height: 6px; border-radius: 3px; background: var(--me-line); overflow: hidden; }
.share .track span { display: block; height: 100%; border-radius: 3px; background: var(--me-import); transition: width 0.3s ease-out; }
.share .sub { margin: 0; display: flex; justify-content: space-between; gap: 12px; font-variant-numeric: tabular-nums; }
.bill-body {
  display: grid; grid-template-columns: minmax(0, 3fr) minmax(220px, 2fr); gap: 20px 48px; align-items: start;
  padding-top: 16px; border-top: 1px solid var(--me-line);
}
.bill .table-wrap { max-height: none; overflow-x: auto; }
.statement { font-size: 14px; }
.statement td { white-space: nowrap; }
.billing .statement th[scope="row"] { white-space: normal; }
.statement th, .statement td { padding: 7px 0; }
.statement td { padding-left: 16px; }
.statement thead th { font-size: 12px; font-weight: 400; color: var(--me-quiet); position: static; }
.statement tr.info th, .statement tr.info td { color: var(--me-quiet); }
.statement td:nth-child(3) { color: var(--me-quiet); }
.statement tr.sum th, .statement tr.sum td { border-top: 1px solid var(--primary-text-color); }
.statement tr.total-row th, .statement tr.total-row td { font-size: 16px; padding-top: 10px; }
.bill-facts { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 24px; }
.bill-facts div { display: grid; gap: 4px; align-content: start; min-width: 0; }
.bill-facts dt { font-size: 13px; color: var(--me-quiet); }
.bill-facts dd { margin: 0; font-size: 20px; font-variant-numeric: tabular-nums; }
.bill-facts small { font-size: 0.6em; color: var(--me-quiet); }
.bill > .small + .small { margin-top: -10px; }
button.link {
  min-height: 0; padding: 0; border: 0; border-radius: 4px; background: none;
  color: var(--primary-color); font-weight: 400; font-size: inherit; text-align: left;
}
button.link:hover { text-decoration: underline; text-underline-offset: 3px; }
/* The real bill, next to the calculated one: its own colour, and the
   difference coloured by whether more or less was paid. */
:host { --me-actual: var(--mojelektro-actual-color, #26a69a); }
.bill-lead .actual { border-left: 3px solid var(--me-actual); padding-left: 14px; }
.bill-lead .actual dt { color: var(--me-actual); font-weight: 500; }
.bill-lead .actual .amount { color: var(--me-actual); }
.diff.more { color: var(--error-color, #db4437); }
.diff.less, .diff.match { color: var(--success-color, #43a047); }
.history th.actual-col, .history td.actual { color: var(--me-actual); }
.bill-lead .actual dd.actual-add, .bill-lead .actual dd.actual-form { font-size: 14px; line-height: 1.4; }
.bill-lead .actual-add .text-btn { margin-left: -12px; font-size: 15px; }
.bill-lead .actual button.link { font-size: 13px; margin-left: 4px; }
.bill-lead .actual-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.amount-field { position: relative; display: inline-flex; align-items: center; }
.amount-field input { width: 9em; padding-right: 28px; font-size: 16px; font-variant-numeric: tabular-nums; text-align: right; }
.amount-field span { position: absolute; right: 10px; color: var(--me-quiet); pointer-events: none; }
.amount-field input[aria-invalid="true"] { border-color: var(--error-color, #db4437); }
.sub.error { color: var(--error-color, #db4437); }
.text-btn.danger { color: var(--error-color, #db4437); }
.history td.actual { font-variant-numeric: tabular-nums; white-space: nowrap; }
.history td.actual .sub { display: block; font-size: 12px; }
.history tr[aria-current] th, .history tr[aria-current] td { background: var(--me-hover); }
.history tr[aria-current] button.link { font-weight: 500; }
.billing table th[scope="row"] { font-weight: 400; }
.billing td, .billing thead th:not(:first-child) { text-align: right; }
.billing td.quiet { text-align: left; }
.billing tr.sum th, .billing tr.sum td { font-weight: 500; }
.billing tr.total-row th, .billing tr.total-row td { border-bottom: 0; font-size: 15px; }
.billing .table-wrap { margin-top: 0; }
.facts.tariff { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px 24px; }
.small { font-size: 12px; margin: 0; }

/* Delayed-data notice and data status: always visible, never loud. */
.status {
  display: flex; flex-wrap: wrap; align-items: center; gap: 12px 32px;
  padding: 20px 0 0; border-top: 1px solid var(--me-line); font-size: 13px;
}
.status .foot { flex-basis: 100%; }
.delayed { display: flex; gap: 10px; align-items: flex-start; flex: 1 1 100%; color: var(--me-quiet); }
.delayed p { margin: 0; max-width: 72ch; }
.delayed strong { color: var(--primary-text-color); font-weight: 500; }
.delayed .ic { color: var(--info-color, #039be5); margin-top: 1px; }
.facts { margin: 0; display: flex; flex-wrap: wrap; gap: 8px 32px; }
.facts dt { font-size: 12px; color: var(--me-quiet); }
.facts dd { margin: 0; font-variant-numeric: tabular-nums; }
.progress { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.progress progress { width: 180px; height: 6px; accent-color: var(--primary-color); }
.progress.ok { color: var(--me-ok); }
.progress.warn, .warn { color: var(--error-color, #db4437); }
.actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-left: auto; }
.muted, .foot { color: var(--me-quiet); font-size: 13px; }
.foot { margin: 0; }

/* States */
.banner { padding: 10px 14px; border-radius: 8px; background: var(--card-background-color); border: 1px solid currentColor; }
.banner.info { color: var(--info-color, #039be5); }
.loading { opacity: 0.55; transition: opacity 0.2s ease-out; }
.state { padding: 32px 16px; text-align: center; color: var(--me-quiet); }
.error h2 { color: var(--error-color, #db4437); }

@media (max-width: 720px) {
  .page { padding: 12px 16px 24px; gap: 14px; }
  .page { gap: 24px; }
  .hero { grid-template-columns: 1fr; gap: 20px; padding: 20px; }
  .figures { padding-left: 0; border-left: 0; padding-top: 16px; border-top: 1px solid var(--me-line); }
  .total-value, .hero .bill-lead .main .amount { font-size: 40px; }
  .hero .bill-lead .amount { font-size: 28px; }
  .bill-grid { grid-template-columns: minmax(0, 1fr); }
  .period h2 { font-size: 22px; }
  .spans { width: 100%; overflow-x: auto; scrollbar-width: none; }
  .spans button { flex: 1 0 auto; padding: 0 10px; }
  .toolbar .meter-pick select { max-width: 140px; }
  .bill-body { grid-template-columns: minmax(0, 1fr); }
  .bill-lead { gap: 16px 32px; }
  .bill-lead dd { font-size: 32px; }
  .bill-title { font-size: 18px; }
  .billing .seg { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 -14px; padding: 2px 14px; }
  .billing .seg .chip { flex: none; }
  .billing .costs .detail { display: none; }
  .card { padding: 14px; }
  .meter-pick, .meter-pick select { width: 100%; }
  /* One swipeable row of presets instead of four rows of chips. */
  .controls { display: grid; grid-template-columns: minmax(0, 1fr); }
  .presets {
    flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; min-width: 0;
    margin: 0 -16px; padding: 2px 16px; scroll-padding-inline: 16px;
  }
  .presets::-webkit-scrollbar { display: none; }
  .presets .chip { flex: none; }
  .custom-fields .field { flex: 1 1 130px; }
  .actions { margin-left: 0; }
  .legend .hint { margin-left: 0; flex-basis: 100%; }
}
@media (prefers-reduced-motion: reduce) { .loading, svg .bar, .share span { transition: none; } }
`;
