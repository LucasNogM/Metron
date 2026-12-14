/* Speed in kilometers per hour, meters per second, miles per hour and knots. */

import { startCalculator } from "../../shared/results.js";

const METERS_PER_SECOND = {
  kilometerPerHour: 1 / 3.6,
  meterPerSecond: 1,
  milePerHour: 0.44704,
  knot: 0.5144444444
};

export function compute({ value, fromUnit }) {
  const metersPerSecond = (value || 0) * (METERS_PER_SECOND[fromUnit] ?? 1);
  return {
    kilometersPerHour: metersPerSecond / METERS_PER_SECOND.kilometerPerHour,
    metersPerSecond,
    milesPerHour: metersPerSecond / METERS_PER_SECOND.milePerHour,
    knots: metersPerSecond / METERS_PER_SECOND.knot
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  kilometersPerHour: 2,
  metersPerSecond: 2,
  milesPerHour: 2,
  knots: 2
});
