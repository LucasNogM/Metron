/* Degrees, minutes and seconds of a latitude or a longitude. */

import { startCalculator } from "../../shared/results.js";
import { formatNumber } from "../../shared/format.js";
import { translate } from "../../shared/i18n.js";

function dms(value, letters, lang) {
  if (!Number.isFinite(value)) return "";
  const abs = Math.abs(value);
  let degrees = Math.floor(abs);
  let minutes = Math.floor((abs - degrees) * 60);
  let seconds = Math.round((((abs - degrees) * 60 - minutes) * 60) * 10) / 10;
  if (seconds >= 60) {
    seconds -= 60;
    minutes += 1;
  }
  if (minutes >= 60) {
    minutes -= 60;
    degrees += 1;
  }
  const side = value < 0 ? letters[1] : letters[0];
  const shown = formatNumber(seconds, lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${degrees}° ${minutes}′ ${shown}″ ${side}`;
}

export function compute({ latitude, longitude }) {
  const ns = [translate("calculators.coordinates-conversion.directions.north") || "N",
    translate("calculators.coordinates-conversion.directions.south") || "S"];
  const ew = [translate("calculators.coordinates-conversion.directions.east") || "E",
    translate("calculators.coordinates-conversion.directions.west") || "W"];

  const lang = document.documentElement.lang || "en";

  return {
    latitudeDms: dms(latitude, ns, lang),
    longitudeDms: dms(longitude, ew, lang)
  };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
