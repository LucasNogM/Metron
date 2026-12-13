#!/usr/bin/env node
/* Generates every page from assets/calculators.json and assets/i18n/*.json.
   Run: node scripts/build.mjs */
import { readFile, writeFile, mkdir, rm, cp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const out = path.join(root, "site");

const catalog = JSON.parse(await readFile(path.join(root, "assets/calculators.json"), "utf8"));
const { site, groups, calculators } = catalog;

const i18n = {};
for (const lang of site.langs) {
  i18n[lang] = JSON.parse(await readFile(path.join(root, `assets/i18n/${lang}.json`), "utf8"));
}

/* ---------- checks ---------- */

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
    "language", "home", "calculators", "oneCalculator", "calculate", "reset", "results",
    "optional", "allCategories", "errorRequired", "errorNumber", "errorMin", "errorMax", "howItWorks"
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
    for (const field of calc.fields) need(c.units?.[field.unit] !== undefined, `${lang}: ${calc.slug}.units.${field.unit}`);
    for (const output of calc.outputs) need(c.outputs?.[output], `${lang}: ${calc.slug}.outputs.${output}`);
    need(Array.isArray(c.notes) && c.notes.length > 0, `${lang}: ${calc.slug}.notes`);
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
  const clean = relative.replace(/\/+$/, "");
  const dir = clean.endsWith(".html") ? path.posix.dirname(clean) : clean;
  const depth = dir === "." || dir === "" ? 0 : dir.split("/").filter(Boolean).length;
  return "../".repeat(depth);
};

const iconCache = new Map();
async function iconMarkup(file, className = "") {
  let markup = iconCache.get(file);
  if (!markup) {
    const raw = await readFile(path.join(root, "assets", "icons", file), "utf8");
    markup = raw
      .replace(/<\?xml[^>]*>\s*/g, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .trim();
    iconCache.set(file, markup);
  }
  return className ? markup.replace("<svg ", `<svg class="${className}" `) : markup;
}

const brandMark = (prefix) =>
  `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 25V8l10 12L26 8v17"/></svg>`;

function head({ lang, title, description, pagePath, assetPrefix }) {
  const alternates = site.langs
    .map((other) => `<link rel="alternate" hreflang="${other}" href="${esc(abs(replaceLang(pagePath, other)))}">`)
    .join("\n  ");
  return `<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(abs(pagePath))}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${esc(abs(replaceLang(pagePath, site.defaultLang)))}">
  <link rel="icon" href="${assetPrefix}assets/icons/favicon.svg" type="image/svg+xml">
  <meta name="theme-color" content="#0a0d10">
  <link rel="stylesheet" href="${assetPrefix}assets/theme.css">
  <link rel="stylesheet" href="${assetPrefix}assets/styles.css">
</head>`;
}

function replaceLang(pagePath, lang) {
  return pagePath.split("/").map((part, index) => (index === 0 ? lang : part)).join("/");
}

function header({ lang, pagePath, assetPrefix }) {
  const t = i18n[lang];
  const homePrefix = prefixOf(pagePath);
  const langLinks = site.langs
    .map((other) => {
      const current = other === lang ? ' aria-current="true"' : "";
      return `<a href="${esc(homePrefix + replaceLang(pagePath, other))}" hreflang="${other}" lang="${other}"${current}>${other.toUpperCase()}</a>`;
    })
    .join("");

  return `<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${homePrefix}index.html">${brandMark(assetPrefix)}<span>${esc(t.site.name)}</span></a>
    <div class="header-end">
      <a class="header-link" href="${homePrefix}index.html">${esc(t.ui.home)}</a>
      <nav class="lang-switch" aria-label="${esc(t.ui.language)}">${langLinks}</nav>
    </div>
  </div>
</header>`;
}

function footer({ lang, pagePath }) {
  const t = i18n[lang];
  return `<footer class="site-footer">
  <div class="wrap">
    <span>${esc(t.site.name)}</span>
    <nav aria-label="${esc(t.ui.allCategories)}">
      <a href="${prefixOf(pagePath)}index.html">${esc(t.ui.home)}</a>
    </nav>
  </div>
</footer>`;
}

const groupName = (lang, key) => i18n[lang].groups[key].name;
async function cards(lang, groupKey, baseHref) {
  const parts = [];
  for (const calc of calculators.filter((item) => item.group === groupKey).sort((a, b) => a.order - b.order)) {
    const c = i18n[lang].calculators[calc.slug];
    parts.push(`      <a class="card" href="${baseHref}${groupKey}/${calc.slug}.html">
        <span class="icon">${await iconMarkup(calc.icon)}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.summary)}</p>
      </a>`);
  }
  return parts.join("\n");
}

/* ---------- pages ---------- */

async function homePage(lang) {
  const t = i18n[lang];
  const pagePath = `${lang}/`;
  const assetPrefix = prefixOf(pagePath);
  const sectionList = [];
  for (const group of [...groups].sort((a, b) => a.order - b.order)) {
    const count = calculators.filter((calc) => calc.group === group.key).length;
    const label = count === 1 ? t.ui.oneCalculator : t.ui.calculators;
    sectionList.push(`  <section class="group" id="${group.key}">
    <div class="group-head">
      <h2>${esc(groupName(lang, group.key))}</h2>
      <p>${esc(t.groups[group.key].description)} · ${count} ${esc(label)}</p>
    </div>
    <div class="grid">
${await cards(lang, group.key, "")}
    </div>
  </section>`);
  }
  const sections = sectionList.join("\n");

  return `<!doctype html>
${head({
    lang,
    title: t.site.homeTitle,
    description: t.site.description,
    pagePath,
    assetPrefix
  })}
<body>
${header({ lang, pagePath, assetPrefix })}
<main>
  <section class="hero">
    <div class="wrap">
      <h1>${esc(t.site.homeHeading)}</h1>
      <p>${esc(t.site.tagline)}</p>
    </div>
  </section>
  <div class="wrap">
${sections}
  </div>
</main>
${footer({ lang, pagePath })}
</body>
</html>
`;
}

function fieldMarkup(lang, calc, field) {
  const c = i18n[lang].calculators[calc.slug];
  const id = `f-${field.key}`;
  const unit = c.units[field.unit] || "";
  const optional = field.required ? "" : `<span class="optional">${esc(i18n[lang].ui.optional)}</span>`;
  const wanted = field.required ? ' data-required="true"' : "";
  const min = field.min === undefined || field.min === null ? "" : ` data-min="${field.min}"`;
  const max = field.max === undefined || field.max === null ? "" : ` data-max="${field.max}"`;
  const value = field.default === null || field.default === undefined ? "" : ` value="${field.default}"`;

  return `      <div class="field">
        <label for="${id}"><span>${esc(c.fields[field.key])}</span>${optional}</label>
        <div class="input-wrap">
          <input id="${id}" name="${field.key}" type="text" inputmode="decimal"
                 data-key="${field.key}" data-unit="${field.unit}"${wanted}${min}${max}${value}
                 autocomplete="off" spellcheck="false">
          <span class="unit" aria-hidden="true">${esc(unit)}</span>
        </div>
        <p class="error" data-error-for="${field.key}" hidden></p>
      </div>`;
}

async function calculatorPage(lang, calc) {
  const t = i18n[lang];
  const c = t.calculators[calc.slug];
  const pagePath = `${lang}/${calc.group}/${calc.slug}.html`;
  const assetPrefix = prefixOf(pagePath);
  const outputs = calc.outputs
    .map((key, index) => `      <div class="result"${index === 0 ? ' data-emphasis="true"' : ""}>
        <dt>${esc(c.outputs[key])}</dt>
        <dd data-out="${key}">—</dd>
      </div>`)
    .join("\n");

  const notes = c.notes.map((note) => `      <p>${esc(note)}</p>`).join("\n");
  const messages = JSON.stringify({
    errorRequired: t.ui.errorRequired,
    errorNumber: t.ui.errorNumber,
    errorMin: t.ui.errorMin,
    errorMax: t.ui.errorMax
  }).replaceAll("<", "\\u003c");

  return `<!doctype html>
${head({
    lang,
    title: `${c.title} — ${t.site.name}`,
    description: c.description,
    pagePath,
    assetPrefix
  })}
<body>
${header({ lang, pagePath, assetPrefix })}
<main class="wrap">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="${prefixOf(pagePath)}index.html">${esc(t.ui.home)}</a> /
    <a href="${prefixOf(pagePath)}index.html#${calc.group}">${esc(groupName(lang, calc.group))}</a> /
    <span>${esc(c.title)}</span>
  </nav>
  <div class="calc-head">
    <h1>${await iconMarkup(calc.icon)}${esc(c.title)}</h1>
    <p>${esc(c.description)}</p>
  </div>
  <div class="calc-body">
    <form class="panel form" data-calc="${calc.slug}" novalidate>
${calc.fields.map((field) => fieldMarkup(lang, calc, field)).join("\n")}
      <div class="actions">
        <button class="btn-primary" type="submit">${esc(t.ui.calculate)}</button>
        <button class="btn-ghost" type="reset">${esc(t.ui.reset)}</button>
      </div>
    </form>
    <aside class="panel results" aria-live="polite">
      <h2>${esc(t.ui.results)}</h2>
      <dl class="result-list">
${outputs}
      </dl>
      <div class="notes">
        <h3>${esc(t.ui.howItWorks)}</h3>
${notes}
      </div>
    </aside>
  </div>
</main>
${footer({ lang, pagePath })}
<script type="application/json" id="messages">${messages}</script>
<script type="module" src="${assetPrefix}assets/calc/${calc.slug}.js"></script>
</body>
</html>
`;
}

/* ---------- root redirect ---------- */

const rootPage = `<!doctype html>
<html lang="${site.defaultLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(i18n[site.defaultLang].site.homeTitle)}</title>
  <meta name="description" content="${esc(i18n[site.defaultLang].site.description)}">
  <link rel="canonical" href="${esc(siteUrl + "/")}">
${site.langs.map((lang) => `  <link rel="alternate" hreflang="${lang}" href="${esc(abs(lang + "/"))}">`).join("\n")}
  <link rel="alternate" hreflang="x-default" href="${esc(abs(site.defaultLang + "/"))}">
  <link rel="icon" href="assets/icons/favicon.svg" type="image/svg+xml">
  <script>
    (function () {
      var langs = ${JSON.stringify(site.langs)};
      var stored = null;
      try { stored = localStorage.getItem("metron.lang"); } catch (e) {}
      var preferred = stored;
      if (langs.indexOf(preferred) === -1) {
        var browser = (navigator.language || "en").slice(0, 2);
        preferred = langs.indexOf(browser) === -1 ? ${JSON.stringify(site.defaultLang)} : browser;
      }
      location.replace(preferred + "/");
    })();
  </script>
</head>
<body>
  <p><a href="${site.defaultLang}/">Metron</a></p>
</body>
</html>
`;

/* ---------- write ---------- */

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(root, "assets"), path.join(out, "assets"), { recursive: true });

await writeFile(path.join(out, "index.html"), rootPage, "utf8");

for (const lang of site.langs) {
  const homeFile = path.join(out, lang, "index.html");
  await mkdir(path.dirname(homeFile), { recursive: true });
  await writeFile(homeFile, await homePage(lang), "utf8");

  for (const calc of calculators) {
    const file = path.join(out, lang, calc.group, `${calc.slug}.html`);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, await calculatorPage(lang, calc), "utf8");
  }
}

console.log(`Built ${site.langs.length * (calculators.length + 1) + 1} pages into site/.`);
