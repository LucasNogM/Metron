/* Equivalent rates.
   First the rate is turned into the rate of one year, then that yearly rate is
   turned into every other period. The three forms grow the same money. */

import { startCalculator } from "../../shared/results.js";

const PERIODS_PER_YEAR = { annual: 1, monthly: 12, workingDay: 252, calendarDay: 365 };

export function compute({ interestRate, rateBasis }) {
  const rate = (interestRate || 0) / 100;
  const periods = PERIODS_PER_YEAR[rateBasis] ?? 1;
  const annual = Math.pow(1 + rate, periods) - 1;
  const per = (count) => (Math.pow(1 + annual, 1 / count) - 1) * 100;

  return {
    annualRate: annual * 100,
    monthlyRate: per(12),
    workingDayRate: per(252),
    calendarDayRate: per(365)
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  annualRate: 2,
  monthlyRate: 4,
  workingDayRate: 4,
  calendarDayRate: 4
});
