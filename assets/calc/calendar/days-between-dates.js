/* Days between two dates. The dates are read in UTC, so the hour of the day
   near midnight cannot change the count. */

import { startCalculator } from "../../shared/results.js";

const DAY = 86400000;
const DAYS_PER_YEAR = 365.25;

const inUtc = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

export function compute({ startDate, endDate }) {
  if (!startDate || !endDate) return { totalDays: NaN, totalWeeks: NaN, totalYears: NaN };

  const days = Math.abs(inUtc(endDate) - inUtc(startDate)) / DAY;

  return { totalDays: days, totalWeeks: days / 7, totalYears: days / DAYS_PER_YEAR };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { totalDays: 0, totalWeeks: 2, totalYears: 2 });
