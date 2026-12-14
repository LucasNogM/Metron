/* Bank discount.
   The rate is taken on the value at the due date. Simple grows in a straight
   line, compound takes the rate again on the value of each period. */

import { startCalculator } from "../../shared/results.js";

const DAYS_PER_YEAR = 365;
const DAYS_PER_PERIOD = { year: DAYS_PER_YEAR, month: DAYS_PER_YEAR / 12 };
const DAYS_PER_UNIT = { years: DAYS_PER_YEAR, months: DAYS_PER_YEAR / 12 };

export function compute({ nominalAmount, interestRate, ratePeriod, period, periodUnit, discountType }) {
  const nominal = nominalAmount || 0;
  const rate = (interestRate || 0) / 100;
  const days = (period || 0) * (DAYS_PER_UNIT[periodUnit] ?? DAYS_PER_YEAR);
  const periods = days / (DAYS_PER_PERIOD[ratePeriod] ?? DAYS_PER_YEAR);

  const discountAmount =
    discountType === "compound"
      ? nominal * (1 - Math.pow(1 - rate, periods))
      : nominal * rate * periods;

  return {
    discountedAmount: nominal - discountAmount,
    discountAmount,
    discountPerNominal: nominal > 0 ? (discountAmount / nominal) * 100 : 0
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
