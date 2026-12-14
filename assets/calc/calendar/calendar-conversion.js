/* The same day in six calendars.

   Every calendar has two moves: one turns a date into the Julian day number,
   the other turns that number back into a date. The number does not depend on
   any calendar, so any date can go to any calendar: the input calendar makes
   the number and the output calendar reads it.

   The day starts at midnight in all six, although the Hebrew and the Islamic
   day start at sunset. */

import { startCalculator } from "../../shared/results.js";
import { translate } from "../../shared/i18n.js";
import {
  FIRST_YEAR as CHINESE_FIRST,
  LAST_YEAR as CHINESE_LAST,
  inRange as chineseInRange,
  leapDays as chineseLeapDays,
  leapMonth as chineseLeapMonth,
  monthDays as chineseMonthDays,
  yearDays as chineseYearDays
} from "./data/chinese-calendar.js";

const JD = 1721425; // Julian day number of 1 January 1 in the Gregorian calendar.
const mod = (a, b) => ((a % b) + b) % b;
const pad = (value) => String(value).padStart(2, "0");

/* ---------- Gregorian and Julian ---------- */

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

const gregorianIsLeap = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/* ---------- Hebrew ---------- */

const HEBREW_EPOCH = -1373427 + JD;

const hebrewIsLeap = (year) => mod(7 * year + 1, 19) < 7;
const hebrewMonthsInYear = (year) => (hebrewIsLeap(year) ? 13 : 12);

function hebrewElapsedDays(year) {
  const months = Math.floor((235 * year - 234) / 19);
  const parts = 12084 + 13753 * months;
  let day = 29 * months + Math.floor(parts / 25920);
  if (mod(3 * (day + 1), 7) < 3) day += 1;
  return day;
}

function hebrewNewYear(year) {
  const start = HEBREW_EPOCH + hebrewElapsedDays(year);
  if (HEBREW_EPOCH + hebrewElapsedDays(year + 1) - start === 356) return start + 2;
  if (start - (HEBREW_EPOCH + hebrewElapsedDays(year - 1)) === 382) return start + 1;
  return start;
}

const hebrewYearDays = (year) => hebrewNewYear(year + 1) - hebrewNewYear(year);

function hebrewMonthDays(year, month) {
  if (month === 2 || month === 4 || month === 6 || month === 10 || month === 13) return 29;
  if (month === 12 && !hebrewIsLeap(year)) return 29;
  if (month === 8) return mod(hebrewYearDays(year), 10) === 5 ? 30 : 29;
  if (month === 9) return mod(hebrewYearDays(year), 10) === 3 ? 29 : 30;
  return 30;
}

// The year starts in Tishrei, so the months show in this order.
function hebrewOrder(year) {
  const order = [];
  for (let month = 7; month <= hebrewMonthsInYear(year); month++) order.push(month);
  for (let month = 1; month <= 6; month++) order.push(month);
  return order;
}

function hebrewToNumber({ year, month, day }) {
  let number = hebrewNewYear(year) + day - 1;
  if (month < 7) {
    for (let m = 7; m <= hebrewMonthsInYear(year); m++) number += hebrewMonthDays(year, m);
    for (let m = 1; m < month; m++) number += hebrewMonthDays(year, m);
  } else {
    for (let m = 7; m < month; m++) number += hebrewMonthDays(year, m);
  }
  return number;
}

function hebrewFromNumber(number) {
  let year = Math.floor((number - HEBREW_EPOCH) / 365.2468) + 1;
  while (hebrewNewYear(year) > number) year--;
  while (hebrewNewYear(year + 1) <= number) year++;

  const order = hebrewOrder(year);
  let rest = number - hebrewNewYear(year);
  for (let index = 0; index < order.length; index++) {
    const month = order[index];
    const length = hebrewMonthDays(year, month);
    if (rest < length) return { year, month, day: rest + 1, leap: false, index: index + 1 };
    rest -= length;
  }
  return null;
}

/* ---------- Islamic, tabular ---------- */

const ISLAMIC_EPOCH = 227015 + JD;

const islamicIsLeap = (year) => mod(11 * year + 14, 30) < 11;

const islamicMonthDays = (year, month) => {
  if (month === 12 && islamicIsLeap(year)) return 30;
  return month % 2 === 1 ? 30 : 29;
};

const islamicToNumber = ({ year, month, day }) =>
  ISLAMIC_EPOCH + (year - 1) * 354 + Math.floor((3 + 11 * year) / 30) + 29 * (month - 1) + Math.floor(month / 2) + day - 1;

function islamicFromNumber(number) {
  const year = Math.floor((30 * (number - ISLAMIC_EPOCH) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((number - islamicToNumber({ year, month: 1, day: 1 }) + 1) / 29.5));
  const day = number - islamicToNumber({ year, month, day: 1 }) + 1;
  return { year, month, day, leap: false, index: month };
}

/* ---------- Persian, arithmetic ---------- */

const PERSIAN_EPOCH = 226896 + JD;

function persianToNumber({ year, month, day }) {
  const base = year - (year >= 0 ? 474 : 473);
  const cycleYear = 474 + mod(base, 2820);
  const monthDays = month <= 7 ? (month - 1) * 31 : (month - 1) * 30 + 6;
  return (
    day +
    monthDays +
    Math.floor((cycleYear * 682 - 110) / 2816) +
    (cycleYear - 1) * 365 +
    Math.floor(base / 2820) * 1029983 +
    (PERSIAN_EPOCH - 1)
  );
}

const persianYearDays = (year) => persianToNumber({ year: year + 1, month: 1, day: 1 }) - persianToNumber({ year, month: 1, day: 1 });

const persianMonthDays = (year, month) => {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return persianYearDays(year) === 366 ? 30 : 29;
};

function persianFromNumber(number) {
  const depoch = number - persianToNumber({ year: 475, month: 1, day: 1 });
  const cycle = Math.floor(depoch / 1029983);
  const cycleDay = mod(depoch, 1029983);
  let cycleYear;
  if (cycleDay === 1029982) {
    cycleYear = 2820;
  } else {
    const first = Math.floor(cycleDay / 366);
    const second = mod(cycleDay, 366);
    cycleYear = Math.floor((2134 * first + 2816 * second + 2815) / 1028522) + first + 1;
  }
  let year = cycleYear + 2820 * cycle + 474;
  if (year <= 0) year -= 1;
  const dayOfYear = number - persianToNumber({ year, month: 1, day: 1 }) + 1;
  const month = dayOfYear <= 186 ? Math.ceil(dayOfYear / 31) : Math.ceil((dayOfYear - 6) / 30);
  const day = number - persianToNumber({ year, month, day: 1 }) + 1;
  return { year, month, day, leap: false, index: month };
}

/* ---------- Chinese ---------- */

const CHINESE_START = gregorianToNumber({ year: 1900, month: 1, day: 31 });
// The Chinese year 4723 is the lunar year that starts in 2026.
const CHINESE_OFFSET = 2697;
const chineseStart = (year) => Math.min(Math.max(year - CHINESE_OFFSET, CHINESE_FIRST), CHINESE_LAST);

function chineseToNumber({ year, month, day, leap }) {
  const index = year - CHINESE_OFFSET;
  if (!chineseInRange(index)) return null;
  const leapMonth = chineseLeapMonth(index);
  if (leap && leapMonth !== month) return null;
  const length = leap ? chineseLeapDays(index) : chineseMonthDays(index, month);
  if (day > length) return null;

  let number = 0;
  for (let y = CHINESE_FIRST; y < index; y++) number += chineseYearDays(y);
  for (let m = 1; m < month; m++) {
    number += chineseMonthDays(index, m);
    if (leapMonth === m) number += chineseLeapDays(index);
  }
  if (leap) number += chineseMonthDays(index, month);
  return CHINESE_START + number + day - 1;
}

function chineseFromNumber(number) {
  if (number < CHINESE_START) return null;
  let rest = number - CHINESE_START;
  let year = CHINESE_FIRST;
  while (year <= CHINESE_LAST && rest >= chineseYearDays(year)) {
    rest -= chineseYearDays(year);
    year += 1;
  }
  if (year > CHINESE_LAST) return null;

  const indexYear = year;
  const leapMonth = chineseLeapMonth(indexYear);
  for (let month = 1; month <= 12; month++) {
    const length = chineseMonthDays(indexYear, month);
    if (rest < length) return { year: indexYear + CHINESE_OFFSET, month, day: rest + 1, leap: false, index: month };
    rest -= length;
    if (leapMonth === month) {
      const leapLength = chineseLeapDays(indexYear);
      if (rest < leapLength) return { year: indexYear + CHINESE_OFFSET, month, day: rest + 1, leap: true, index: month };
      rest -= leapLength;
    }
  }
  return null;
}

/* ---------- The six calendars ---------- */

const CALENDARS = {
  gregorian: {
    toNumber: (date) => (date.day > gregorianMonthDays(date.year, date.month) ? null : gregorianToNumber(date)),
    fromNumber: (number) => ({ ...numberToGregorian(number), leap: false })
  },
  julian: {
    toNumber: (date) => (date.day > julianMonthDays(date.year, date.month) ? null : julianToNumber(date)),
    fromNumber: (number) => ({ ...numberToJulian(number), leap: false })
  },
  hebrew: {
    toNumber: (date) => (date.day > hebrewMonthDays(date.year, date.month) ? null : hebrewToNumber(date)),
    fromNumber: hebrewFromNumber
  },
  islamic: {
    toNumber: (date) => (date.day > islamicMonthDays(date.year, date.month) ? null : islamicToNumber(date)),
    fromNumber: islamicFromNumber
  },
  persian: {
    toNumber: (date) => (date.day > persianMonthDays(date.year, date.month) ? null : persianToNumber(date)),
    fromNumber: persianFromNumber
  },
  chinese: {
    toNumber: (date) => chineseToNumber(date),
    fromNumber: (number) => chineseFromNumber(number)
  }
};

function gregorianMonthDays(year, month) {
  return [31, gregorianIsLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

const julianMonthDays = (year, month) =>
  [31, year % 4 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];

/* ---------- Lists for the two month and day menus ---------- */

const monthName = (calendar, year, month) => {
  const names = translate(`calculators.calendar-conversion.months.${calendar}`);
  if (!Array.isArray(names)) return "";
  if (calendar === "hebrew" && month === 12 && !hebrewIsLeap(year)) {
    return translate("calculators.calendar-conversion.months.hebrewAdar") || names[11];
  }
  return names[month - 1] || "";
};

const leapWord = () => translate("calculators.calendar-conversion.leap") || "";

function monthList(calendar, year) {
  if (calendar === "chinese") {
    const leap = chineseLeapMonth(chineseStart(year));
    const list = [];
    for (let month = 1; month <= 12; month++) {
      list.push({ month, leap: false, index: month });
      if (leap === month) list.push({ month, leap: true, index: month });
    }
    return list;
  }
  if (calendar === "hebrew") {
    return hebrewOrder(year).map((month, position) => ({ month, leap: false, index: position + 1 }));
  }
  return Array.from({ length: 12 }, (_, index) => ({ month: index + 1, leap: false, index: index + 1 }));
}

function monthLength(calendar, year, month, leap) {
  if (calendar === "gregorian") return gregorianMonthDays(year, month);
  if (calendar === "julian") return julianMonthDays(year, month);
  if (calendar === "hebrew") return hebrewMonthDays(year, month);
  if (calendar === "islamic") return islamicMonthDays(year, month);
  if (calendar === "persian") return persianMonthDays(year, month);
  const safe = chineseStart(year);
  return leap ? chineseLeapDays(safe) : chineseMonthDays(safe, month);
}

/* ---------- The page ---------- */

export function convert(fromCalendar, toCalendar, date) {
  const from = CALENDARS[fromCalendar] || CALENDARS.gregorian;
  const to = CALENDARS[toCalendar] || CALENDARS.gregorian;
  const number = from.toNumber(date);
  if (number === null || !Number.isFinite(number)) return { number: null, date: null };
  return { number, date: to.fromNumber(number) };
}

const form = document.querySelector("form[data-calc]");
const fromSelect = form?.querySelector('[data-select="fromCalendar"]');
const monthSelect = form?.querySelector('[data-select="month"]');
const daySelect = form?.querySelector('[data-select="day"]');
const yearInput = form?.querySelector('[data-key="year"]');

const monthValue = (month, leap) => (leap ? `${month}L` : String(month));

function parseMonth(text) {
  const value = String(text || "");
  return { month: Number(value.replace("L", "")) || 0, leap: value.endsWith("L") };
}

function fill(select, items) {
  select.replaceChildren(
    ...items.map((item) => {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.label;
      return option;
    })
  );
}

const yearOf = (calendar) => {
  const value = Math.trunc(Number(yearInput.value.trim()));
  if (Number.isFinite(value) && value > 0) return value;
  return today(calendar).year;
};

function today(calendar) {
  const now = new Date();
  const number = gregorianToNumber({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
  return CALENDARS[calendar].fromNumber(number);
}

function rebuild({ months = true } = {}) {
  const calendar = fromSelect.value;
  const year = yearOf(calendar);

  if (months) {
    const kept = monthSelect.value;
    const list = monthList(calendar, year);
    fill(
      monthSelect,
      list.map((item) => ({
        value: monthValue(item.month, item.leap),
        label: item.leap
          ? `${item.index} (${monthName(calendar, year, item.month)}, ${leapWord()})`
          : `${item.index} (${monthName(calendar, year, item.month)})`
      }))
    );
    const values = list.map((item) => monthValue(item.month, item.leap));
    monthSelect.value = values.includes(kept) ? kept : values[0];
  }

  const { month, leap } = parseMonth(monthSelect.value);
  const length = monthLength(calendar, year, month, leap);
  const keptDay = Number(daySelect.value);
  fill(daySelect, Array.from({ length }, (_, index) => ({ value: String(index + 1), label: String(index + 1) })));
  daySelect.value = keptDay >= 1 && keptDay <= length ? String(keptDay) : "1";
}

function setDate(calendar, date) {
  yearInput.value = String(date.year);
  rebuild();
  monthSelect.value = monthValue(date.month, date.leap);
  rebuild({ months: false });
  daySelect.value = String(date.day);
}

let previous = fromSelect?.value || "gregorian";

// The browser sends input before change, so the page has already read the old
// values. Send the form again after the menus are made.
const refresh = () => form?.dispatchEvent(new Event("submit"));

fromSelect?.addEventListener("change", () => {
  const { month, leap } = parseMonth(monthSelect.value);
  const date = { year: yearOf(previous), month, leap, day: Number(daySelect.value) };
  const moved = convert(previous, fromSelect.value, date).date;
  previous = fromSelect.value;
  if (moved) setDate(fromSelect.value, moved);
  else rebuild();
  refresh();
});

monthSelect?.addEventListener("change", () => {
  rebuild({ months: false });
  refresh();
});
yearInput?.addEventListener("input", () => rebuild());
form?.addEventListener("reset", () => {
  setTimeout(() => {
    setDate("gregorian", today("gregorian"));
    form.dispatchEvent(new Event("submit"));
  }, 0);
});

const outOfRange = () =>
  translate("calculators.calendar-conversion.outOfRange") || "Outside 1900 to 2100.";

function compute({ year, month, day, fromCalendar, toCalendar }) {
  const parsed = parseMonth(month);
  const result = convert(fromCalendar, toCalendar, {
    year: Math.trunc(Number(year)),
    month: parsed.month,
    leap: parsed.leap,
    day: Math.trunc(Number(day))
  });

  if (!result.date) {
    return { numericDate: outOfRange(), longDate: "—", julianDay: NaN };
  }

  const { date } = result;
  const index = date.index || date.month;
  const written = monthName(toCalendar, date.year, date.month);
  // Portuguese and Spanish write the month in lower case in the middle of a phrase.
  const name = (document.documentElement.lang || "en") === "en" ? written : written.charAt(0).toLowerCase() + written.slice(1);
  const mark = date.leap ? ` (${leapWord()})` : "";
  const template = translate("calculators.calendar-conversion.longFormat") || "{day} {month} {year}";

  return {
    numericDate: `${pad(date.day)}/${pad(index)}/${date.year}${mark}`,
    longDate: template
      .replace("{day}", String(date.day))
      .replace("{month}", `${name}${mark}`)
      .replace("{year}", String(date.year)),
    julianDay: result.number
  };
}

if (form) {
  const initial = today("gregorian");
  rebuild();
  monthSelect.value = monthValue(initial.month, false);
  rebuild({ months: false });
  daySelect.value = String(initial.day);
  previous = fromSelect.value;

  startCalculator(form, compute, { julianDay: 0 });

  // The month names change with the language, so the menus are made again.
  document.addEventListener("metron:lang", () => {
    rebuild();
    form.dispatchEvent(new Event("submit"));
  });
}
