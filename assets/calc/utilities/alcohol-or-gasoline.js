/* Alcohol or gasoline: the price of the alcohol divided by the price of the
   gasoline. Up to 0.70 the alcohol pays off, because it uses less than 70% of
   the fuel of the gasoline for the same distance in most cars. */

import { startCalculator } from "../../shared/results.js";
import { translate } from "../../shared/i18n.js";

const LIMIT = 0.7;

export function compute({ alcoholPrice, gasolinePrice }) {
  if (!gasolinePrice) return { ratio: NaN, recommendation: "" };

  const ratio = alcoholPrice / gasolinePrice;
  const worth = ratio <= LIMIT ? "alcohol" : "gasoline";
  const prices = translate(`calculators.alcohol-or-gasoline.recommendation.${worth}`) || "";

  return { ratio, recommendation: prices };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { ratio: 2 });
