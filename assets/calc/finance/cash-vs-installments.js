/* Cash or installments.
   Each installment is paid in a different month, so each one is brought to today
   with the monthly rate. The sum is compared with the cash price. */

import { startCalculator } from "../../shared/results.js";

export function compute({ cashPrice, installmentTotal, installments, interestRate }) {
  const cash = cashPrice || 0;
  const total = installmentTotal || 0;
  const count = Math.max(1, Math.round(installments || 1));
  const annual = (interestRate || 0) / 100;
  const monthly = Math.pow(1 + annual, 1 / 12) - 1;
  const payment = total / count;

  const presentValue =
    monthly > 0 ? (payment * (1 - Math.pow(1 + monthly, -count))) / monthly : total;

  return { presentValue, difference: cash - presentValue };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
