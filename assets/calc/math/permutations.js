/* How many arrangements of items exist. In an arrangement the order matters. */

import { startCalculator } from "../../shared/results.js";

function factorial(number) {
  let result = 1;
  for (let step = 2; step <= number; step += 1) result *= step;
  return result;
}

export function compute({ total, choose, arrangementType, repetitionType }) {
  if (!Number.isFinite(total) || !Number.isFinite(choose)) return { permutations: NaN };

  const withRepetition = repetitionType === "withRepetition";

  if (arrangementType === "complete") {
    // Every item takes a place. With repetition the count is the choices of
    // each place: total raised to the number of places.
    return { permutations: withRepetition ? Math.pow(total, choose) : factorial(total) };
  }

  return {
    permutations: withRepetition ? Math.pow(total, choose) : Math.round(factorial(total) / factorial(total - choose))
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { permutations: 0 });
