/* Temperature in degrees Celsius, degrees Fahrenheit and kelvin.

   The three scales have different zero points, so the value goes to Celsius and
   from there to the other two. */

import { startCalculator } from "../../shared/results.js";

function toCelsius(value, unit) {
  if (unit === "fahrenheit") return ((value - 32) * 5) / 9;
  if (unit === "kelvin") return value - 273.15;
  return value;
}

export function compute({ value, fromUnit }) {
  const celsius = toCelsius(value || 0, fromUnit);
  return {
    celsius,
    fahrenheit: (celsius * 9) / 5 + 32,
    kelvin: celsius + 273.15
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { celsius: 2, fahrenheit: 2, kelvin: 2 });
