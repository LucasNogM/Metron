/* Writes the results of a calculator and keeps them fresh.
   Every calculator module gives compute(), which takes numbers and returns
   numbers, so the math stays apart from the page. */

import { formatNumber } from "./format.js";
import { bindForm } from "./validate.js";

const currentLang = () => document.documentElement.lang || "en";

/* digits: how many decimals each output shows, as numbers or as an object
   keyed by output name. Money and percent use 2 by default. */
export function paint(output, digits = {}) {
  const lang = currentLang();
  for (const [key, value] of Object.entries(output)) {
    const node = document.querySelector(`[data-out="${key}"]`);
    if (!node) continue;
    // A word (a moon phase, a compass letter) is already written by the module.
    if (typeof value === "string") {
      node.textContent = value || "—";
      continue;
    }
    const places = typeof digits === "number" ? digits : digits[key] ?? 2;
    node.textContent = Number.isFinite(value)
      ? formatNumber(value, lang, { minimumFractionDigits: places, maximumFractionDigits: places })
      : "—";
  }
}

function readSelections(form) {
  const values = {};
  for (const select of form.querySelectorAll("[data-select]")) {
    values[select.dataset.select] = select.value;
  }
  return values;
}

export function startCalculator(form, compute, digits) {
  if (!form) return;
  let last = null;

  const render = (values) => {
    last = { ...values, ...readSelections(form) };
    paint(compute(last), digits);
  };

  bindForm(form, render);
  form.dispatchEvent(new Event("submit"));
  document.addEventListener("metron:lang", () => {
    if (last) render(last);
  });
}
