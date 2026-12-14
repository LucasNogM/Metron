/* The day of the week of one date. The name comes from the language of the page. */

import { startCalculator } from "../../shared/results.js";

const inUtc = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

export function compute({ date }) {
  if (!date) return { weekday: "" };
  const lang = document.documentElement.lang || "en";
  const name = inUtc(date).toLocaleDateString(lang, { weekday: "long", timeZone: "UTC" });
  return { weekday: name.charAt(0).toUpperCase() + name.slice(1) };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
