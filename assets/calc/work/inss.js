/* The INSS discount of one month. Each rate applies only to the part of the
   salary inside its band. */

import { startCalculator } from "../../shared/results.js";
import { inssOn } from "../../shared/brazil-payroll.js";

export function compute({ salary }) {
  const contribution = inssOn(salary || 0);
  return {
    contribution,
    effectiveRate: salary > 0 ? (contribution / salary) * 100 : NaN
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
