/* The salary after the INSS and the income tax. */

import { startCalculator } from "../../shared/results.js";
import { payrollTaxes } from "../../shared/brazil-payroll.js";

export function compute({ salary }) {
  const gross = salary || 0;
  const taxes = payrollTaxes(gross);
  return {
    inss: taxes.inss,
    incomeTax: taxes.tax,
    netSalary: gross - taxes.inss - taxes.tax
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
