/* Continuous interest.
   The money grows with e to the power (rate times periods), so the interest is
   added at every instant. */

import { startCalculator } from "../../shared/results.js";

const DAYS_PER_YEAR = 365;
const DAYS_PER_PERIOD = { year: DAYS_PER_YEAR, month: DAYS_PER_YEAR / 12 };
const DAYS_PER_UNIT = { years: DAYS_PER_YEAR, months: DAYS_PER_YEAR / 12 };

export function compute({ principal, interestRate, ratePeriod, period, periodUnit }) {
  const start = principal || 0;
  const days = (period || 0) * (DAYS_PER_UNIT[periodUnit] ?? DAYS_PER_YEAR);
  // Number of periods of the rate inside the time period.
  const periods = days / (DAYS_PER_PERIOD[ratePeriod] ?? DAYS_PER_YEAR);

  const finalAmount = start * Math.exp(((interestRate || 0) / 100) * periods);
  const interest = finalAmount - start;

  return {
    finalAmount,
    interest,
    interestPerPrincipal: start > 0 ? (interest / start) * 100 : 0,
    interestPerFinal: finalAmount > 0 ? (interest / finalAmount) * 100 : 0
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
