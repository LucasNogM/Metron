/* Gordon model.
   The price is the next dividend divided by the discount rate minus the growth
   of the dividend. It only works when the discount rate is bigger. */

import { startCalculator } from "../../shared/results.js";

export function compute({ dividend, growthRate, discountRate }) {
  const next = dividend || 0;
  const growth = (growthRate || 0) / 100;
  const discount = (discountRate || 0) / 100;

  return { price: discount > growth ? next / (discount - growth) : NaN };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
