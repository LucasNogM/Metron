/* Time to reach an amount.
   The answer is the number of months that the start amount and the monthly
   deposits need to reach the target. An empty start or deposit counts as zero. */

import { startCalculator } from "../../shared/results.js";

export function compute({ principal, contribution, targetAmount, interestRate, ratePeriod }) {
  const start = principal || 0;
  const deposit = contribution || 0;
  const target = targetAmount || 0;
  const rate = (interestRate || 0) / 100;
  const monthly = ratePeriod === "year" ? Math.pow(1 + rate, 1 / 12) - 1 : rate;

  let months = NaN;
  if (target > 0 && (start > 0 || deposit > 0)) {
    if (monthly === 0) {
      months = deposit > 0 ? (target - start) / deposit : NaN;
    } else if (start === 0) {
      months = Math.log((target * monthly) / deposit + 1) / Math.log(1 + monthly);
    } else if (deposit === 0) {
      months = Math.log(target / start) / Math.log(1 + monthly);
    } else {
      months = Math.log((target * monthly + deposit) / (deposit + start * monthly)) / Math.log(1 + monthly);
    }
  }

  return { months, years: months / 12 };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { months: 1, years: 1 });
