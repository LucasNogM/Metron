/* Length in meters, then in the other units. The imperial values are exact. */

import { startCalculator } from "../../shared/results.js";

const METERS = {
  millimeter: 0.001,
  centimeter: 0.01,
  meter: 1,
  kilometer: 1000,
  inch: 0.0254,
  foot: 0.3048,
  mile: 1609.344
};

export function compute({ value, fromUnit }) {
  const meters = (value || 0) * (METERS[fromUnit] ?? 1);

  return {
    meters,
    kilometers: meters / 1000,
    feet: meters / METERS.foot,
    inches: meters / METERS.inch,
    miles: meters / METERS.mile
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  meters: 2,
  kilometers: 4,
  feet: 2,
  inches: 2,
  miles: 4
});
