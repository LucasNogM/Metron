/* Factorial of a whole number: 1 × 2 × ... × n. */

import { startCalculator } from "../../shared/results.js";

export function compute({ number }) {
  const n = Math.floor(number ?? NaN);
  if (!Number.isFinite(n) || n < 0) return { factorial: NaN, digits: NaN };

  let factorial = 1;
  for (let i = 2; i <= n; i += 1) factorial *= i;

  // String() writes very big numbers as 1e+21 after a point, and that has fewer digits.
  const digits = BigInt(factorial).toString().length;

  return { factorial, digits };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { factorial: 0, digits: 0 });
