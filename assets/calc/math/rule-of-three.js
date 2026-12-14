/* Rule of three: if a is to b, then c is to x. */

import { startCalculator } from "../../shared/results.js";

export function compute({ a, b, c }) {
  return { x: a ? ((b || 0) * (c || 0)) / a : NaN };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
