/* Floor: the area of the room, the loss of the cuts and the boxes to buy. */

import { startCalculator } from "../../shared/results.js";

export function compute({ roomWidth, roomLength, lossPercent, boxArea }) {
  const area = (roomWidth || 0) * (roomLength || 0);
  const areaWithLoss = area * (1 + (lossPercent || 0) / 100);
  const boxes = boxArea > 0 ? Math.ceil(areaWithLoss / boxArea) : NaN;

  return { area, areaWithLoss, boxes };
}

startCalculator(document.querySelector("form[data-calc]"), compute, { boxes: 0 });
