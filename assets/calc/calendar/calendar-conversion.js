/* The same day in the Gregorian and in the Julian calendar.

   Both calendars count the days in a different way, so one date goes through
   the Julian day number: the count of days since 1 January 4713 BC. The number
   is the same for both calendars, and each one turns it back into a date. */

import { startCalculator } from "../../shared/results.js";
import { translate } from "../../shared/i18n.js";

const days = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day };
};

export function gregorianToNumber({ year, month, day }) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

export function julianToNumber({ year, month, day }) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
}

export function numberToGregorian(number) {
  const a = number + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: 100 * b + d - 4800 + Math.floor(m / 10)
  };
}

export function numberToJulian(number) {
  const c = number + 32082;
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: d - 4800 + Math.floor(m / 10)
  };
}

export function compute({ date, fromCalendar }) {
  if (!date) return { convertedDate: "", julianDay: NaN };

  const day = days(date);
  const julian = fromCalendar === "julian";
  const number = julian ? julianToNumber(day) : gregorianToNumber(day);
  const result = julian ? numberToGregorian(number) : numberToJulian(number);

  const lang = document.documentElement.lang || "en";
  const text = new Date(Date.UTC(result.year, result.month - 1, result.day)).toLocaleDateString(lang, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  });

  const other = julian ? "gregorian" : "julian";
  const label = translate(`calculators.calendar-conversion.calendars.${other}`) || other;

  return { convertedDate: `${text} (${label})`, julianDay: number };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { julianDay: 0 });
