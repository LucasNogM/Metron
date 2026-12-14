/* Volume in liters, milliliters, cubic meters, US gallons and imperial gallons. */

import { startCalculator } from "../../shared/results.js";

const LITERS = {
  liter: 1,
  milliliter: 0.001,
  cubicMeter: 1000,
  usGallon: 3.785411784,
  imperialGallon: 4.54609
};

export function compute({ value, fromUnit }) {
  const liters = (value || 0) * (LITERS[fromUnit] ?? 1);
  return {
    liters,
    milliliters: liters / LITERS.milliliter,
    cubicMeters: liters / LITERS.cubicMeter,
    usGallons: liters / LITERS.usGallon,
    imperialGallons: liters / LITERS.imperialGallon
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  liters: 2,
  milliliters: 2,
  cubicMeters: 4,
  usGallons: 4,
  imperialGallons: 4
});
