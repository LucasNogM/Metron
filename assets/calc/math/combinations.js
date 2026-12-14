/* How many groups of k items fit in n items. The order does not matter. */

import { startCalculator } from "../../shared/results.js";

function binomial(total, choose) {
  if (choose < 0 || choose > total) return NaN;
  const smaller = Math.min(choose, total - choose);
  let result = 1;
  for (let step = 1; step <= smaller; step += 1) {
    result = (result * (total - smaller + step)) / step;
  }
  return Math.round(result);
}

export function compute({ total, choose, comboType }) {
  if (!Number.isFinite(total) || !Number.isFinite(choose)) return { combinations: NaN };

  if (comboType === "cumulative") {
    let sum = 0;
    for (let step = 1; step <= choose; step += 1) {
      const value = binomial(total, step);
      if (!Number.isFinite(value)) return { combinations: NaN };
      sum += value;
    }
    return { combinations: sum };
  }

  return { combinations: binomial(total, choose) };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { combinations: 0 });
