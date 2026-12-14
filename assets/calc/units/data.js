/* Data size in bytes, with the binary scale: 1 KB is 1,024 bytes. */

import { startCalculator } from "../../shared/results.js";

const BYTES = {
  bit: 0.125,
  byte: 1,
  kilobyte: 1024,
  megabyte: 1024 ** 2,
  gigabyte: 1024 ** 3,
  terabyte: 1024 ** 4
};

export function compute({ value, fromUnit }) {
  const bytes = (value || 0) * (BYTES[fromUnit] ?? 1);
  return {
    bytes,
    kilobytes: bytes / BYTES.kilobyte,
    megabytes: bytes / BYTES.megabyte,
    gigabytes: bytes / BYTES.gigabyte,
    terabytes: bytes / BYTES.terabyte,
    bits: bytes / BYTES.bit
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { bytes: 0, bits: 0, terabytes: 4 });
