/* Overtime: the extra money of the hours above the normal day.
   The hour of work is the salary divided by the monthly hours, usually 220. */

import { startCalculator } from "../../shared/results.js";

export function compute({ monthlySalary, monthlyHours, hours50, hours100 }) {
  const hours = monthlyHours || 0;
  const hourlyRate = hours > 0 ? (monthlySalary || 0) / hours : NaN;
  const pay50 = hourlyRate * 1.5 * (hours50 || 0);
  const pay100 = hourlyRate * 2 * (hours100 || 0);

  return { hourlyRate, pay50, pay100, total: pay50 + pay100 };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
