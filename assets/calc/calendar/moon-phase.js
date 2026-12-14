/* Moon phase of one date. The moon takes 29.53 days to go from new moon to new
   moon, so the age is the rest of the division of the days since a known new
   moon. The name of the phase and the light on it come from that age. */

import { startCalculator } from "../../shared/results.js";
import { translate } from "../../shared/i18n.js";

const SYNODIC = 29.530588853;
// New moon of 6 January 2000, 18:14 UTC.
const REFERENCE = Date.UTC(2000, 0, 6, 18, 14);

const PHASES = [
  "newMoon",
  "waxingCrescent",
  "firstQuarter",
  "waxingGibbous",
  "fullMoon",
  "waningGibbous",
  "lastQuarter",
  "waningCrescent"
];

const inUtc = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

export function compute({ date }) {
  if (!date) return { phase: "", moonAge: NaN, illumination: NaN };

  const raw = ((inUtc(date) - REFERENCE) / 86400000) % SYNODIC;
  const age = raw < 0 ? raw + SYNODIC : raw;
  const illumination = (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2;
  // Each phase takes one eighth of the cycle, centred on its exact day.
  const index = Math.floor(((age + SYNODIC / 16) % SYNODIC) / (SYNODIC / 8));
  const phase = translate(`calculators.moon-phase.phases.${PHASES[index]}`) || "";

  return { phase, moonAge: age, illumination: illumination * 100 };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { moonAge: 2, illumination: 1 });
