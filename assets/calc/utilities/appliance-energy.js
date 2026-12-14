/* Energy cost of one appliance: the power in watts, the hours of use and the
   price of the kilowatt-hour. */

import { startCalculator } from "../../shared/results.js";

export function compute({ power, hoursPerDay, days, price }) {
  const periodKwh = ((power || 0) * (hoursPerDay || 0) * (days || 0)) / 1000;
  const yearlyKwh = days > 0 ? (periodKwh / days) * 365 : NaN;

  return {
    periodKwh,
    cost: periodKwh * (price || 0),
    yearlyCost: yearlyKwh * (price || 0)
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
