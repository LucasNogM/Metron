/* A time in another time zone. Each zone is the difference in hours from UTC,
   so the hour moves by the difference between the two zones. */

import { startCalculator } from "../../shared/results.js";

const pad = (number) => String(number).padStart(2, "0");

export function compute({ hours, minutes, fromOffset, toOffset }) {
  if (![hours, minutes, fromOffset, toOffset].every(Number.isFinite)) {
    return { convertedTime: "", dayOffset: NaN };
  }

  const total = hours * 60 + minutes + Math.round((toOffset - fromOffset) * 60);
  const dayOffset = Math.floor(total / 1440);
  const inDay = ((total % 1440) + 1440) % 1440;

  return {
    convertedTime: `${pad(Math.floor(inDay / 60))}:${pad(inDay % 60)}`,
    dayOffset
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { dayOffset: 0 });
