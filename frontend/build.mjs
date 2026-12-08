// Reproducible build: bundles src/ into the integration package.
//   npm ci && npm run build
// `--check` verifies the committed bundle equals a fresh build (used in CI).

import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../custom_components/mojelektro_plus/frontend");
const check = process.argv.includes("--check");

// The sidebar page and the dashboard card are separate files: the card is
// loaded on every dashboard, so it only carries what it needs.
const bundles = [
  { entry: "src/panel.js", file: "mojelektro-panel.js", banner: "Moj Elektro Plus panel" },
  { entry: "src/card.js", file: "mojelektro-card.js", banner: "Moj Elektro Plus dashboard card" },
  // Loaded by the card only when a day is opened; the panel bundles it itself.
  { entry: "src/day-dialog.js", file: "mojelektro-day.js", banner: "Moj Elektro Plus day dialog" },
];

let stale = false;
for (const bundle of bundles) {
  const result = await build({
    entryPoints: [resolve(here, bundle.entry)],
    bundle: true,
    format: "esm",
    target: "es2021",
    minify: true,
    legalComments: "none",
    write: false,
    banner: { js: `/* ${bundle.banner}. Source: frontend/src (MIT). Built with esbuild. */` },
  });
  const code = result.outputFiles[0].text;
  const out = resolve(outDir, bundle.file);
  if (check) {
    let current = "";
    try {
      current = readFileSync(out, "utf8");
    } catch {
      // missing file: out of date
    }
    if (current !== code) {
      console.error(`${bundle.file} is out of date. Run \`npm run build\` in frontend/ and commit it.`);
      stale = true;
    }
  } else {
    writeFileSync(out, code);
    console.log(`Wrote ${out} (${code.length} bytes)`);
  }
}
if (check) {
  if (stale) process.exit(1);
  console.log("Bundles are up to date.");
}
