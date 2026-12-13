/* Compound interest.
   The math is a pure function: numbers in, numbers out. No DOM here. */
import { bindForm } from "../shared/validate.js";
import { formatMoney } from "../shared/format.js";

const form = document.querySelector("form[data-calc]");
let lastValues = null;

function currentLang() {
  return document.documentElement.lang || "en";
}

export function compute({ principal, contribution, monthlyRate, months, annualIncrease }) {
  const rate = (monthlyRate || 0) / 100;
  const growth = (annualIncrease || 0) / 100;
  let balance = principal || 0;
  let contributed = principal || 0;
  let deposit = contribution || 0;

  for (let month = 1; month <= months; month += 1) {
    balance *= 1 + rate;
    balance += deposit;
    contributed += deposit;
    if (growth > 0 && month % 12 === 0) deposit *= 1 + growth;
  }

  return {
    finalAmount: balance,
    totalContributed: contributed,
    interestEarned: balance - contributed
  };
}

function render(values) {
  lastValues = values;
  const output = compute(values);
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
