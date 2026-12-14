/* Cooking measures in milliliters, liters, tablespoons, teaspoons and cups.

   One tablespoon is 15 ml, one teaspoon is 5 ml and one cup is 240 ml. These are
   the usual values of Brazilian recipes. */

import { startCalculator } from "../../shared/results.js";

const MILLILITERS = {
  milliliter: 1,
  liter: 1000,
  tablespoon: 15,
  teaspoon: 5,
  cup: 240
};

export function compute({ value, fromUnit }) {
  const milliliters = (value || 0) * (MILLILITERS[fromUnit] ?? 1);
  return {
    milliliters,
    liters: milliliters / MILLILITERS.liter,
    tablespoons: milliliters / MILLILITERS.tablespoon,
    teaspoons: milliliters / MILLILITERS.teaspoon,
    cups: milliliters / MILLILITERS.cup
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  milliliters: 2,
  liters: 3,
  tablespoons: 2,
  teaspoons: 2,
  cups: 4
});
