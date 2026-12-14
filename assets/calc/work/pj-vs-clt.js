/* PJ or CLT: the money that reaches the account in each case, in one month. */

import { startCalculator } from "../../shared/results.js";
import { payrollTaxes } from "../../shared/brazil-payroll.js";

export function compute({ cltSalary, pjRevenue, taxRate, healthPlan, mealVoucher, transportVoucher }) {
  const salary = cltSalary || 0;
  const { inss, tax } = payrollTaxes(salary);
  const cltNet = salary - inss - tax;

  const revenue = pjRevenue || 0;
  const pjTax = revenue * ((taxRate || 0) / 100);
  const pjNet = revenue - pjTax;

  // The 13th salary, the vacation with its third and the FGTS, per month.
  // Plus the health plan, the meal voucher and the transport voucher, when the job has them.
  const benefitsFromSalary = salary / 12 + salary / 9 + salary * 0.08;
  const benefitsFromFields = (healthPlan || 0) + (mealVoucher || 0) + (transportVoucher || 0);
  const cltBenefits = benefitsFromSalary + benefitsFromFields;

  return {
    cltNet,
    pjNet,
    difference: pjNet - cltNet,
    cltBenefits
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
