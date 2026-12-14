/* Compound rule of three: two quantities change from the first case to the
   second one. Each quantity is direct or inverse to the result. */

import { startCalculator } from "../../shared/results.js";

const direction = (relation) => (relation === "inverse" ? -1 : 1);

export function compute({ a1, b1, r1, a2, b2, relationA, relationB }) {
  if (!a1 || !b1) return { x: NaN, change: NaN };

  const x =
    (r1 || 0) * (a2 / a1) ** direction(relationA) * (b2 / b1) ** direction(relationB);

  return { x, change: r1 ? (x / r1 - 1) * 100 : NaN };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
