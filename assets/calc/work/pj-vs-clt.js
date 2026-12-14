/* PJ or CLT: the money that reaches the account in each case, in one month. */

import { startCalculator } from "../../shared/results.js";
import { payrollTaxes } from "../../shared/brazil-payroll.js";

export function compute({ cltSalary, pjRevenue, taxRate, accountingFee }) {
  const salary = cltSalary || 0;
  const { inss, tax } = payrollTaxes(salary);
  const cltNet = salary - inss - tax;

  const revenue = pjRevenue || 0;
  const pjTax = revenue * ((taxRate || 0) / 100);
  const pjNet = revenue - pjTax - (accountingFee || 0);

  // The 13th salary, the vacation with its third and the FGTS, per month.
  const cltBenefits = salary / 12 + salary / 9 + salary * 0.08;

  return {
    cltNet,
    pjNet,
    difference: pjNet - cltNet,
    cltBenefits
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
