/* Keeps the tooltips of the page inside the window.
   The tooltips are drawn by CSS; this only moves them when they would cross an edge. */
const PADDING = 12;

function place(tip) {
  tip.style.transform = "translateX(-50%)";
  const box = tip.getBoundingClientRect();
  let shift = 0;
  if (box.left < PADDING) shift = PADDING - box.left;
  else if (box.right > window.innerWidth - PADDING) shift = window.innerWidth - PADDING - box.right;
  tip.style.transform = `translateX(calc(-50% + ${Math.round(shift)}px))`;
}

function placeAll() {
  for (const tip of document.querySelectorAll(".tip")) place(tip);
}

placeAll();
window.addEventListener("resize", placeAll);
document.addEventListener("metron:lang", placeAll);

// Escape closes an open tooltip: the button loses the focus and the tip hides.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const button = document.activeElement?.closest?.(".hint")?.querySelector(".hint-btn");
  if (button) button.blur();
});
