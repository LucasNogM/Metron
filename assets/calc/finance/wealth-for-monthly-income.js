/* Wealth for a monthly income.
   Only the return above the inflation is spent, so the capital keeps its buying
   power and pays the same real income forever. */

import { startCalculator } from "../../shared/results.js";

export function compute({ monthlyAmount, interestRate, inflationRate }) {
  const income = monthlyAmount || 0;
  const rate = (interestRate || 0) / 100;
  const inflation = (inflationRate || 0) / 100;
  const spread = (1 + rate) / (1 + inflation) - 1;

  return { neededAmount: spread > 0 ? income / spread : NaN };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
