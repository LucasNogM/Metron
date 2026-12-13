/* Compound interest.
   One starting amount, one interest rate with its own period, and one time period.
   The math is a pure function: numbers in, numbers out. No DOM here. */
import { bindForm } from "../shared/validate.js";
import { formatMoney } from "../shared/format.js";

const form = document.querySelector("form[data-calc]");
let lastValues = null;

function currentLang() {
  return document.documentElement.lang || "en";
}

// Months are the base unit. Years are only a label for 12 months, so a period
// in years and a period in months go through the same math.
const MONTHS_PER_YEAR = 12;

export function compute({ principal, interestRate, ratePeriod, period, periodUnit }) {
  const start = principal || 0;
  const months = periodUnit === "years" ? (period || 0) * MONTHS_PER_YEAR : period || 0;
  const rate = (interestRate || 0) / 100;

  // The rate may be per year or per month. Turn it into the rate of one month,
  // so the exponent is always a whole number of months: 18 months stay 18.
  const monthlyRate = ratePeriod === "year" ? Math.pow(1 + rate, 1 / MONTHS_PER_YEAR) - 1 : rate;

  const growth = Math.pow(1 + monthlyRate, months);
  const finalAmount = start * growth;
  const interest = finalAmount - start;

  return {
    finalAmount,
    interest,
    interestPerPrincipal: start > 0 ? (interest / start) * 100 : 0,
    interestPerFinal: finalAmount > 0 ? (interest / finalAmount) * 100 : 0
  };
}

// The selectors next to the inputs are not number fields, so validate.js skips them.
function readSelections() {
  const values = {};
  for (const select of form.querySelectorAll("[data-select]")) {
    values[select.dataset.select] = select.value;
  }
  return values;
}

function render(values) {
  lastValues = { ...values, ...readSelections() };
  const output = compute(lastValues);
  for (const [key, value] of Object.entries(output)) {
    const node = document.querySelector(`[data-out="${key}"]`);
    if (node) node.textContent = formatMoney(value, currentLang());
  }
}

if (form) {
  bindForm(form, render);
  form.dispatchEvent(new Event("submit"));
  document.addEventListener("metron:lang", () => {
    if (lastValues) render(lastValues);
  });
}
