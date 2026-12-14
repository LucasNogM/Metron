/* The income tax kept from one salary in Brazil, with the reduction of
   Lei 15.270/2025. */

import { startCalculator } from "../../shared/results.js";
import { payrollTaxes } from "../../shared/brazil-payroll.js";

export function compute({ salary }) {
  const taxes = payrollTaxes(salary || 0);
  return {
    incomeTax: taxes.tax,
    effectiveRate: salary > 0 ? (taxes.tax / salary) * 100 : NaN
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
