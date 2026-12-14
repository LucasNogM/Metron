#!/usr/bin/env node
/* Checks the numbers of the shared modules: the Brazilian tables, the units of
   measure and the six calendars. It is small on purpose, so it runs in under a
   second and can be part of any push.
   Run: bun scripts/test.mjs  (or: node scripts/test.mjs) */

import assert from "node:assert/strict";

/* The modules of the site read the page, so a small page stands in for a browser
   before they load. Nothing is drawn. */
globalThis.document = {
  documentElement: { dataset: { langs: "en" }, lang: "en" },
  body: { append() {}, },
  querySelectorAll: () => [],
  querySelector: () => null,
  getElementById: () => null,
  addEventListener: () => {},
  createElement: () => ({ style: {}, setAttribute() {}, select() {}, remove() {} }),
  execCommand: () => false
};
globalThis.navigator = { language: "en" };
globalThis.location = { search: "", pathname: "/", hash: "" };
globalThis.history = { replaceState() {} };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
// A pending promise keeps a language file from loading, and writes no error.
globalThis.fetch = () => new Promise(() => {});

const { convert } = await import("../assets/calc/calendar/calendar-conversion.js");
const { inssOn, payrollTaxes } = await import("../assets/shared/brazil-payroll.js");
const { taxesFor } = await import("../assets/shared/brazil-tax.js");
const { compute: length } = await import("../assets/calc/units/length.js");
const { compute: mass } = await import("../assets/calc/units/mass.js");
const { compute: temperature } = await import("../assets/calc/units/temperature.js");
const { compute: factorial } = await import("../assets/calc/math/factorial.js");

let checks = 0;

function near(actual, expected, tolerance, label) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected}, got ${actual}`
  );
  checks += 1;
}

function same(actual, expected, label) {
  assert.deepEqual(actual, expected, `${label}: expected ${expected}, got ${actual}`);
  checks += 1;
}

const date = (calendar, year, month, day, leap = false) => ({ year, month, day, leap });
const pick = (result) => {
  const d = result.date;
  return d ? { year: d.year, month: d.month, day: d.day } : null;
};

/* ---------- calendars ---------- */

// A known Julian day number: 1 January 2000 at noon.
near(convert("gregorian", "gregorian", date("", 2000, 1, 1)).number, 2451545, 0, "JDN 2000-01-01");

// The Gregorian 14 December 2026 is the Julian 1 December 2026.
same(pick(convert("gregorian", "julian", date("", 2026, 12, 14))), { year: 2026, month: 12, day: 1 }, "gregorian to julian");
same(pick(convert("julian", "gregorian", date("", 2026, 12, 14))), { year: 2026, month: 12, day: 27 }, "julian to gregorian");

// Hebrew: 1 Tishrei 5787 is 12 September 2026. The count of the months starts in
// Nisan inside the engine, so Tishrei is month 7; the page shows it as month 1.
same(pick(convert("hebrew", "gregorian", date("", 5787, 7, 1))), { year: 2026, month: 9, day: 12 }, "hebrew to gregorian");
same(pick(convert("gregorian", "hebrew", date("", 2026, 9, 12))), { year: 5787, month: 7, day: 1 }, "gregorian to hebrew");

// Persian: 1 Farvardin 1405 is 21 March 2026.
same(pick(convert("persian", "gregorian", date("", 1405, 1, 1))), { year: 2026, month: 3, day: 21 }, "persian to gregorian");

// Islamic, tabular: 1 Muharram 1448 is 17 June 2026.
same(pick(convert("islamic", "gregorian", date("", 1448, 1, 1))), { year: 2026, month: 6, day: 17 }, "islamic to gregorian");

// Chinese: the new year of 2026 is 17 February, of lunar year 4723.
same(pick(convert("gregorian", "chinese", date("", 2026, 2, 17))), { year: 4723, month: 1, day: 1 }, "chinese new year 2026");
same(pick(convert("gregorian", "chinese", date("", 2025, 1, 29))), { year: 4722, month: 1, day: 1 }, "chinese new year 2025");
same(pick(convert("gregorian", "chinese", date("", 2024, 2, 10))), { year: 4721, month: 1, day: 1 }, "chinese new year 2024");

// The leap month of 2023 comes after the second month, and carries the same number.
const leap = convert("gregorian", "chinese", date("", 2023, 3, 22)).date;
same({ month: leap.month, leap: leap.leap }, { month: 2, leap: true }, "chinese leap month 2");

// A date survives a trip through every other calendar.
const pair = (a, b) => {
  for (let index = 0; index < 60; index += 1) {
    const day = date("", 1990 + index * 1, 1 + (index % 12), 1 + (index % 28));
    const there = pick(convert("gregorian", b, day));
    const back = pick(convert(b, "gregorian", date("", there.year, there.month, there.day)));
    assert.deepEqual(back, { year: day.year, month: day.month, day: day.day }, `${a} to ${b} and back`);
    checks += 1;
  }
};
for (const calendar of ["julian", "hebrew", "islamic", "persian", "chinese"]) pair("gregorian", calendar);

/* ---------- Brazil: payslip ---------- */

near(inssOn(3000), 1621 * 0.075 + (2902.84 - 1621) * 0.09 + (3000 - 2902.84) * 0.12, 0.001, "INSS on 3000");
near(inssOn(8475.55), 988.09, 0.01, "INSS ceiling");
near(inssOn(20000), 988.09, 0.01, "INSS above the ceiling");

// Lei 15.270/2025: no income tax up to R$ 5,000 of salary.
near(payrollTaxes(5000).tax, 0, 0.001, "income tax on 5000");
near(payrollTaxes(3000).tax, 0, 0.001, "income tax on 3000");
assert.ok(payrollTaxes(10000).tax > 1000, "income tax on 10000");
checks += 1;

/* ---------- Brazil: fixed income ---------- */

near(taxesFor(1, 100, "cdb").iof, 96, 0.001, "IOF on day 1");
near(taxesFor(29, 100, "cdb").iof, 3, 0.001, "IOF on day 29");
near(taxesFor(30, 100, "cdb").iof, 0, 0.001, "IOF on day 30");
near(taxesFor(200, 100, "cdb").income, 20, 0.001, "income tax at 200 days");
near(taxesFor(900, 100, "cdb").income, 15, 0.001, "income tax at 900 days");
near(taxesFor(200, 100, "lci").total, 0, 0.001, "LCI pays no tax");

/* ---------- Units and math ---------- */

near(length({ value: 1, fromUnit: "mile" }).meters, 1609.344, 1e-9, "one mile in meters");
near(length({ value: 1, fromUnit: "foot" }).inches, 12, 1e-9, "one foot in inches");
near(mass({ value: 1, fromUnit: "kilogram" }).pounds, 2.20462262, 1e-6, "one kilogram in pounds");
near(temperature({ value: 100, fromUnit: "celsius" }).fahrenheit, 212, 1e-9, "100 C in F");
near(temperature({ value: 32, fromUnit: "fahrenheit" }).celsius, 0, 1e-9, "32 F in C");
near(factorial({ number: 10 }).factorial, 3628800, 0, "10 factorial");
near(factorial({ number: 10 }).digits, 7, 0, "digits of 10 factorial");

console.log(`ok — ${checks} checks`);
