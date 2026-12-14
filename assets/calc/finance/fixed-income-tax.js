/* Fixed income tax in Brazil: the IOF and the income tax of the interest. */

import { startCalculator } from "../../shared/results.js";
import { taxesFor } from "../../shared/brazil-tax.js";

const DAYS_PER_PERIOD = { year: 365, month: 365 / 12 };
const DAYS_PER_UNIT = { years: 365, months: 365 / 12 };

export function compute({ principal, interestRate, ratePeriod, period, periodUnit, investmentType }) {
  const start = principal || 0;
  const days = (period || 0) * (DAYS_PER_UNIT[periodUnit] ?? 365);
  const periods = days / (DAYS_PER_PERIOD[ratePeriod] ?? 365);
  const interest = start * (Math.pow(1 + (interestRate || 0) / 100, periods) - 1);
  const taxes = taxesFor(days, interest, investmentType);

  return { iofTax: taxes.iof, incomeTax: taxes.income, totalTaxes: taxes.total };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
