/* Mass in kilograms, grams, milligrams, pounds and ounces. */

import { startCalculator } from "../../shared/results.js";

const KILOGRAMS = {
  kilogram: 1,
  gram: 0.001,
  milligram: 1e-6,
  tonne: 1000,
  pound: 0.45359237,
  ounce: 0.028349523125
};

export function compute({ value, fromUnit }) {
  const kilograms = (value || 0) * (KILOGRAMS[fromUnit] ?? 1);
  return {
    kilograms,
    grams: kilograms / KILOGRAMS.gram,
    milligrams: kilograms / KILOGRAMS.milligram,
    pounds: kilograms / KILOGRAMS.pound,
    ounces: kilograms / KILOGRAMS.ounce
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  kilograms: 2,
  grams: 2,
  milligrams: 2,
  pounds: 4,
  ounces: 4
});
