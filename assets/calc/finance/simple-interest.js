/* Simple interest.
   The rate of one day is the rate of its period divided by the days of that
   period, so the period is used in days with no rounding. */

import { startCalculator } from "../../shared/results.js";

const DAYS_PER_YEAR = 365;
const DAYS_PER_PERIOD = { year: DAYS_PER_YEAR, month: DAYS_PER_YEAR / 12 };
const DAYS_PER_UNIT = { years: DAYS_PER_YEAR, months: DAYS_PER_YEAR / 12 };

export function compute({ principal, interestRate, ratePeriod, period, periodUnit }) {
  const start = principal || 0;
  const days = (period || 0) * (DAYS_PER_UNIT[periodUnit] ?? DAYS_PER_YEAR);
  const dailyRate = (interestRate || 0) / 100 / (DAYS_PER_PERIOD[ratePeriod] ?? DAYS_PER_YEAR);

  const interest = start * dailyRate * days;
  const finalAmount = start + interest;

  return {
    finalAmount,
    interest,
    interestPerPrincipal: start > 0 ? (interest / start) * 100 : 0,
    interestPerFinal: finalAmount > 0 ? (interest / finalAmount) * 100 : 0
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
