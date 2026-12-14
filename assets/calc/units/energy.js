/* Energy in joules, kilojoules, kilocalories, kilowatt hours and BTU. */

import { startCalculator } from "../../shared/results.js";

const JOULES = {
  joule: 1,
  kilojoule: 1000,
  calorie: 4.184,
  kilocalorie: 4184,
  wattHour: 3600,
  kilowattHour: 3.6e6,
  btu: 1055.05585262
};

export function compute({ value, fromUnit }) {
  const joules = (value || 0) * (JOULES[fromUnit] ?? 1);
  return {
    joules,
    kilojoules: joules / JOULES.kilojoule,
    kilocalories: joules / JOULES.kilocalorie,
    kilowattHours: joules / JOULES.kilowattHour,
    btu: joules / JOULES.btu
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  joules: 2,
  kilojoules: 4,
  kilocalories: 4,
  kilowattHours: 6,
  btu: 4
});
