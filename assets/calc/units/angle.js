/* Angles in degrees, radians, gradians, arc minutes and arc seconds. */

import { startCalculator } from "../../shared/results.js";

const DEGREES = {
  degree: 1,
  radian: 180 / Math.PI,
  gradian: 0.9,
  arcMinute: 1 / 60,
  arcSecond: 1 / 3600
};

export function compute({ value, fromUnit }) {
  const degrees = (value || 0) * (DEGREES[fromUnit] ?? 1);
  return {
    degrees,
    radians: degrees / DEGREES.radian,
    gradians: degrees / DEGREES.gradian,
    arcMinutes: degrees / DEGREES.arcMinute,
    arcSeconds: degrees / DEGREES.arcSecond
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  degrees: 2,
  radians: 4,
  gradians: 2,
  arcMinutes: 2,
  arcSeconds: 2
});
