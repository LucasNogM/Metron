/* Number base conversion: one whole number written in base 2, 8, 10 or 16,
   read in the other three bases. BigInt keeps long numbers exact. */

import { startCalculator } from "../../shared/results.js";

const BASES = { binary: 2, octal: 8, decimal: 10, hexadecimal: 16 };
const DIGITS = "0123456789ABCDEF";

function parse(text, base) {
  if (typeof text !== "string") return null;
  const clean = text.trim().toUpperCase().replace(/[\s_]/g, "");
  if (!clean) return null;

  const negative = clean.startsWith("-");
  const body = negative ? clean.slice(1) : clean;
  if (!body) return null;

  let value = 0n;
  const radix = BigInt(base);
  for (const ch of body) {
    const digit = DIGITS.indexOf(ch);
    if (digit < 0 || digit >= base) return null;
    value = value * radix + BigInt(digit);
  }
  return negative ? -value : value;
}

export function compute({ value, fromBase }) {
  const blank = { decimal: "", binary: "", octal: "", hexadecimal: "" };
  const base = BASES[fromBase] || 10;
  const number = parse(value, base);
  if (number === null) return blank;

  const show = (radix) => {
    if (number === 0n) return "0";
    const negative = number < 0n;
    let rest = negative ? -number : number;
    const r = BigInt(radix);
    let out = "";
    while (rest > 0n) {
      out = DIGITS[Number(rest % r)] + out;
      rest /= r;
    }
    return negative ? "-" + out : out;
  };

  return {
    decimal: show(10),
    binary: show(2),
    octal: show(8),
    hexadecimal: show(16)
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
