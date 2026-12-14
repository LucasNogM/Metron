/* The FGTS balance of one worker: 8% of the salary each month and 3% of
   interest each year on the balance. */

import { startCalculator } from "../../shared/results.js";

const DEPOSIT_RATE = 0.08;
const YEAR_RATE = 0.03;

export function compute({ salary, years, initialBalance }) {
  const monthlyDeposit = (salary || 0) * DEPOSIT_RATE;
  const annualDeposit = monthlyDeposit * 12;
  const start = initialBalance || 0;

  let balance = start;
  for (let year = 0; year < (years || 0); year += 1) {
    balance += annualDeposit;
    balance += balance * YEAR_RATE;
  }

  return {
    monthlyDeposit,
    totalDeposits: annualDeposit * (years || 0),
    balance
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
