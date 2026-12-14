/* Age in years, months and days, counted from the birth date to today. */

import { startCalculator } from "../../shared/results.js";

const parts = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day };
};

export function compute({ birthDate }) {
  if (!birthDate) return { years: NaN, months: NaN, days: NaN, totalDays: NaN };

  const born = parts(birthDate);
  const now = new Date();
  const today = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };

  let years = today.year - born.year;
  let months = today.month - born.month;
  let days = today.day - born.day;

  // The birthday of this month has not come yet: take the days of last month.
  if (days < 0) {
    months -= 1;
    days += new Date(today.year, today.month - 1, 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round(
    (Date.UTC(today.year, today.month - 1, today.day) - Date.UTC(born.year, born.month - 1, born.day)) / 86400000
  );

  return { years, months, days, totalDays };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { years: 0, months: 0, days: 0, totalDays: 0 });
