/* Quadratic equation: a x² + b x + c = 0. The two roots come from Bhaskara. */

import { startCalculator } from "../../shared/results.js";

export function compute({ a, b, c }) {
  const A = a || 0;
  const B = b || 0;
  const C = c || 0;
  const delta = B * B - 4 * A * C;

  // With a = 0 the equation is a line, and a negative delta has no real root.
  if (!A || delta < 0) return { x1: NaN, x2: NaN, delta };

  const root = Math.sqrt(delta);
  return { x1: (-B + root) / (2 * A), x2: (-B - root) / (2 * A), delta };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
