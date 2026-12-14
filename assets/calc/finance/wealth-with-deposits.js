/* Wealth with monthly deposits.
   The start amount compounds and the deposit of each month compounds from the
   month it is paid, so the last deposit earns nothing. */

import { startCalculator } from "../../shared/results.js";

const MONTHS_PER_UNIT = { years: 12, months: 1 };

export function compute({ principal, contribution, interestRate, ratePeriod, period, periodUnit }) {
  const start = principal || 0;
  const deposit = contribution || 0;
  const rate = (interestRate || 0) / 100;
  const monthly = ratePeriod === "year" ? Math.pow(1 + rate, 1 / 12) - 1 : rate;
  const months = Math.round((period || 0) * (MONTHS_PER_UNIT[periodUnit] ?? 12));

  const growth = Math.pow(1 + monthly, months);
  const deposits = monthly > 0 ? (deposit * (growth - 1)) / monthly : deposit * months;
  const finalAmount = start * growth + deposits;
  const totalInvested = start + deposit * months;
  const interest = finalAmount - totalInvested;

  return {
    finalAmount,
    totalInvested,
    interest,
    interestPerInvested: totalInvested > 0 ? (interest / totalInvested) * 100 : 0
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
