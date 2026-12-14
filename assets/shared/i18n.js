/* Language switch for the whole site.
   The pages are written in English. This module loads the other dictionaries
   and replaces the text of every element marked with data-i18n. */
const STORAGE_KEY = "metron.lang";
const DEFAULT_LANG = "en";

const supported = (document.documentElement.dataset.langs || DEFAULT_LANG)
  .split(",")
  .map((lang) => lang.trim())
  .filter(Boolean);

const cache = new Map();
let active = null;

function lookup(dict, key) {
  if (!key) return undefined;
  return key.split(".").reduce((value, part) => (value == null ? undefined : value[part]), dict);
}

/* Some calculators show words, not numbers: a moon phase, a compass letter.
   Their modules ask for that text here, so the words stay in the dictionaries. */
export function translate(key) {
  return lookup(active, key);
}

async function fetchDict(lang) {
  if (cache.has(lang)) return cache.get(lang);
  const url = new URL(`../i18n/${lang}.json`, import.meta.url);
  // Revalidate on every load. A cached old dictionary leaves new labels in
  // English. The in-page cache above still avoids a second download.
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Cannot load ${url.pathname}`);
  const dict = await response.json();
  cache.set(lang, dict);
  return dict;
}

/* A text can hold a number: "Tables of {year}." The page gives the number in
   data-i18n-vars, as JSON. */
function withVars(element, text) {
  const raw = element.dataset.i18nVars;
  if (!raw) return text;
  try {
    const vars = JSON.parse(raw);
    return Object.entries(vars).reduce(
      (out, [key, value]) => out.replaceAll(`{${key}}`, String(value)),
      text
    );
  } catch {
    return text;
  }
}

function applyTexts(dict) {
  active = dict;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    const value = lookup(dict, element.dataset.i18n);
    if (typeof value === "string") element.textContent = withVars(element, value);
  }

  for (const element of document.querySelectorAll("[data-i18n-aria]")) {
    const value = lookup(dict, element.dataset.i18nAria);
    if (typeof value === "string") element.setAttribute("aria-label", value);
  }

  // The arrow buttons update their state after the words change.
  requestAnimationFrame(() => {
    document.dispatchEvent(new CustomEvent("metron:nav-scroll-reset"));
  });

  for (const element of document.querySelectorAll("[data-i18n-placeholder]")) {
    const value = lookup(dict, element.dataset.i18nPlaceholder);
    if (typeof value === "string") element.setAttribute("placeholder", value);
  }

  const html = document.documentElement;
  const title = lookup(dict, html.dataset.i18nTitle);
  if (typeof title === "string") {
    document.title = title + (html.dataset.titleSuffix || "");
  }

  const description = lookup(dict, html.dataset.i18nDescription);
  const meta = document.querySelector('meta[name="description"]');
  if (typeof description === "string" && meta) {
    meta.setAttribute("content", description);
  }

  const messages = document.getElementById("messages");
  if (messages) {
    messages.textContent = JSON.stringify({
      errorRequired: dict.ui.errorRequired,
      errorNumber: dict.ui.errorNumber,
      errorMin: dict.ui.errorMin,
      errorMax: dict.ui.errorMax
    }).replaceAll("<", "\\u003c");
  }
}

function markButtons(lang) {
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
  }
}

export async function setLanguage(lang) {
  const wanted = supported.includes(lang) ? lang : DEFAULT_LANG;
  const dict = await fetchDict(wanted);
  applyTexts(dict);
  document.documentElement.lang = wanted;
  markButtons(wanted);
  document.dispatchEvent(new CustomEvent("metron:lang", { detail: { lang: wanted } }));
  return wanted;
}

function storedLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return supported.includes(stored) ? stored : null;
  } catch {
    return null;
  }
}

function browserLanguage() {
  const code = (navigator.language || DEFAULT_LANG).slice(0, 2).toLowerCase();
  return supported.includes(code) ? code : DEFAULT_LANG;
}

for (const button of document.querySelectorAll("[data-lang]")) {
  button.addEventListener("click", async () => {
    const lang = await setLanguage(button.dataset.lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* Storage can be blocked. The page still switched. */
    }
  });
}

const initial = storedLanguage() || browserLanguage();
setLanguage(initial).catch((error) => console.error(error));
