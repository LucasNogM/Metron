/* Paint: the wall area, the number of coats and how much one liter covers.
   The cans are of 18 liters, the usual size in Brazil. */

import { startCalculator } from "../../shared/results.js";

const CAN_LITERS = 18;

export function compute({ wallWidth, wallHeight, coats, coverage }) {
  const area = (wallWidth || 0) * (wallHeight || 0);
  const liters = coverage > 0 ? (area * (coats || 1)) / coverage : NaN;

  return { area, liters, cans: Math.ceil(liters / CAN_LITERS) };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { cans: 0 });
