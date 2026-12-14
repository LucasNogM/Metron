/* Pressure in pascals, bars, atmospheres, psi and torr. */

import { startCalculator } from "../../shared/results.js";

const PASCALS = {
  pascal: 1,
  bar: 100000,
  atmosphere: 101325,
  psi: 6894.757293168,
  torr: 133.3223684211
};

export function compute({ value, fromUnit }) {
  const pascals = (value || 0) * (PASCALS[fromUnit] ?? 1);
  return {
    pascals,
    bars: pascals / PASCALS.bar,
    atmospheres: pascals / PASCALS.atmosphere,
    psi: pascals / PASCALS.psi,
    torr: pascals / PASCALS.torr
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  pascals: 2,
  bars: 4,
  atmospheres: 4,
  psi: 4,
  torr: 2
});
