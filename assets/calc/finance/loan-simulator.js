/* Loan simulator.
   Price keeps the installment the same. SAC keeps the amortization the same, so
   the interest and the installment fall every month. */

import { startCalculator } from "../../shared/results.js";

export function compute({ loanAmount, interestRate, ratePeriod, installments, loanSystem }) {
  const principal = loanAmount || 0;
  const count = Math.max(1, Math.round(installments || 1));
  const rate = (interestRate || 0) / 100;
  const monthly = ratePeriod === "year" ? Math.pow(1 + rate, 1 / 12) - 1 : rate;

  if (loanSystem === "sac") {
    const amortization = principal / count;
    const firstInstallment = amortization + principal * monthly;
    const lastInstallment = amortization + amortization * monthly;
    // The debt falls by one amortization each month, so the interest adds up to
    // the rate times the average debt.
    const totalInterest = monthly * (count * principal - (amortization * count * (count - 1)) / 2);
    return {
      firstInstallment,
      lastInstallment,
      totalAmount: principal + totalInterest,
      totalInterest
    };
  }

  const payment = monthly > 0 ? (principal * monthly) / (1 - Math.pow(1 + monthly, -count)) : principal / count;
  const totalAmount = payment * count;
  return {
    firstInstallment: payment,
    lastInstallment: payment,
    totalAmount,
    totalInterest: totalAmount - principal
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
