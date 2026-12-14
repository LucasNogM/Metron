/* 13th salary in Brazil: one twelfth of the salary for each month worked.
   The amount here is before the INSS and the income tax. */

import { startCalculator } from "../../shared/results.js";

export function compute({ monthlySalary, monthsWorked }) {
  const salary = monthlySalary || 0;
  const months = Math.min(Math.max(monthsWorked || 0, 0), 12);
  const grossAmount = (salary * months) / 12;

  return {
    grossAmount,
    firstInstallment: grossAmount / 2,
    secondInstallment: grossAmount / 2
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
