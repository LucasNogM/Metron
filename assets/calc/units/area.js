/* Areas in square meters, square kilometers, hectares, square feet and acres. */

import { startCalculator } from "../../shared/results.js";

const SQUARE_METERS = {
  squareMeter: 1,
  squareKilometer: 1e6,
  hectare: 10000,
  squareFoot: 0.09290304,
  acre: 4046.8564224
};

export function compute({ value, fromUnit }) {
  const squareMeters = (value || 0) * (SQUARE_METERS[fromUnit] ?? 1);
  return {
    squareMeters,
    squareKilometers: squareMeters / SQUARE_METERS.squareKilometer,
    hectares: squareMeters / SQUARE_METERS.hectare,
    squareFeet: squareMeters / SQUARE_METERS.squareFoot,
    acres: squareMeters / SQUARE_METERS.acre
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  squareMeters: 2,
  squareKilometers: 4,
  hectares: 2,
  squareFeet: 2,
  acres: 4
});
