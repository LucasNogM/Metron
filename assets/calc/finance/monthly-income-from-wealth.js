/* Monthly income from wealth.
   The income is the part of the monthly return above the inflation. The rest
   stays in the capital, so the income keeps its buying power. */

import { startCalculator } from "../../shared/results.js";

export function compute({ wealth, interestRate, inflationRate }) {
  const capital = wealth || 0;
  const rate = (interestRate || 0) / 100;
  const inflation = (inflationRate || 0) / 100;
  const spread = (1 + rate) / (1 + inflation) - 1;

  return { monthlyAmount: spread > 0 ? capital * spread : NaN };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
