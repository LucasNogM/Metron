/* Compound interest.
   One starting amount, one interest rate with its own period, and one time period.
   The math is a pure function: numbers in, numbers out. No DOM here. */
import { bindForm } from "../../shared/validate.js";
import { formatMoney } from "../../shared/format.js";

const form = document.querySelector("form[data-calc]");
let lastValues = null;

function currentLang() {
  return document.documentElement.lang || "en";
}

/* Days are the base unit, so years, months and days share one formula.
   A year counts 365 days and a month counts 365/12 days, so a rate per month
   over one year compounds exactly 12 times. */
const DAYS_PER_YEAR = 365;
const DAYS_PER_MONTH = DAYS_PER_YEAR / 12;
const DAYS = { year: DAYS_PER_YEAR, month: DAYS_PER_MONTH, day: 1 };
const UNIT_DAYS = { years: DAYS_PER_YEAR, months: DAYS_PER_MONTH, days: 1 };

const daysOf = (unit, amount) => (amount || 0) * (UNIT_DAYS[unit] ?? 1);
const daysInPeriod = (unit) => DAYS[unit] ?? 1;

export function compute({ principal, interestRate, ratePeriod, period, periodUnit }) {
  const start = principal || 0;
  const days = daysOf(periodUnit, period);
  const rate = (interestRate || 0) / 100;

  // The rate may be per year, per month or per day. Turn it into the rate of
  // one day, so the exponent is always a number of days: 18 months stay 18 months.
  const dailyRate =
    ratePeriod === "day" ? rate : Math.pow(1 + rate, 1 / daysInPeriod(ratePeriod)) - 1;

  const growth = Math.pow(1 + dailyRate, days);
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
