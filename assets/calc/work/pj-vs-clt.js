/* PJ or CLT: the money that reaches the account in each case, in one month. */

import { startCalculator } from "../../shared/results.js";
import { payrollTaxes } from "../../shared/brazil-payroll.js";

export function compute({ cltSalary, pjRevenue, taxRate, healthPlan, mealVoucher, transportVoucher }) {
  const salary = cltSalary || 0;
  const { inss, tax } = payrollTaxes(salary);
  const cltNet = salary - inss - tax;

  const revenue = pjRevenue || 0;
  const pjTax = revenue * ((taxRate || 0) / 100);
  // The PJ worker pays the own INSS apart, so the PJ net drops by the same
  // amount the CLT salary pays. That makes both sides pay the same INSS.
  const pjNet = revenue - pjTax - inss;

  // Benefits of the CLT job, per month. The 13th salary is salary divided by 12.
  // Vacation is salary plus its third, divided by 12: salary / 9.
  // FGTS is 8% of the salary. Plus the health plan, the meal voucher and the transport voucher.
  const benefitsFromSalary = salary / 12 + salary / 9 + salary * 0.08;
  const benefitsFromFields = (healthPlan || 0) + (mealVoucher || 0) + (transportVoucher || 0);
  const cltBenefits = benefitsFromSalary + benefitsFromFields;

  // The CLT total adds the benefits to the net. It is the value for one month.
  const cltTotal = cltNet + cltBenefits;

  // Break-even revenue: the PJ revenue that makes the difference zero.
  // PJ net must equal cltTotal, so revenue − tax − INSS = cltTotal,
  // and revenue = (cltTotal + INSS) / (1 − tax rate).
  // A tax rate of 100% or more divides by zero or less, so the break-even is not defined.
  const keepRate = 1 - (taxRate || 0) / 100;
  const breakEvenRevenue = keepRate > 0 ? (cltTotal + inss) / keepRate : null;

  return {
    cltNet,
    pjNet,
    difference: pjNet - cltTotal,
    cltBenefits,
    breakEvenRevenue
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
