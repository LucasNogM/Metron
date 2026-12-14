/* Basal metabolic rate with the Mifflin-St Jeor formula, and the calories of a
   whole day with the level of activity. */

import { startCalculator } from "../../shared/results.js";

const ACTIVITY = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725,
  veryHigh: 1.9
};

export function compute({ weight, height, age, sex, activity }) {
  const kilograms = weight || 0;
  const centimeters = height || 0;
  const years = age || 0;

  const base = 10 * kilograms + 6.25 * centimeters - 5 * years;
  const basal = sex === "female" ? base - 161 : base + 5;

  return {
    basal,
    dailyCalories: basal * (ACTIVITY[activity] ?? 1.2)
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { basal: 0, dailyCalories: 0 });
