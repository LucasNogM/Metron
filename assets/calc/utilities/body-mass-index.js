/* Body mass index, and the weight that gives a BMI of 18.5 and of 24.9. */

import { startCalculator } from "../../shared/results.js";

const HEALTHY_MIN = 18.5;
const HEALTHY_MAX = 24.9;

export function compute({ weight, height }) {
  const meters = (height || 0) / 100;
  if (meters <= 0) return { bmi: NaN, healthyMin: NaN, healthyMax: NaN };

  const square = meters * meters;

  return {
    bmi: (weight || 0) / square,
    healthyMin: HEALTHY_MIN * square,
    healthyMax: HEALTHY_MAX * square
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
