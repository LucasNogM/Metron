/* Distance between two points of the Earth, with the haversine formula.
   The Earth is a sphere of radius 6371 km in this formula. */

import { startCalculator } from "../../shared/results.js";

const RADIUS = 6371;
const KM_PER_MILE = 1.609344;
const rad = (degrees) => (degrees * Math.PI) / 180;

export function compute({ latitude1, longitude1, latitude2, longitude2 }) {
  const values = [latitude1, longitude1, latitude2, longitude2];
  if (values.some((value) => !Number.isFinite(value))) {
    return { distance: NaN, distanceMiles: NaN };
  }

  const dLat = rad(latitude2 - latitude1);
  const dLon = rad(longitude2 - longitude1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(latitude1)) * Math.cos(rad(latitude2)) * Math.sin(dLon / 2) ** 2;
  const distance = 2 * RADIUS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return { distance, distanceMiles: distance / KM_PER_MILE };
}

startCalculator(document.querySelector("form[data-calc]"), compute);
