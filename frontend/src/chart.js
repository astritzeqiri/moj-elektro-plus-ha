// Small dependency-free SVG bar chart. Colours come from HA theme variables.

import { escapeHtml } from "./format.js";

const PAD = { top: 12, right: 8, bottom: 26, left: 48 };

function niceMax(value) {
  if (!(value > 0)) return 1;
  const exp = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (step * exp >= value) return step * exp;
  }
  return 10 * exp;
}

/**
 * @param {object} opts
 * @param {Array} opts.points  server points
 * @param {string} opts.resolution  interval | day | month
 * @param {string} opts.mode  energy | power (power only for intervals)
 * @param {number} opts.width
 * @param {number} opts.height
 * @param {number|null} opts.active  highlighted index
 * @param {(p: object) => string} opts.label  x label for a point
 * @param {(v: number) => string} opts.fmt  number formatter
 * @param {string} [opts.averageLabel]  label of the dashed average line (days and months only)
 *
 * Points with `future: true` are days not published yet (the rest of the
 * current month): drawn as faint slots, never as missing data.
 */
export function renderChart(opts) {
  const { points, resolution, mode, width, height, active, label, fmt, averageLabel } = opts;
  const factor = resolution === "interval" && mode === "power" ? 4 : 1;
  // Only draw the export half when something was exported: a register that
  // reports zero everywhere would otherwise take up half of the chart.
  const hasExport = points.some((p) => p.export > 0);
  const imports = points.map((p) => (p.import == null ? null : p.import * factor));
  const exports = points.map((p) => (p.export == null ? null : p.export * factor));
  const maxUp = niceMax(Math.max(0, ...imports.filter((v) => v != null)));
  const maxDown = hasExport ? niceMax(Math.max(0, ...exports.filter((v) => v != null))) : 0;
  const plotW = Math.max(10, width - PAD.left - PAD.right);
  const plotH = Math.max(10, height - PAD.top - PAD.bottom);
  const total = maxUp + maxDown || 1;
  const zeroY = PAD.top + (plotH * maxUp) / total;
  const scale = plotH / total;
  const n = Math.max(points.length, 1);
  const slot = plotW / n;
  const barW = Math.max(1, slot * (n > 200 ? 1 : 0.72));
  const parts = [];

  // Weekends behind the daily bars: usage follows the week.
  if (resolution === "day") {
    points.forEach((p, i) => {
      const [y, m, d] = String(p.start).slice(0, 10).split("-").map(Number);
      const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      if (weekday === 0 || weekday === 6)
        parts.push(`<rect x="${PAD.left + i * slot}" y="${PAD.top}" width="${slot}" height="${plotH}" class="weekend"/>`);
    });
  }

  // Grid and axis labels.
  for (const frac of [0, 0.5, 1]) {
    const v = maxUp * frac;
    const y = zeroY - v * scale;
    parts.push(
      `<line x1="${PAD.left}" x2="${width - PAD.right}" y1="${y}" y2="${y}" class="grid"/>`,
      `<text x="${PAD.left - 6}" y="${y + 4}" class="axis" text-anchor="end">${escapeHtml(fmt(v))}</text>`,
    );
  }
  if (hasExport) {
    const y = zeroY + maxDown * scale;
    parts.push(
      `<line x1="${PAD.left}" x2="${width - PAD.right}" y1="${y}" y2="${y}" class="grid"/>`,
      `<text x="${PAD.left - 6}" y="${y + 4}" class="axis" text-anchor="end">−${escapeHtml(fmt(maxDown))}</text>`,
    );
  }

  // Rounded ends on the side away from the zero line, where bars are wide enough.
  const radius = Math.min(4, barW / 4);
  const bar = (x, y, h, up, cls, i) => {
    const r = Math.min(radius, h);
    if (r < 1) return `<rect x="${x}" y="${y}" width="${barW}" height="${h}" class="${cls}" data-i="${i}"/>`;
    const d = up
      ? `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + barW - r}Q${x + barW},${y} ${x + barW},${y + r}V${y + h}Z`
      : `M${x},${y}V${y + h - r}Q${x},${y + h} ${x + r},${y + h}H${x + barW - r}Q${x + barW},${y + h} ${x + barW},${y + h - r}V${y}Z`;
    return `<path d="${d}" class="${cls}" data-i="${i}"/>`;
  };

  points.forEach((p, i) => {
    const x = PAD.left + i * slot + (slot - barW) / 2;
    const cls = [];
    if (i === active) cls.push("active");
    // Only single 15-minute values are coloured by quality; for totals the
    // flagged count is shown in the tooltip and table instead.
    const flagged = resolution === "interval" && p.import_q && p.import_q.length > 0;
    const partial = resolution !== "interval" && p.present > 0 && p.present < p.expected;
    if (p.future) {
      parts.push(`<rect x="${x}" y="${zeroY - 2}" width="${barW}" height="2" class="future"/>`);
      return;
    }
    if (imports[i] == null) {
      // Missing data is drawn as a marker, never as a zero-height bar.
      parts.push(
        `<rect x="${x}" y="${zeroY - 3}" width="${barW}" height="3" class="missing ${cls.join(" ")}" data-i="${i}"/>`,
      );
    } else {
      const h = Math.max(imports[i] * scale, imports[i] > 0 ? 1 : 0);
      parts.push(bar(x, zeroY - h, h, true, `bar import ${flagged ? "flagged" : ""} ${partial ? "partial" : ""} ${cls.join(" ")}`, i));
    }
    if (hasExport && exports[i] != null) {
      const h = Math.max(exports[i] * scale, exports[i] > 0 ? 1 : 0);
      parts.push(bar(x, zeroY, h, false, `bar export ${cls.join(" ")}`, i));
    }
    // Hit area for pointer selection.
    parts.push(
      `<rect x="${PAD.left + i * slot}" y="${PAD.top}" width="${slot}" height="${plotH}" class="hit" data-i="${i}"/>`,
    );
  });

  parts.push(
    `<line x1="${PAD.left}" x2="${width - PAD.right}" y1="${zeroY}" y2="${zeroY}" class="zero"/>`,
  );

  // A dashed line at the average of the complete days or months, so a high or
  // low one stands out without reading every value.
  if (averageLabel && resolution !== "interval") {
    const full = points
      .map((p, i) => ({ p, v: imports[i] }))
      .filter(({ p, v }) => v != null && !p.future && !(p.present > 0 && p.expected && p.present < p.expected));
    if (full.length > 1) {
      const avg = full.reduce((sum, { v }) => sum + v, 0) / full.length;
      const y = zeroY - avg * scale;
      parts.push(
        `<line x1="${PAD.left}" x2="${width - PAD.right}" y1="${y}" y2="${y}" class="avg"/>`,
        `<text x="${width - PAD.right}" y="${y - 5}" class="axis avg-label" text-anchor="end">${escapeHtml(averageLabel)} ${escapeHtml(fmt(avg))}</text>`,
      );
    }
  }

  // X labels: at most ~8, evenly spaced.
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / 70))));
  points.forEach((p, i) => {
    if (i % every) return;
    const x = PAD.left + i * slot + slot / 2;
    parts.push(
      `<text x="${x}" y="${height - 8}" class="axis" text-anchor="middle">${escapeHtml(label(p))}</text>`,
    );
  });

  const state = active != null && points[active] ? ' class="has-active"' : "";
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"${state} aria-hidden="true" focusable="false">${parts.join("")}</svg>`;
}
