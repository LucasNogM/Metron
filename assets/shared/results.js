/* Writes the results of a calculator and keeps them fresh.
   Every calculator module gives compute(), which takes numbers and returns
   numbers, so the math stays apart from the page. */

import { formatNumber } from "./format.js";
import { bindForm } from "./validate.js";
import { translate } from "./i18n.js";
import { forget, remember, restore } from "./state.js";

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

/* The panel stays quiet while the page paints for the first time. A screen
   reader gets the numbers only after the visitor changes a value. */
function speak(list, on) {
  if (list) list.setAttribute("aria-live", on ? "polite" : "off");
}

function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.position = "fixed";
  box.style.top = "-100px";
  box.style.opacity = "0";
  document.body.append(box);
  box.select();
  document.execCommand("copy");
  box.remove();
  return Promise.resolve();
}

/* The button copies the main result, so it can go to a message or a sheet. */
function setupCopy(button) {
  button.addEventListener("click", async () => {
    const main = document.querySelector('[data-emphasis="true"] dd') || document.querySelector(".result dd");
    if (!main) return;
    // The unit is a span of its own, so join the parts with a space:
    // "R$" and "2,751.40" become "R$ 2,751.40".
    const parts = [...main.children].map((node) => node.textContent.trim()).filter(Boolean);
    const text = parts.length > 1 ? parts.join(" ") : main.textContent.trim();
    if (!text) return;

    try {
      await copyText(text);
    } catch {
      return;
    }

    const label = button.querySelector("[data-copy-label]") || button;
    const before = label.textContent;
    label.textContent = translate("ui.copied") || "Copied";
    setTimeout(() => {
      label.textContent = before;
    }, 1600);
  });
}

const copyButton = document.querySelector("[data-copy]");
if (copyButton) setupCopy(copyButton);

export function startCalculator(form, compute, digits) {
  if (!form) return;
  let last = null;
  const list = document.querySelector(".result-list");

  const render = (values) => {
    last = { ...values, ...readSelections(form) };
    paint(compute(last), digits);
  };

  bindForm(form, render);

  // The values of the address come first, then the ones the browser kept.
  speak(list, false);
  restore(form);
  form.dispatchEvent(new Event("submit"));

  // Opening a page does not write to the address. A change does.
  let ready = false;
  setTimeout(() => {
    ready = true;
  }, 0);

  form.addEventListener("input", () => {
    speak(list, true);
    if (ready) remember(form);
  });
  form.addEventListener("change", () => {
    if (ready) remember(form);
  });
  form.addEventListener("reset", () => {
    setTimeout(() => {
      forget(form);
      speak(list, false);
    }, 0);
  });

  document.addEventListener("metron:lang", () => {
    if (last) render(last);
  });
}
