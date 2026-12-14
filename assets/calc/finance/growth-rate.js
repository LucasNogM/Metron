/* Growth rate (CAGR).
   The yearly rate that turns the start value into the end value in the time
   between them. */

import { startCalculator } from "../../shared/results.js";

export function compute({ initialAmount, finalAmount, period, periodUnit }) {
  const start = initialAmount || 0;
  const end = finalAmount || 0;
  const years = (period || 0) * (periodUnit === "months" ? 1 / 12 : 1);

  const totalGrowth = start > 0 ? (end / start - 1) * 100 : NaN;
  const growthRate =
    start > 0 && end > 0 && years > 0 ? (Math.pow(end / start, 1 / years) - 1) * 100 : NaN;

  return { growthRate, totalGrowth };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
