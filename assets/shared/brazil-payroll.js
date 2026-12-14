/* Brazil: the INSS and the income tax of a salary in 2026.

   INSS: 7.5% to R$ 1,621.00, then 9%, 12% and 14% on each part of the salary.
   The ceiling is R$ 8,475.55, so the discount stops at R$ 988.09.
   Income tax: the monthly table runs from 7.5% to 27.5%, on the salary after
   the INSS or after the simplified discount of R$ 607.20, whichever is bigger.
   Then Lei 15.270/2025 cuts the tax: nothing up to R$ 5,000.00 of salary, a
   smaller cut up to R$ 7,350.00, no cut above that. */

const INSS_TOPS = [1621.0, 2902.84, 4354.27, 8475.55];
const INSS_RATES = [0.075, 0.09, 0.12, 0.14];

export function inssOn(salary) {
  let total = 0;
  let floor = 0;
  for (let index = 0; index < INSS_TOPS.length; index += 1) {
    const top = Math.min(salary || 0, INSS_TOPS[index]);
    if (top > floor) total += (top - floor) * INSS_RATES[index];
    floor = INSS_TOPS[index];
    if ((salary || 0) <= floor) break;
  }
  return total;
}

const IRRF = [
  { upTo: 2428.8, rate: 0, deduct: 0 },
  { upTo: 2826.65, rate: 0.075, deduct: 182.16 },
  { upTo: 3751.05, rate: 0.15, deduct: 394.16 },
  { upTo: 4664.68, rate: 0.225, deduct: 675.49 },
  { upTo: Infinity, rate: 0.275, deduct: 908.73 }
];

const SIMPLIFIED_DISCOUNT = 607.2;

function tableTax(base) {
  const row = IRRF.find((item) => base <= item.upTo);
  const tax = base * row.rate - row.deduct;
  return tax > 0 ? tax : 0;
}

function reduction(gross, tax) {
  if (gross <= 5000) return Math.min(tax, 312.89);
  if (gross <= 7350) return Math.min(tax, 978.62 - 0.133145 * gross);
  return 0;
}

/* Returns the INSS, the base of the income tax and the tax that stays. */
export function payrollTaxes(salary) {
  const gross = salary || 0;
  const inss = inssOn(gross);
  const base = gross - Math.max(inss, SIMPLIFIED_DISCOUNT);
  const before = tableTax(base);
  const cut = reduction(gross, before);
  return { inss, base, tax: before - cut, reduction: cut };
}
