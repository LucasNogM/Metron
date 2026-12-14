/* Time in seconds, minutes, hours, days and weeks. */

import { startCalculator } from "../../shared/results.js";

const SECONDS = {
  second: 1,
  minute: 60,
  hour: 3600,
  day: 86400,
  week: 604800
};

export function compute({ value, fromUnit }) {
  const seconds = (value || 0) * (SECONDS[fromUnit] ?? 1);
  return {
    seconds,
    minutes: seconds / SECONDS.minute,
    hours: seconds / SECONDS.hour,
    days: seconds / SECONDS.day,
    weeks: seconds / SECONDS.week
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute, {
  seconds: 2,
  minutes: 2,
  hours: 2,
  days: 4,
  weeks: 4
});
