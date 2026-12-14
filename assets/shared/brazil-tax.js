/* Brazil: IOF and income tax on a fixed income investment.

   The IOF is a table of the first 29 days: 96% on day 1, and it falls to 3% on
   day 29. From day 30 there is no IOF.
   The income tax falls with the time: 22.5% up to 180 days, 20% up to 360,
   17.5% up to 720 and 15% after that.
   LCI, LCA, CRI, CRA and the incentivized debenture pay neither one. */

export const TAXABLE = new Set(["tesouroDireto", "cdb", "debenture", "lc"]);

const IOF = [96, 93, 90, 86, 83, 80, 76, 73, 70, 66, 63, 60, 56, 53, 50, 46, 43, 40, 36, 33, 30, 26, 23, 20, 16, 13, 10, 6, 3];

const INCOME_TAX = [
  { upTo: 180, rate: 0.225 },
  { upTo: 360, rate: 0.2 },
  { upTo: 720, rate: 0.175 },
  { upTo: Infinity, rate: 0.15 }
];

export function taxesFor(days, interest, investmentType) {
  if (!TAXABLE.has(investmentType)) return { iof: 0, income: 0, total: 0 };

  const wholeDays = Math.ceil(days);
  const iofRate = wholeDays >= 1 && wholeDays < 30 ? IOF[wholeDays - 1] / 100 : 0;
  const iof = interest * iofRate;

  const bracket = INCOME_TAX.find((item) => wholeDays <= item.upTo);
  const income = (interest - iof) * bracket.rate;

  return { iof, income, total: iof + income };
}
