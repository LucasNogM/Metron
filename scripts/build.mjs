#!/usr/bin/env node
/* Generates index.html and calculators/<group>/<slug>.html from
   assets/calculators.json and assets/i18n/*.json. Text is written in English;
   assets/shared/i18n.js swaps it at runtime.
   Run: node scripts/build.mjs */
import { readFile, writeFile, mkdir, rm, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const pagesDir = "calculators";

const catalog = JSON.parse(await readFile(path.join(root, "assets/calculators.json"), "utf8"));
const { site, groups, calculators } = catalog;

const i18n = {};
for (const lang of site.langs) {
  i18n[lang] = JSON.parse(await readFile(path.join(root, `assets/i18n/${lang}.json`), "utf8"));
}

// Browsers keep old CSS when the file name does not change, so the link gets a hash of the CSS.
const cssVersion = createHash("sha256")
  .update(await readFile(path.join(root, "assets/theme.css")))
  .update(await readFile(path.join(root, "assets/styles.css")))
  .digest("hex")
  .slice(0, 10);

// The same problem hits the calculator scripts: a fresh page with an old cached
// script leaves new outputs blank ("—"). The script tag gets a hash of every
// JavaScript file, so any change to the code changes the address.
async function jsFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await jsFiles(full)));
    else if (entry.isFile() && entry.name.endsWith(".js")) files.push(full);
  }
  return files.sort();
}

const jsHash = createHash("sha256");
for (const file of [...(await jsFiles(path.join(root, "assets/calc"))), ...(await jsFiles(path.join(root, "assets/shared")))]) {
  jsHash.update(await readFile(file));
}
const jsVersion = jsHash.digest("hex").slice(0, 10);

/* ---------- checks ---------- */

// An output is a key, or a key with a unit to show next to the number.
const outputsOf = (calc) => calc.outputs.map((output) => (typeof output === "string" ? { key: output } : output));

const missing = [];
const need = (condition, label) => {
  if (!condition) missing.push(label);
};

for (const lang of site.langs) {
  const t = i18n[lang];
  for (const key of ["homeTitle", "homeHeading", "tagline", "description"]) {
    need(t.site?.[key], `${lang}: site.${key}`);
  }
  for (const key of [
    "language", "home", "categories", "navPrevious", "navNext", "reset", "results", "optional", "increase", "decrease", "brazil",
    "errorRequired", "errorNumber", "errorMin", "errorMax", "howItWorks",
    "copy", "copied", "related", "searchPlaceholder", "searchEmpty", "tableYear"
  ]) {
    need(t.ui?.[key], `${lang}: ui.${key}`);
  }
  for (const group of groups) {
    need(t.groups?.[group.key]?.name, `${lang}: groups.${group.key}.name`);
    need(t.groups?.[group.key]?.description, `${lang}: groups.${group.key}.description`);
  }
  for (const calc of calculators) {
    const c = t.calculators?.[calc.slug];
    if (!c) {
      missing.push(`${lang}: calculators.${calc.slug}`);
      continue;
    }
    for (const key of ["title", "description", "summary"]) need(c[key], `${lang}: ${calc.slug}.${key}`);
    for (const field of calc.fields) need(c.fields?.[field.key], `${lang}: ${calc.slug}.fields.${field.key}`);
    for (const field of calc.fields) {
      if (field.type === "select") continue;
      need(c.units?.[field.unit] !== undefined, `${lang}: ${calc.slug}.units.${field.unit}`);
    }
    for (const field of calc.fields) {
      if (!field.select) continue;
      // A dynamic list (months, days) is filled by the page, not by this build.
      const dynamic = typeof field.select.options === "string";
      if (dynamic) {
        if (field.select.options === "months") {
          for (const key of Object.keys(c.calendars || {})) {
            need(Array.isArray(c.months?.[key]), `${lang}: ${calc.slug}.months.${key}`);
          }
        }
        continue;
      }
      need(c.selects?.[field.select.key], `${lang}: ${calc.slug}.selects.${field.select.key}`);
      for (const option of field.select.options) {
        need(c.selects?.[field.select.key]?.[option], `${lang}: ${calc.slug}.selects.${field.select.key}.${option}`);
      }
    }
    for (const output of outputsOf(calc)) {
      need(c.outputs?.[output.key], `${lang}: ${calc.slug}.outputs.${output.key}`);
      if (output.unit) need(c.units?.[output.unit] !== undefined, `${lang}: ${calc.slug}.units.${output.unit}`);
    }
    for (const field of calc.fields) need(c.hints?.[field.key], `${lang}: ${calc.slug}.hints.${field.key}`);
    for (const output of outputsOf(calc)) need(c.hints?.[output.key], `${lang}: ${calc.slug}.hints.${output.key}`);
    need(Array.isArray(c.notes) && c.notes.length > 0, `${lang}: ${calc.slug}.notes`);
    need(Array.isArray(c.examples) && c.examples.length > 0, `${lang}: ${calc.slug}.examples`);
    need(Array.isArray(calc.formula?.lines) && calc.formula.lines.length > 0, `${calc.slug}: formula.lines in calculators.json`);
    need(Array.isArray(c.formula?.terms) && c.formula.terms.length > 0, `${lang}: ${calc.slug}.formula.terms`);
  }
}

if (missing.length > 0) {
  console.error("Missing translations or data:");
  for (const item of missing) console.error(`  - ${item}`);
  process.exit(1);
}

/* ---------- helpers ---------- */

const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const siteUrl = site.baseUrl.replace(/\/$/, "");
const abs = (relative) => `${siteUrl}/${relative}`;

const prefixOf = (relative) => {
  const depth = path.posix.dirname(relative).split("/").filter(Boolean).length;
  return "../".repeat(depth);
};

/* The four nearest calculators: first the same group, then the nearest group,
   and inside a group the nearest places in the list. */
function relatedFor(calc) {
  const groupOrder = (key) => groups.find((group) => group.key === key)?.order ?? 0;
  const distance = (item) =>
    (item.group === calc.group
      ? 0
      : 1000 + Math.abs(groupOrder(item.group) - groupOrder(calc.group)) * 100) +
    Math.abs((item.order ?? 0) - (calc.order ?? 0));

  return calculators
    .filter((item) => item.slug !== calc.slug)
    .map((item) => ({ item, score: distance(item) }))
    .sort((a, b) => a.score - b.score || a.item.slug.localeCompare(b.item.slug))
    .slice(0, 4)
    .map((entry) => entry.item);
}

const iconCache = new Map();
async function iconMarkup(file) {
  let markup = iconCache.get(file);
  if (!markup) {
    const raw = await readFile(path.join(root, "assets", "icons", file), "utf8");
    markup = raw.replace(/<\?xml[^>]*>\s*/g, "").replace(/<!--[\s\S]*?-->/g, "").trim();
    iconCache.set(file, markup);
  }
  return markup;
}

// A small round flag, in the corner of a card and next to the title, marks the
// calculators that only apply to one country. The colors come from theme.css.
const flagShapes = {
  br: `<circle cx="12" cy="12" r="12" fill="var(--flag-br-green)"/><path d="M12 4.6 19.6 12 12 19.4 4.4 12Z" fill="var(--flag-br-yellow)"/><circle cx="12" cy="12" r="4.4" fill="var(--flag-br-blue)"/>`
};

function flagMarkup(calc) {
  const shapes = flagShapes[calc.country];
  if (!shapes) return "";
  return `<span class="flag" role="img" data-i18n-aria="ui.brazil" aria-label="${esc(t0.ui.brazil)}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${shapes}</svg></span>`;
}

const brandMark =
  `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 25V8l10 12L26 8v17"/></svg>`;

const t0 = i18n[site.defaultLang];

/* ---------- layout ---------- */

function head({ pagePath, assetPrefix, titleKey, titleSuffix = "", descriptionKey }) {
  const title = titleSuffix ? `${titleKey.text}${titleSuffix}` : titleKey.text;
  return `<html lang="${site.defaultLang}"
      data-langs="${site.langs.join(",")}"
      data-i18n-title="${titleKey.key}"
      data-title-suffix="${esc(titleSuffix)}"
      data-i18n-description="${descriptionKey.key}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(descriptionKey.text)}">
  <link rel="canonical" href="${esc(pagePath === "index.html" ? `${siteUrl}/` : abs(pagePath))}">
  <link rel="icon" href="${assetPrefix}assets/icons/favicon.svg" type="image/svg+xml">
  <meta name="theme-color" content="#0a0d10">
  <link rel="stylesheet" href="${assetPrefix}assets/theme.css?v=${cssVersion}">
  <link rel="stylesheet" href="${assetPrefix}assets/styles.css?v=${cssVersion}">
</head>`;
}

const chevronLeft = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14.5 6l-6 6 6 6"/></svg>`;
const chevronRight = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9.5 6l6 6-6 6"/></svg>`;

function header({ homeHref }) {
  const buttons = site.langs
    .map(
      (lang) =>
        `<button type="button" data-lang="${lang}" aria-pressed="${lang === site.defaultLang}">${lang.toUpperCase()}</button>`
    )
    .join("");
  const navLinks = groups
    .map(
      (group) =>
        `<a href="${homeHref}#${group.key}" data-i18n="groups.${group.key}.name">${esc(t0.groups[group.key].name)}</a>`
    )
    .join("");
  return `<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${homeHref}">${brandMark}<span>${esc(t0.site.name)}</span></a>
    <div class="nav-shell">
      <button type="button" class="nav-arrow nav-prev" data-nav-arrow="prev" data-i18n-aria="ui.navPrevious" aria-label="${esc(t0.ui.navPrevious)}">${chevronLeft}</button>
      <nav class="site-nav" data-i18n-aria="ui.categories">${navLinks}</nav>
      <button type="button" class="nav-arrow nav-next" data-nav-arrow="next" data-i18n-aria="ui.navNext" aria-label="${esc(t0.ui.navNext)}">${chevronRight}</button>
    </div>
    <div class="lang-switch" role="group" data-i18n-aria="ui.language">${buttons}</div>
  </div>
</header>`;
}

const footer = `<footer class="site-footer">
  <div class="wrap">
    <span>${esc(t0.site.name)}</span>
  </div>
</footer>`;

/* ---------- home ---------- */

async function homePage() {
  const pagePath = "index.html";
  const assetPrefix = "";
  const sectionList = [];

  for (const group of [...groups].sort((a, b) => a.order - b.order)) {
    const items = [];
    for (const calc of calculators
      .filter((item) => item.group === group.key)
      .sort((a, b) => a.order - b.order)) {
      const c = t0.calculators[calc.slug];
      const flag = flagMarkup(calc);
      items.push(`      <a class="card" href="${pagesDir}/${group.key}/${calc.slug}.html">${flag ? `\n        ${flag}` : ""}
        <span class="card-head">
          <span class="icon">${await iconMarkup(calc.icon)}</span>
          <h3 data-i18n="calculators.${calc.slug}.title">${esc(c.title)}</h3>
        </span>
        <p data-i18n="calculators.${calc.slug}.summary">${esc(c.summary)}</p>
      </a>`);
    }
    if (items.length === 0) continue;

    sectionList.push(`  <section class="group" id="${group.key}" data-group="${group.key}">
    <div class="group-head">
      <h2 data-i18n="groups.${group.key}.name">${esc(t0.groups[group.key].name)}</h2>
      <p data-i18n="groups.${group.key}.description">${esc(t0.groups[group.key].description)}</p>
    </div>
    <div class="grid">
${items.join("\n")}
    </div>
  </section>`);
  }

    const search = `  <div class="search">
    <div class="search-box">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="10.8" cy="10.8" r="6.8"/><path d="M15.8 15.8 20.4 20.4"/></svg>
      <input type="search" class="search-input" id="search" placeholder="${esc(t0.ui.searchPlaceholder)}" data-i18n-placeholder="ui.searchPlaceholder" data-i18n-aria="ui.searchPlaceholder" autocomplete="off" spellcheck="false">
    </div>
    <p class="search-empty" id="search-empty" role="status" data-i18n="ui.searchEmpty" hidden>${esc(t0.ui.searchEmpty)}</p>
  </div>`;

  return `<!doctype html>
${head({
    pagePath,
    assetPrefix,
    titleKey: { key: "site.homeTitle", text: t0.site.homeTitle },
    descriptionKey: { key: "site.description", text: t0.site.description }
  })}
<body>
${header({ homeHref: "index.html" })}
<main class="wrap">
  <div class="page-head">
    <h1 data-i18n="site.homeHeading">${esc(t0.site.homeHeading)}</h1>
    <p data-i18n="site.tagline">${esc(t0.site.tagline)}</p>
  </div>
${search}
${sectionList.join("\n")}
</main>
${footer}

<script type="module" src="assets/shared/search.js"></script>
<script type="module" src="assets/shared/nav-scroll.js"></script>
<script type="module" src="assets/shared/i18n.js"></script>
</body>
</html>
`;
}

/* ---------- calculator ---------- */

const infoIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 11.5v5"/><path d="M12 7.75h.01"/></svg>`;

const copyIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="8.6" y="8.6" width="11.8" height="11.8" rx="2"/><path d="M15.4 5.6V4.6a2 2 0 0 0-2-2H5.6a2 2 0 0 0-2 2v7.8a2 2 0 0 0 2 2h1"/></svg>`;

const chevronUp = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 14.5l6-6 6 6"/></svg>`;
const chevronDown = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9.5l6 6 6-6"/></svg>`;

// A small button with a short explanation. The tooltip is drawn by CSS, not by the browser.
function hintMarkup(calc, key) {
  const c = t0.calculators[calc.slug];
  return `<span class="hint">
            <button type="button" class="hint-btn" aria-describedby="tip-${calc.slug}-${key}" data-i18n-aria="ui.info">${infoIcon}</button>
            <span class="tip" role="tooltip" id="tip-${calc.slug}-${key}" data-i18n="calculators.${calc.slug}.hints.${key}">${esc(c.hints[key])}</span>
          </span>`;
}

function selectOptions(calc, s) {
  const c = t0.calculators[calc.slug];
  return s.options
    .map((option) => {
      const chosen = option === s.default ? " selected" : "";
      return `              <option value="${option}"${chosen} data-i18n="calculators.${calc.slug}.selects.${s.key}.${option}">${esc(c.selects[s.key][option])}</option>`;
    })
    .join("\n");
}

function fieldMarkup(calc, field) {
  const c = t0.calculators[calc.slug];
  const id = `f-${field.key}`;

  // Some fields are a choice only, with no number: the discount type, the loan system.
  if (field.type === "select") {
    const s = field.select;
    // Some lists depend on another field: the months of the chosen calendar.
    const dynamic = typeof s.options === "string";
    const options = dynamic ? "" : `\n${selectOptions(calc, s)}\n        `;
    const marker = dynamic ? ` data-options="${s.options}"` : "";
    return `      <div class="field" data-select-only="true">
        <label for="${id}"><span data-i18n="calculators.${calc.slug}.fields.${field.key}">${esc(c.fields[field.key])}</span>${hintMarkup(calc, field.key)}</label>
        <select class="select-field" id="${id}" data-select="${s.key}"${marker} data-i18n-aria="calculators.${calc.slug}.fields.${field.key}">${options}</select>
      </div>`;
  }
  const optional = field.required
    ? ""
    : `<span class="optional" data-i18n="ui.optional">${esc(t0.ui.optional)}</span>`;

  // A date has a picker of its own, with no unit and no arrows.
  if (field.type === "date") {
    const wanted = field.required ? ' data-required="true"' : "";
    const value = field.default ? ` value="${field.default}"` : "";
    return `      <div class="field">
        <label for="${id}"><span data-i18n="calculators.${calc.slug}.fields.${field.key}">${esc(c.fields[field.key])}</span>${optional}${hintMarkup(calc, field.key)}</label>
        <div class="input-wrap">
            <input id="${id}" name="${field.key}" type="date" data-key="${field.key}" data-type="date"${wanted}${value}>
          </div>
        <p class="error" data-error-for="${field.key}" hidden></p>
      </div>`;
  }
  // A text field keeps its own characters: letters of a hexadecimal number
  // are not a number, so there is no unit and no arrows.
  if (field.type === "text") {
    const wanted = field.required ? ' data-required="true"' : "";
    const value = field.default ? ` value="${esc(field.default)}"` : "";
    return `      <div class="field">
        <label for="${id}"><span data-i18n="calculators.${calc.slug}.fields.${field.key}">${esc(c.fields[field.key])}</span>${optional}${hintMarkup(calc, field.key)}</label>
        <div class="input-wrap">
            <input id="${id}" name="${field.key}" type="text" data-key="${field.key}" data-type="text"${wanted}${value} autocomplete="off" spellcheck="false">
          </div>
        <p class="error" data-error-for="${field.key}" hidden></p>
      </div>`;
  }
  const wanted = field.required ? ' data-required="true"' : "";
  const min = field.min === undefined || field.min === null ? "" : ` data-min="${field.min}"`;
  const max = field.max === undefined || field.max === null ? "" : ` data-max="${field.max}"`;
  const value = field.default === null || field.default === undefined ? "" : ` value="${field.default}"`;
  const hasUnit = field.unit !== "none";
  const isCurrency = field.unit === "currency";
  const unit = hasUnit
    ? `<span class="unit${isCurrency ? " unit-prefix" : ""}" aria-hidden="true" data-i18n="calculators.${calc.slug}.units.${field.unit}">${esc(c.units[field.unit])}</span>`
    : "";
  const prefix = isCurrency ? ' data-prefix="true"' : "";

  const input = `<input id="${id}" name="${field.key}" type="text" inputmode="decimal"
                 data-key="${field.key}" data-unit="${field.unit}"${prefix}${wanted}${min}${max}${value}
                 autocomplete="off" spellcheck="false">`;

  // Two small arrows inside the field raise or lower the number, so the
  // visitor can click instead of typing.
  const step = Number(field.step) || 1;
  const stepper = `
            <span class="stepper">
              <button type="button" class="step-btn" data-step="${step}" data-dir="up" data-i18n-aria="ui.increase">${chevronUp}</button>
              <button type="button" class="step-btn" data-step="${step}" data-dir="down" data-i18n-aria="ui.decrease">${chevronDown}</button>
            </span>`;

  const unitMarkup = hasUnit ? `\n            ${unit}` : "";
  const wrap = `<div class="input-wrap">${isCurrency ? unitMarkup : ""}
            ${input}${isCurrency ? "" : unitMarkup}${stepper}
          </div>`;

  // A select next to the input gives the unit of that number: per year or per month.
  let select = "";
  if (field.select) {
    const s = field.select;
    select = `
            <select class="unit-select" data-select="${s.key}" data-i18n-aria="calculators.${calc.slug}.fields.${field.key}">
${selectOptions(calc, s)}
            </select>`;
  }

  return `      <div class="field">
        <label for="${id}"><span data-i18n="calculators.${calc.slug}.fields.${field.key}">${esc(c.fields[field.key])}</span>${optional}${hintMarkup(calc, field.key)}</label>
        <div class="input-row">
          ${wrap.replaceAll("\n", "\n  ")}${select}
        </div>
        <p class="error" data-error-for="${field.key}" hidden></p>
      </div>`;
}

async function calculatorPage(calc) {
  const c = t0.calculators[calc.slug];
  const pagePath = `${pagesDir}/${calc.group}/${calc.slug}.html`;
  const assetPrefix = prefixOf(pagePath);

  // The main number is the one marked in calculators.json. It goes first, so it
  // takes the full width above the others.
  const all = outputsOf(calc);
  const main = all.findIndex((output) => output.emphasis);
  const ordered = main > 0 ? [all[main], ...all.filter((_, index) => index !== main)] : all;

  const outputs = ordered
    .map((output, index) => {
      const value = `<span class="out-value" data-out="${output.key}">—</span>`;
      let markup = value;
      if (output.unit) {
        const unit = `<span class="out-unit" data-i18n="calculators.${calc.slug}.units.${output.unit}">${esc(c.units[output.unit])}</span>`;
        // Money reads better with the symbol first, percent with the sign after.
        markup = output.unit === "currency" ? `${unit}${value}` : `${value}${unit}`;
      }
      const emphasized = output.emphasis || (main === -1 && index === 0);
      return `      <div class="result"${emphasized ? ' data-emphasis="true"' : ""}>
        <dt><span data-i18n="calculators.${calc.slug}.outputs.${output.key}">${esc(c.outputs[output.key])}</span>${hintMarkup(calc, output.key)}</dt>
        <dd>${markup}</dd>
      </div>`;
    })
    .join("\n");

  const notes = c.notes
    .map((note, index) => `        <p data-i18n="calculators.${calc.slug}.notes.${index}">${esc(note)}</p>`)
    .join("\n");

  const examples = c.examples
    .map((example, index) => `          <li data-i18n="calculators.${calc.slug}.examples.${index}">${esc(example)}</li>`)
    .join("\n");

  // The lines are written in calculators.json with markup, so the exponents are real
  // superscripts. Only the meaning of each letter is translated.
  const formulaLines = (calc.formula?.lines || [])
    .map((line) => `          <p class="formula-line">${line}</p>`)
    .join("\n");

  const formula = `<div class="formula">
        <div class="formula-lines">
${formulaLines}
        </div>
        <ul class="formula-terms">
${c.formula.terms
  .map((term, index) => `          <li data-i18n="calculators.${calc.slug}.formula.terms.${index}">${esc(term)}</li>`)
  .join("\n")}
        </ul>
      </div>`;

  const messages = JSON.stringify({
    errorRequired: t0.ui.errorRequired,
    errorNumber: t0.ui.errorNumber,
    errorMin: t0.ui.errorMin,
    errorMax: t0.ui.errorMax
  }).replaceAll("<", "\\u003c");

  // The INSS and the income tax tables change every year, so the page says which
  // year it uses, next to the notes that explain the math.
  const tableYear = calc.tablesYear
    ? `        <p class="table-year" data-i18n="ui.tableYear" data-i18n-vars='{"year": ${Number(calc.tablesYear)}}'>${esc(t0.ui.tableYear.replace("{year}", String(calc.tablesYear)))}</p>\n`
    : "";

  // Four nearby calculators, above "How it works", so the visitor sees what
  // else the site does before reading the theory.
  const related = relatedFor(calc);
  const relatedItems = await Promise.all(
    related.map(async (item) => {
      const rc = t0.calculators[item.slug];
      return `      <a class="card related-card" href="${item.group}/${item.slug}.html">
        <span class="icon">${await iconMarkup(item.icon)}</span>
        <span class="related-title" data-i18n="calculators.${item.slug}.title">${esc(rc.title)}</span>
      </a>`;
    })
  );
  const relatedSection = `  <section class="related">
    <h2 data-i18n="ui.related">${esc(t0.ui.related)}</h2>
    <div class="related-grid">
${relatedItems.join("\n")}
    </div>
  </section>`;

  return `<!doctype html>
${head({
    pagePath,
    assetPrefix,
    titleKey: { key: `calculators.${calc.slug}.title`, text: c.title },
    titleSuffix: ` — ${t0.site.name}`,
    descriptionKey: { key: `calculators.${calc.slug}.description`, text: c.description }
  })}
<body data-group="${calc.group}">
${header({ homeHref: `${assetPrefix}index.html` })}
<main class="wrap">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="${assetPrefix}index.html" data-i18n="ui.home">${esc(t0.ui.home)}</a> /
    <a href="${assetPrefix}index.html#${calc.group}" data-i18n="groups.${calc.group}.name">${esc(t0.groups[calc.group].name)}</a> /
    <span data-i18n="calculators.${calc.slug}.title">${esc(c.title)}</span>
  </nav>
  <div class="calc-head">
    <h1>${await iconMarkup(calc.icon)}<span data-i18n="calculators.${calc.slug}.title">${esc(c.title)}</span>${flagMarkup(calc)}</h1>
    <p data-i18n="calculators.${calc.slug}.description">${esc(c.description)}</p>
  </div>
  <div class="calc-body">
    <form class="panel form" data-calc="${calc.slug}" novalidate>
${calc.fields.map((field) => fieldMarkup(calc, field)).join("\n")}
      <div class="actions">
        <button class="btn-ghost" type="reset" data-i18n="ui.reset">${esc(t0.ui.reset)}</button>
      </div>
    </form>
    <aside class="panel results">
      <div class="results-head">
        <h2 data-i18n="ui.results">${esc(t0.ui.results)}</h2>
        <button class="copy-btn" type="button" data-copy data-i18n-aria="ui.copy">${copyIcon}<span data-copy-label data-i18n="ui.copy">${esc(t0.ui.copy)}</span></button>
      </div>
      <dl class="result-list" aria-live="polite">
${outputs}
      </dl>
    </aside>
  </div>
${relatedSection}
  <section class="how">
    <h2 data-i18n="ui.howItWorks">${esc(t0.ui.howItWorks)}</h2>
    <div class="how-grid">
      <div class="how-rules">
${formula}
${notes}
${tableYear}      </div>
      <div class="how-examples">
        <h3 data-i18n="ui.example">${esc(t0.ui.example)}</h3>
        <ol class="steps">
${examples}
        </ol>
      </div>
    </div>
  </section>
</main>
${footer}
<script type="application/json" id="messages">${messages}</script>
<script type="module" src="${assetPrefix}assets/shared/i18n.js"></script>
<script type="module" src="${assetPrefix}assets/shared/nav-scroll.js"></script>
<script type="module" src="${assetPrefix}assets/shared/tooltip.js"></script>
<script type="module" src="${assetPrefix}assets/calc/${calc.group}/${calc.slug}.js?v=${jsVersion}"></script>
</body>
</html>
`;
}

/* ---------- write ---------- */

await rm(path.join(root, pagesDir), { recursive: true, force: true });
await writeFile(path.join(root, "index.html"), await homePage(), "utf8");

for (const calc of calculators) {
  const file = path.join(root, pagesDir, calc.group, `${calc.slug}.html`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, await calculatorPage(calc), "utf8");
}

console.log(`Built index.html and ${calculators.length} calculator page(s).`);
