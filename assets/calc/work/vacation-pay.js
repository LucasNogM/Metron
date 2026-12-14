/* Vacation pay: the days of rest plus one third of the value.
   The INSS and the income tax come only after this gross value. */

import { startCalculator } from "../../shared/results.js";

export function compute({ monthlySalary, days }) {
  const vacationPay = ((monthlySalary || 0) * (days || 0)) / 30;
  const third = vacationPay / 3;
  return { vacationPay, third, total: vacationPay + third };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
